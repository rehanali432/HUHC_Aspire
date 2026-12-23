import { Router } from 'express';
import db from '../lib/db';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const groupId = String(req.query.groupId || '').trim();
    const status = String(req.query.status || '').trim();

    const whereClause: Record<string, unknown> = {};
    if (groupId) whereClause.groupId = groupId;
    if (status && status !== 'ALL') whereClause.status = status;

    const sessions = await db.teachingSession.findMany({
      where: whereClause,
      include: {
        group: {
          include: {
            memberships: { include: { user: true } },
            studentLinks: { include: { student: true } },
          },
        },
        reportedByUser: true,
        volunteerAttendances: { include: { user: true } },
        studentAttendances: { include: { student: true } },
        teachingRecords: {
          include: {
            student: true,
            volunteer: true,
          },
        },
      },
      orderBy: { sessionDate: 'desc' },
    });

    return res.json({ sessions });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { groupId, sessionDate, startTime, endTime, generalNotes } = req.body || {};

    if (!groupId || !sessionDate) {
      return res.status(400).json({ error: 'groupId and sessionDate are required' });
    }

    const group = await db.volunteerGroup.findUnique({
      where: { id: groupId },
      include: {
        studentLinks: true,
        memberships: true,
      },
    });

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const session = await db.teachingSession.create({
      data: {
        groupId,
        sessionDate: new Date(sessionDate),
        startTime: startTime || group.timeSlotStart,
        endTime: endTime || group.timeSlotEnd,
        status: 'SCHEDULED',
        generalNotes: generalNotes?.trim() || null,
      },
      include: { group: true },
    });

    return res.status(201).json({ success: true, session });
  } catch (error) {
    console.error('Error creating session:', error);
    return res.status(500).json({ error: 'Failed to create session' });
  }
});

router.post('/:id/attendance', requireAuth, async (req, res) => {
  try {
    const { id: sessionId } = req.params;
    const { volunteerAttendances = [], studentAttendances = [] } = req.body || {};

    for (const va of volunteerAttendances) {
      await db.volunteerAttendance.upsert({
        where: {
          sessionId_userId: { sessionId, userId: va.userId },
        },
        create: {
          sessionId,
          userId: va.userId,
          status: va.status || 'PRESENT',
          notes: va.notes || null,
        },
        update: {
          status: va.status || 'PRESENT',
          notes: va.notes || null,
        },
      });
    }

    for (const sa of studentAttendances) {
      await db.studentAttendance.upsert({
        where: {
          sessionId_studentId: { sessionId, studentId: sa.studentId },
        },
        create: {
          sessionId,
          studentId: sa.studentId,
          status: sa.status || 'PRESENT',
          remarks: sa.remarks || null,
        },
        update: {
          status: sa.status || 'PRESENT',
          remarks: sa.remarks || null,
        },
      });
    }

    return res.json({ success: true, message: 'Attendance recorded successfully.' });
  } catch (error) {
    console.error('Error logging attendance:', error);
    return res.status(500).json({ error: 'Failed to record attendance' });
  }
});

router.post('/:id/records', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { id: sessionId } = req.params;
    const {
      studentId,
      subject = 'Mathematics',
      chapterOrUnit = 'General Lesson',
      topicsCovered,
      understandingLevel,
      keyDifficulties,
      strengthsObserved,
      homeworkAssignedText,
      homeworkDueDate,
      recommendedNextTopic,
      volunteerFeedback,
    } = req.body || {};

    if (!studentId || !topicsCovered || !understandingLevel || !recommendedNextTopic) {
      return res.status(400).json({
        error: 'studentId, topicsCovered, understandingLevel, and recommendedNextTopic are required.',
      });
    }

    const record = await db.sessionTeachingRecord.create({
      data: {
        sessionId,
        studentId,
        volunteerUserId: user.id,
        subject: String(subject).trim(),
        chapterOrUnit: String(chapterOrUnit).trim(),
        topicsCovered: String(topicsCovered).trim(),
        understandingLevel,
        keyDifficulties: keyDifficulties?.trim() || null,
        strengthsObserved: strengthsObserved?.trim() || null,
        homeworkAssignedText: homeworkAssignedText?.trim() || null,
        homeworkDueDate: homeworkDueDate ? new Date(homeworkDueDate) : null,
        recommendedNextTopic: String(recommendedNextTopic).trim(),
        volunteerFeedback: volunteerFeedback?.trim() || null,
      },
      include: {
        student: true,
        volunteer: true,
      },
    });

    let homeworkAssignment = null;
    if (homeworkAssignedText?.trim()) {
      const dueDate = homeworkDueDate ? new Date(homeworkDueDate) : new Date(Date.now() + 86400000);

      homeworkAssignment = await db.homeworkAssignment.create({
        data: {
          studentId,
          sessionId,
          assignedByUserId: user.id,
          title: `Homework: ${String(topicsCovered).slice(0, 40)}`,
          subject: String(subject).trim(),
          description: homeworkAssignedText.trim(),
          dueDate,
          status: 'PENDING',
        },
      });
    }

    return res.status(201).json({ success: true, record, homeworkAssignment });
  } catch (error) {
    console.error('Error logging teaching record:', error);
    return res.status(500).json({ error: 'Failed to record student teaching progress' });
  }
});

router.post('/:id/submit-report', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { id: sessionId } = req.params;
    const { generalNotes } = req.body || {};

    const session = await db.teachingSession.findUnique({
      where: { id: sessionId },
      include: {
        teachingRecords: {
          include: { student: true },
        },
      },
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const completedSession = await db.teachingSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        reportedByUserId: user.id,
        reportedAt: new Date(),
        generalNotes: generalNotes !== undefined ? generalNotes : session.generalNotes,
      },
    });

    const handoversCreated = [];

    for (const record of session.teachingRecords) {
      const handover = await db.teachingHandover.create({
        data: {
          studentId: record.studentId,
          fromSessionId: sessionId,
          lastTaughtSubject: record.subject,
          lastTaughtTopic: record.topicsCovered,
          recordedUnderstanding: record.understandingLevel,
          strugglingPoints: record.keyDifficulties || null,
          assignedHomeworkBrief: record.homeworkAssignedText || null,
          recommendedNextLesson: record.recommendedNextTopic,
          isAcknowledged: false,
        },
      });
      handoversCreated.push(handover);
    }

    return res.json({
      success: true,
      message: 'Session report submitted and teaching handovers compiled for next groups.',
      session: completedSession,
      handoversCount: handoversCreated.length,
    });
  } catch (error) {
    console.error('Error submitting session report:', error);
    return res.status(500).json({ error: 'Failed to submit session report' });
  }
});

export default router;
