import { Router } from 'express';
import db from '../lib/db';
import { hashPassword } from '../lib/auth';
import { requireAuth, requireClubHead } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();

    const whereClause: Record<string, unknown> = { role: 'VOLUNTEER' };

    if (q) {
      whereClause.OR = [{ fullName: { contains: q } }, { email: { contains: q } }];
    }

    const volunteers = await db.user.findMany({
      where: whereClause,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        volunteerProfile: true,
        groupMemberships: {
          include: {
            group: true,
          },
        },
      },
      orderBy: { fullName: 'asc' },
    });

    return res.json({ volunteers });
  } catch (error) {
    console.error('Error fetching volunteers:', error);
    return res.status(500).json({ error: 'Failed to fetch volunteer roster' });
  }
});

router.post('/', requireClubHead, async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      collegeRollNumber,
      department,
      academicYear,
      teachingSubjects,
      preferredClasses,
      availabilitySlots,
      maxHoursPerWeek,
      bio,
    } = req.body || {};

    if (!fullName || !email) {
      return res.status(400).json({ error: 'Full name and email are required' });
    }

    const cleanEmail = String(email).toLowerCase().trim();

    const existing = await db.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return res.status(409).json({
        error: `User with email "${cleanEmail}" already exists.`,
      });
    }

    const defaultPasswordHash = await hashPassword(password || 'password123');

    const newVolunteer = await db.user.create({
      data: {
        fullName: String(fullName).trim(),
        email: cleanEmail,
        phone: phone?.trim() || null,
        passwordHash: defaultPasswordHash,
        role: 'VOLUNTEER',
        status: 'ACTIVE',
        volunteerProfile: {
          create: {
            collegeRollNumber: collegeRollNumber?.trim() || null,
            department: department?.trim() || null,
            academicYear: academicYear?.trim() || null,
            teachingSubjects: JSON.stringify(teachingSubjects || ['Mathematics']),
            preferredClasses: JSON.stringify(preferredClasses || ['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4']),
            availabilitySlots: JSON.stringify(availabilitySlots || []),
            maxHoursPerWeek: maxHoursPerWeek ? parseInt(String(maxHoursPerWeek), 10) : 6,
            currentWorkloadHours: 0,
            bio: bio?.trim() || null,
            isLeadEligible: false,
          },
        },
      },
      include: {
        volunteerProfile: true,
      },
    });

    return res.status(201).json({
      success: true,
      volunteer: {
        id: newVolunteer.id,
        fullName: newVolunteer.fullName,
        email: newVolunteer.email,
        role: newVolunteer.role,
        volunteerProfile: newVolunteer.volunteerProfile,
      },
    });
  } catch (error) {
    console.error('Error creating volunteer:', error);
    return res.status(500).json({ error: 'Failed to create volunteer profile' });
  }
});

export default router;
