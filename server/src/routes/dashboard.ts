import { Router } from 'express';
import db from '../lib/db';
import { requireAuth, requireClubHead } from '../middleware/authMiddleware';

const router = Router();

router.get('/head', requireClubHead, async (_req, res) => {
  try {
    const [
      totalStudents,
      totalVolunteers,
      totalGroups,
      completedSessions,
      pendingHomeworkCount,
      recentHandovers,
      openIncidentsCount,
      pendingAssignmentsCount,
      strugglingRecords,
      activeStudents,
    ] = await Promise.all([
      db.student.count({ where: { status: 'ACTIVE' } }),
      db.user.count({ where: { role: 'VOLUNTEER', status: 'ACTIVE' } }),
      db.volunteerGroup.count({ where: { isActive: true } }),
      db.teachingSession.count({ where: { status: 'COMPLETED' } }),
      db.homeworkAssignment.count({ where: { status: 'PENDING' } }),
      db.teachingHandover.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          student: true,
          fromSession: {
            include: {
              reportedByUser: true,
              group: true,
            },
          },
        },
      }),
      db.confidentialIncidentReport.count({ where: { resolutionStatus: 'OPEN' } }),
      db.volunteerStudentAssignment.count({
        where: { status: { in: ['PENDING', 'PENDING_APPROVAL'] } },
      }),
      db.sessionTeachingRecord.findMany({
        where: { understandingLevel: 'STRUGGLING' },
        take: 2,
        orderBy: { createdAt: 'desc' },
        include: { student: true, session: true },
      }),
      db.student.findMany({
        where: { status: 'ACTIVE' },
        select: { id: true, board: true, gradeLevel: true },
      }),
    ]);

    return res.json({
      totalStudents,
      totalVolunteers,
      totalGroups,
      completedSessions,
      pendingHomeworkCount,
      recentHandovers,
      openIncidentsCount,
      pendingAssignmentsCount,
      strugglingRecords,
      activeStudents,
    });
  } catch (error) {
    console.error('Error loading Club Head dashboard:', error);
    return res.status(500).json({ error: 'Failed to load Club Head dashboard metrics' });
  }
});

router.get('/volunteer', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.id;

    const [
      profile,
      memberships,
      pendingHomeworks,
      recentHandovers,
      completedSessionsCount,
      allStudents,
    ] = await Promise.all([
      db.volunteerProfile.findUnique({ where: { userId } }),
      db.groupMembership.findMany({
        where: { userId },
        include: {
          group: {
            include: {
              studentLinks: {
                include: {
                  student: {
                    include: {
                      teachingRecords: {
                        take: 1,
                        orderBy: { createdAt: 'desc' },
                      },
                      homeworkAssignments: {
                        where: { status: 'PENDING' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      }),
      db.homeworkAssignment.findMany({
        where: { status: 'PENDING' },
        take: 4,
        include: { student: true },
      }),
      db.teachingHandover.findMany({
        take: 4,
        orderBy: { createdAt: 'desc' },
        include: {
          student: true,
          fromSession: {
            include: {
              reportedByUser: true,
              group: true,
            },
          },
        },
      }),
      db.volunteerAttendance.count({
        where: { userId, status: 'PRESENT' },
      }),
      db.student.findMany({
        where: { status: 'ACTIVE' },
        take: 6,
      }),
    ]);

    const assignedGroups = memberships.map((m) => m.group);
    const assignedStudents = assignedGroups.flatMap((g) => g.studentLinks.map((sl) => sl.student));
    const activeStudents = assignedStudents.length > 0 ? assignedStudents : allStudents;

    return res.json({
      profile,
      assignedGroups,
      activeStudents,
      pendingHomeworks,
      recentHandovers,
      completedSessionsCount,
    });
  } catch (error) {
    console.error('Error loading Volunteer dashboard:', error);
    return res.status(500).json({ error: 'Failed to load Volunteer dashboard metrics' });
  }
});

export default router;
