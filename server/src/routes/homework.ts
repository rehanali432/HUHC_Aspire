import { Router } from 'express';
import db from '../lib/db';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const studentId = String(req.query.studentId || '').trim();
    const status = String(req.query.status || '').trim();

    const whereClause: Record<string, unknown> = {};
    if (studentId) whereClause.studentId = studentId;
    if (status && status !== 'ALL') whereClause.status = status;

    const homeworks = await db.homeworkAssignment.findMany({
      where: whereClause,
      include: {
        student: true,
        assignedByUser: true,
        evaluatedByUser: true,
      },
      orderBy: { dueDate: 'asc' },
    });

    return res.json({ homeworks });
  } catch (error) {
    console.error('Error fetching homework:', error);
    return res.status(500).json({ error: 'Failed to fetch homework assignments' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { studentId, title, subject, description, dueDate, sessionId } = req.body || {};

    if (!studentId || !title || !description || !dueDate) {
      return res.status(400).json({
        error: 'studentId, title, description, and dueDate are required',
      });
    }

    const homework = await db.homeworkAssignment.create({
      data: {
        studentId,
        sessionId: sessionId || null,
        assignedByUserId: user.id,
        title: String(title).trim(),
        subject: subject?.trim() || 'General Subject',
        description: String(description).trim(),
        dueDate: new Date(dueDate),
        status: 'PENDING',
      },
      include: {
        student: true,
        assignedByUser: true,
      },
    });

    return res.status(201).json({ success: true, homework });
  } catch (error) {
    console.error('Error creating homework:', error);
    return res.status(500).json({ error: 'Failed to create homework assignment' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { id } = req.params;
    const {
      status = 'EVALUATED',
      completionRating,
      evaluationFeedback,
      marksAwarded,
      maxMarks = 10,
    } = req.body || {};

    const existing = await db.homeworkAssignment.findUnique({
      where: { id },
      include: { student: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Homework not found' });
    }

    const updated = await db.homeworkAssignment.update({
      where: { id },
      data: {
        status,
        completionRating: completionRating || 'FULLY_DONE',
        evaluationFeedback: evaluationFeedback?.trim() || null,
        marksAwarded: marksAwarded !== undefined ? parseFloat(String(marksAwarded)) : null,
        maxMarks: maxMarks !== undefined ? parseFloat(String(maxMarks)) : 10,
        evaluatedByUserId: user.id,
        evaluatedAt: new Date(),
      },
      include: {
        student: true,
        evaluatedByUser: true,
      },
    });

    if (completionRating === 'FULLY_DONE') {
      await db.studentPoint.create({
        data: {
          studentId: existing.studentId,
          points: 15,
          category: 'HOMEWORK',
          reason: `Completed homework on time: ${existing.title}`,
          awardedByUserId: user.id,
        },
      });
    } else if (completionRating === 'PARTIALLY_DONE') {
      await db.studentPoint.create({
        data: {
          studentId: existing.studentId,
          points: 8,
          category: 'HOMEWORK',
          reason: `Effort made on homework: ${existing.title}`,
          awardedByUserId: user.id,
        },
      });
    }

    return res.json({ success: true, homework: updated });
  } catch (error) {
    console.error('Error evaluating homework:', error);
    return res.status(500).json({ error: 'Failed to evaluate homework' });
  }
});

export default router;
