import { Router } from 'express';
import db from '../lib/db';
import { requireAuth, requireClubHead } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const q = String(req.query.q || req.query.search || '').trim();
    const gradeLevel = String(req.query.gradeLevel || req.query.grade || '').trim();
    const board = String(req.query.board || '').trim();
    const status = String(req.query.status || 'ACTIVE').trim();
    const limitParam = req.query.limit ? parseInt(String(req.query.limit), 10) : undefined;

    const whereClause: Record<string, unknown> = {};

    if (status !== 'ALL') {
      whereClause.status = status;
    }

    if (gradeLevel && gradeLevel !== 'ALL') {
      whereClause.gradeLevel = gradeLevel;
    }

    if (board && board !== 'ALL') {
      whereClause.board = board;
    }

    if (q) {
      whereClause.OR = [
        { fullName: { contains: q } },
        { registrationNumber: { contains: q } },
        { schoolName: { contains: q } },
        { guardianName: { contains: q } },
      ];
    }

    const students = await db.student.findMany({
      where: whereClause,
      take: limitParam && !isNaN(limitParam) ? limitParam : undefined,
      include: {
        preferences: true,
        groupAssignments: {
          include: {
            group: true,
          },
        },
        handovers: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ students });
  } catch (error) {
    console.error('Error fetching students:', error);
    return res.status(500).json({ error: 'Failed to fetch student directory' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      fullName,
      registrationNumber,
      gradeLevel,
      standardDisplay,
      board,
      schoolName,
      mediumOfInstruction,
      guardianName,
      guardianPhone,
      guardianRelation,
      address,
      academicLevel,
      specialNotes,
      preferredSubjects,
      preferredTeachingStyle,
      languagePreference,
      learningDifficultyNotes,
    } = req.body || {};

    if (!fullName || !registrationNumber || !guardianName || !guardianPhone) {
      return res.status(400).json({
        error: 'Full name, registration number, and guardian details are required',
      });
    }

    const existingStudent = await db.student.findUnique({
      where: { registrationNumber: String(registrationNumber).trim() },
    });

    if (existingStudent) {
      return res.status(409).json({
        error: `A student with registration number "${registrationNumber}" already exists.`,
      });
    }

    let cleanStandard = standardDisplay;
    if (!cleanStandard) {
      if (gradeLevel === 'NURSERY') cleanStandard = 'Nursery';
      else if (gradeLevel === 'LKG') cleanStandard = 'LKG';
      else if (gradeLevel === 'UKG') cleanStandard = 'UKG';
      else cleanStandard = String(gradeLevel || 'CLASS_1').replace('CLASS_', 'Class ');
    }

    const newStudent = await db.student.create({
      data: {
        fullName: String(fullName).trim(),
        registrationNumber: String(registrationNumber).trim().toUpperCase(),
        gradeLevel: gradeLevel || 'CLASS_1',
        standardDisplay: cleanStandard,
        board: board || 'CBSE',
        schoolName: schoolName?.trim() || null,
        mediumOfInstruction: mediumOfInstruction || 'HINDI',
        guardianName: String(guardianName).trim(),
        guardianPhone: String(guardianPhone).trim(),
        guardianRelation: guardianRelation?.trim() || 'Parent',
        address: address?.trim() || null,
        academicLevel: academicLevel || 'AT_GRADE',
        status: 'ACTIVE',
        specialNotes: specialNotes?.trim() || null,
        preferences: {
          create: {
            preferredSubjects: JSON.stringify(preferredSubjects || ['Mathematics']),
            preferredTeachingStyle: preferredTeachingStyle?.trim() || null,
            languagePreference: languagePreference || 'Hindi',
            learningDifficultyNotes: learningDifficultyNotes?.trim() || null,
          },
        },
      },
      include: {
        preferences: true,
      },
    });

    return res.status(201).json({ success: true, student: newStudent });
  } catch (error) {
    console.error('Error creating student:', error);
    return res.status(500).json({ error: 'Failed to create student record' });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const student = await db.student.findUnique({
      where: { id },
      include: {
        preferences: true,
        groupAssignments: {
          include: {
            group: {
              include: {
                memberships: {
                  include: {
                    user: true,
                  },
                },
              },
            },
          },
        },
        teachingRecords: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            volunteer: true,
            session: true,
          },
        },
        handovers: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            fromSession: {
              include: {
                reportedByUser: true,
              },
            },
          },
        },
        homeworkAssignments: {
          orderBy: { dueDate: 'desc' },
          take: 10,
          include: {
            assignedByUser: true,
          },
        },
        attendances: {
          orderBy: { sessionId: 'desc' },
          take: 10,
          include: {
            session: true,
          },
        },
        points: {
          orderBy: { awardedAt: 'desc' },
          take: 10,
          include: {
            awardedByUser: true,
          },
        },
        assessmentResults: {
          orderBy: { recordedAt: 'desc' },
          take: 10,
          include: {
            assessment: true,
            recordedByUser: true,
          },
        },
        badgeAwards: {
          orderBy: { awardedAt: 'desc' },
          include: {
            badge: true,
          },
        },
        behaviourObservations: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            volunteer: true,
          },
        },
      },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    return res.json({ student });
  } catch (error) {
    console.error('Error fetching student profile:', error);
    return res.status(500).json({ error: 'Failed to fetch student profile' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      fullName,
      gradeLevel,
      standardDisplay,
      board,
      schoolName,
      mediumOfInstruction,
      guardianName,
      guardianPhone,
      guardianRelation,
      address,
      academicLevel,
      status,
      specialNotes,
      preferredSubjects,
      preferredTeachingStyle,
      languagePreference,
      learningDifficultyNotes,
    } = req.body || {};

    const existing = await db.student.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Student not found' });
    }

    let cleanStandard = standardDisplay || existing.standardDisplay;
    if (gradeLevel && gradeLevel !== existing.gradeLevel) {
      if (gradeLevel === 'NURSERY') cleanStandard = 'Nursery';
      else if (gradeLevel === 'LKG') cleanStandard = 'LKG';
      else if (gradeLevel === 'UKG') cleanStandard = 'UKG';
      else cleanStandard = String(gradeLevel).replace('CLASS_', 'Class ');
    }

    const updated = await db.student.update({
      where: { id },
      data: {
        fullName: fullName?.trim() || existing.fullName,
        gradeLevel: gradeLevel || existing.gradeLevel,
        standardDisplay: cleanStandard,
        board: board || existing.board,
        schoolName: schoolName !== undefined ? schoolName?.trim() : existing.schoolName,
        mediumOfInstruction: mediumOfInstruction || existing.mediumOfInstruction,
        guardianName: guardianName?.trim() || existing.guardianName,
        guardianPhone: guardianPhone?.trim() || existing.guardianPhone,
        guardianRelation: guardianRelation?.trim() || existing.guardianRelation,
        address: address !== undefined ? address?.trim() : existing.address,
        academicLevel: academicLevel || existing.academicLevel,
        status: status || existing.status,
        specialNotes: specialNotes !== undefined ? specialNotes?.trim() : existing.specialNotes,
        preferences: {
          upsert: {
            create: {
              preferredSubjects: JSON.stringify(preferredSubjects || ['Mathematics']),
              preferredTeachingStyle: preferredTeachingStyle?.trim() || null,
              languagePreference: languagePreference || 'Hindi',
              learningDifficultyNotes: learningDifficultyNotes?.trim() || null,
            },
            update: {
              preferredSubjects: preferredSubjects ? JSON.stringify(preferredSubjects) : undefined,
              preferredTeachingStyle:
                preferredTeachingStyle !== undefined ? preferredTeachingStyle?.trim() : undefined,
              languagePreference: languagePreference || undefined,
              learningDifficultyNotes:
                learningDifficultyNotes !== undefined ? learningDifficultyNotes?.trim() : undefined,
            },
          },
        },
      },
      include: {
        preferences: true,
      },
    });

    return res.json({ success: true, student: updated });
  } catch (error) {
    console.error('Error updating student:', error);
    return res.status(500).json({ error: 'Failed to update student profile' });
  }
});

router.delete('/:id', requireClubHead, async (req, res) => {
  try {
    const { id } = req.params;

    const student = await db.student.findUnique({ where: { id } });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const archivedStudent = await db.student.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });

    return res.json({
      success: true,
      message: `Student ${student.fullName} has been safely archived.`,
      student: archivedStudent,
    });
  } catch (error) {
    console.error('Error archiving student:', error);
    return res.status(500).json({ error: 'Failed to archive student record' });
  }
});

export default router;
