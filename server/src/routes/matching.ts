import { Router } from 'express';
import db from '../lib/db';
import { requireAuth, requireClubHead } from '../middleware/authMiddleware';
import {
  calculateMatchScore,
  type VolunteerCandidate,
  type StudentMatchTarget,
} from '../lib/matching-engine';

const router = Router();

router.get('/', requireAuth, async (_req, res) => {
  try {
    const allStudents = await db.student.findMany({
      where: { status: 'ACTIVE' },
      include: {
        preferences: true,
        groupAssignments: { include: { group: true } },
        volunteerAssignments: {
          include: {
            volunteerProfile: {
              include: { user: true },
            },
          },
        },
        teachingRecords: true,
      },
    });

    const unassignedStudents = allStudents.filter(
      (s) =>
        s.groupAssignments.length === 0 ||
        !s.volunteerAssignments.some((a) => a.status === 'APPROVED')
    );

    const volunteers = await db.user.findMany({
      where: { role: 'VOLUNTEER', status: 'ACTIVE' },
      include: {
        volunteerProfile: { include: { assignments: true } },
        groupMemberships: { include: { group: true } },
        sessionRecords: true,
      },
    });

    const volunteerCandidates: VolunteerCandidate[] = volunteers.map((v) => {
      let subjects: string[] = ['Mathematics'];
      let classes: string[] = ['CLASS_1', 'CLASS_4'];
      try {
        subjects = JSON.parse(v.volunteerProfile?.teachingSubjects || '["Mathematics"]');
      } catch {}
      try {
        classes = JSON.parse(v.volunteerProfile?.preferredClasses || '["CLASS_1", "CLASS_4"]');
      } catch {}

      return {
        userId: v.id,
        fullName: v.fullName,
        department: v.volunteerProfile?.department,
        teachingSubjects: subjects,
        preferredClasses: classes,
        maxHoursPerWeek: v.volunteerProfile?.maxHoursPerWeek || 6,
        currentWorkloadHours: v.volunteerProfile?.currentWorkloadHours || 0,
        existingCommitments: v.groupMemberships.map((m) => ({
          dayOfWeek: m.group.dayOfWeek,
          timeSlotStart: m.group.timeSlotStart,
          timeSlotEnd: m.group.timeSlotEnd,
          groupName: m.group.name,
        })),
        pastPairingsCount: v.sessionRecords.length,
      };
    });

    const recommendations = [];

    for (const student of unassignedStudents) {
      let preferredSubjects: string[] = ['Mathematics'];
      try {
        preferredSubjects = JSON.parse(student.preferences?.preferredSubjects || '["Mathematics"]');
      } catch {}

      const studentTarget: StudentMatchTarget = {
        id: student.id,
        fullName: student.fullName,
        gradeLevel: student.gradeLevel,
        standardDisplay: student.standardDisplay,
        board: student.board,
        preferredSubjects,
        learningDifficultyNotes: student.preferences?.learningDifficultyNotes,
      };

      const matches = volunteerCandidates
        .map((candidate) => {
          const priorStudentSessions =
            volunteers
              .find((v) => v.id === candidate.userId)
              ?.sessionRecords.filter((r) => r.studentId === student.id).length || 0;

          const scored = calculateMatchScore(
            { ...candidate, pastPairingsCount: priorStudentSessions },
            studentTarget
          );

          return {
            ...scored,
            volunteerProfileId: volunteers.find((v) => v.id === candidate.userId)?.volunteerProfile?.id,
          };
        })
        .sort((a, b) => b.totalScore - a.totalScore);

      recommendations.push({
        student: {
          id: student.id,
          fullName: student.fullName,
          standardDisplay: student.standardDisplay,
          board: student.board,
          gradeLevel: student.gradeLevel,
          preferredSubjects,
          learningDifficultyNotes: student.preferences?.learningDifficultyNotes,
          groupCount: student.groupAssignments.length,
        },
        topMatches: matches.slice(0, 3),
      });
    }

    const pendingAssignments = await db.volunteerStudentAssignment.findMany({
      where: { status: 'PENDING_APPROVAL' },
      include: {
        student: true,
        volunteerProfile: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      unassignedStudentsCount: unassignedStudents.length,
      recommendations,
      pendingAssignments,
    });
  } catch (error) {
    console.error('Error calculating matching recommendations:', error);
    return res.status(500).json({ error: 'Failed to generate matching recommendations' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { studentId, volunteerProfileId, subject = 'Mathematics' } = req.body || {};

    if (!studentId || !volunteerProfileId) {
      return res.status(400).json({ error: 'studentId and volunteerProfileId are required' });
    }

    const existing = await db.volunteerStudentAssignment.findFirst({
      where: {
        studentId,
        volunteerProfileId,
        status: { in: ['PENDING_APPROVAL', 'APPROVED'] },
      },
    });

    if (existing) {
      return res.status(400).json({
        error: 'This volunteer-student pairing already exists or is pending approval.',
      });
    }

    const assignment = await db.volunteerStudentAssignment.create({
      data: {
        studentId,
        volunteerProfileId,
        subject,
        status: user.role === 'CLUB_HEAD' ? 'APPROVED' : 'PENDING_APPROVAL',
        approvedByUserId: user.role === 'CLUB_HEAD' ? user.id : null,
        approvedAt: user.role === 'CLUB_HEAD' ? new Date() : null,
      },
      include: {
        student: true,
        volunteerProfile: {
          include: { user: true },
        },
      },
    });

    return res.status(201).json({ success: true, assignment });
  } catch (error) {
    console.error('Error creating assignment pairing:', error);
    return res.status(500).json({ error: 'Failed to create student-volunteer pairing' });
  }
});

router.post('/approve', requireClubHead, async (req, res) => {
  try {
    const user = req.user!;
    const { assignmentId, action, rejectionReason } = req.body || {};

    if (!assignmentId || !action) {
      return res.status(400).json({ error: 'assignmentId and action (APPROVE/REJECT) are required' });
    }

    const assignment = await db.volunteerStudentAssignment.findUnique({ where: { id: assignmentId } });
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    if (action === 'APPROVE') {
      const updated = await db.volunteerStudentAssignment.update({
        where: { id: assignmentId },
        data: {
          status: 'APPROVED',
          approvedByUserId: user.id,
          approvedAt: new Date(),
        },
        include: {
          student: true,
          volunteerProfile: { include: { user: true } },
        },
      });

      return res.json({
        success: true,
        message: 'Assignment pairing approved successfully.',
        assignment: updated,
      });
    }

    if (action === 'REJECT') {
      const updated = await db.volunteerStudentAssignment.update({
        where: { id: assignmentId },
        data: {
          status: 'REJECTED',
          rejectionReason: rejectionReason || 'Rejected by Club Head review',
        },
      });

      return res.json({
        success: true,
        message: 'Assignment pairing rejected.',
        assignment: updated,
      });
    }

    return res.status(400).json({ error: 'Invalid action specified' });
  } catch (error) {
    console.error('Error approving assignment:', error);
    return res.status(500).json({ error: 'Failed to update assignment approval' });
  }
});

export default router;
