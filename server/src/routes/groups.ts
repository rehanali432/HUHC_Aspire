import { Router } from 'express';
import db from '../lib/db';
import { requireAuth, requireClubHead } from '../middleware/authMiddleware';
import { hasTimeOverlap } from '../lib/matching-engine';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const day = String(req.query.day || '').trim();

    const whereClause: Record<string, unknown> = { isActive: true };
    if (day && day !== 'ALL') {
      whereClause.dayOfWeek = day;
    }

    const groups = await db.volunteerGroup.findMany({
      where: whereClause,
      include: {
        memberships: {
          include: {
            user: {
              include: {
                volunteerProfile: true,
              },
            },
          },
        },
        studentLinks: {
          include: {
            student: true,
          },
        },
        sessions: {
          take: 3,
          orderBy: { sessionDate: 'desc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return res.json({ groups });
  } catch (error) {
    console.error('Error fetching groups:', error);
    return res.status(500).json({ error: 'Failed to fetch volunteer groups' });
  }
});

router.post('/', requireClubHead, async (req, res) => {
  try {
    const {
      name,
      dayOfWeek,
      timeSlotStart,
      timeSlotEnd,
      locationCenter,
      maxVolunteers,
      leaderUserId,
    } = req.body || {};

    if (!name || !dayOfWeek || !timeSlotStart || !timeSlotEnd) {
      return res.status(400).json({
        error: 'Name, day of week, and start/end times are required',
      });
    }

    const newGroup = await db.volunteerGroup.create({
      data: {
        name: String(name).trim(),
        dayOfWeek: String(dayOfWeek).toUpperCase(),
        timeSlotStart: String(timeSlotStart).trim(),
        timeSlotEnd: String(timeSlotEnd).trim(),
        locationCenter: locationCenter?.trim() || 'Main HUHC Center',
        maxVolunteers: maxVolunteers ? parseInt(String(maxVolunteers), 10) : 8,
        isActive: true,
        memberships: leaderUserId
          ? {
              create: {
                userId: leaderUserId,
                roleInGroup: 'LEADER',
              },
            }
          : undefined,
      },
      include: {
        memberships: {
          include: {
            user: true,
          },
        },
      },
    });

    return res.status(201).json({ success: true, group: newGroup });
  } catch (error) {
    console.error('Error creating group:', error);
    return res.status(500).json({ error: 'Failed to create volunteer group' });
  }
});

router.post('/:id/members', requireClubHead, async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const { userId, roleInGroup = 'MEMBER' } = req.body || {};

    if (!userId) {
      return res.status(400).json({ error: 'Volunteer userId is required' });
    }

    const targetGroup = await db.volunteerGroup.findUnique({ where: { id: groupId } });
    if (!targetGroup) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const existingMemberships = await db.groupMembership.findMany({
      where: { userId },
      include: { group: true },
    });

    for (const m of existingMemberships) {
      if (m.groupId === groupId) {
        return res.status(400).json({ error: 'Volunteer is already a member of this group.' });
      }

      const isConflict = hasTimeOverlap(
        targetGroup.dayOfWeek,
        targetGroup.timeSlotStart,
        targetGroup.timeSlotEnd,
        m.group.dayOfWeek,
        m.group.timeSlotStart,
        m.group.timeSlotEnd
      );

      if (isConflict) {
        return res.status(409).json({
          error: `Scheduling Conflict: Volunteer is already assigned to "${m.group.name}" on ${m.group.dayOfWeek} (${m.group.timeSlotStart} - ${m.group.timeSlotEnd}).`,
          conflict: true,
        });
      }
    }

    const membership = await db.groupMembership.create({
      data: {
        groupId,
        userId,
        roleInGroup,
      },
      include: {
        user: true,
      },
    });

    const profile = await db.volunteerProfile.findUnique({ where: { userId } });
    if (profile) {
      await db.volunteerProfile.update({
        where: { userId },
        data: { currentWorkloadHours: profile.currentWorkloadHours + 2 },
      });
    }

    return res.status(201).json({ success: true, membership });
  } catch (error) {
    console.error('Error adding group member:', error);
    return res.status(500).json({ error: 'Failed to add volunteer to group' });
  }
});

router.delete('/:id/members', requireClubHead, async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const userId = String(req.query.userId || '').trim();

    if (!userId) {
      return res.status(400).json({ error: 'userId parameter required' });
    }

    await db.groupMembership.deleteMany({
      where: { groupId, userId },
    });

    const profile = await db.volunteerProfile.findUnique({ where: { userId } });
    if (profile && profile.currentWorkloadHours >= 2) {
      await db.volunteerProfile.update({
        where: { userId },
        data: { currentWorkloadHours: profile.currentWorkloadHours - 2 },
      });
    }

    return res.json({ success: true, message: 'Volunteer removed from group' });
  } catch {
    return res.status(500).json({ error: 'Failed to remove member' });
  }
});

router.post('/:id/students', requireAuth, async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const { studentId } = req.body || {};

    if (!studentId) {
      return res.status(400).json({ error: 'studentId is required' });
    }

    const existing = await db.groupStudentAssignment.findUnique({
      where: {
        groupId_studentId: { groupId, studentId },
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Student is already assigned to this group.' });
    }

    const assignment = await db.groupStudentAssignment.create({
      data: { groupId, studentId, status: 'ACTIVE' },
      include: { student: true },
    });

    return res.status(201).json({ success: true, assignment });
  } catch (error) {
    console.error('Error assigning student to group:', error);
    return res.status(500).json({ error: 'Failed to assign student to group' });
  }
});

router.delete('/:id/students', requireAuth, async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const studentId = String(req.query.studentId || '').trim();

    if (!studentId) {
      return res.status(400).json({ error: 'studentId required' });
    }

    await db.groupStudentAssignment.deleteMany({
      where: { groupId, studentId },
    });

    return res.json({ success: true, message: 'Student removed from group' });
  } catch {
    return res.status(500).json({ error: 'Failed to remove student from group' });
  }
});

export default router;
