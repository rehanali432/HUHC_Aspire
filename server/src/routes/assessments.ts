import { Router } from 'express';
import db from '../lib/db';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const gradeLevel = String(req.query.gradeLevel || '').trim();
    const board = String(req.query.board || '').trim();
    const type = String(req.query.type || '').trim();

    const whereClause: Record<string, unknown> = {};
    if (gradeLevel && gradeLevel !== 'ALL') whereClause.gradeLevel = gradeLevel;
    if (board && board !== 'ALL') whereClause.board = board;
    if (type && type !== 'ALL') whereClause.assessmentType = type;

    const assessments = await db.assessment.findMany({
      where: whereClause,
      include: {
        results: {
          include: {
            student: true,
            recordedByUser: true,
          },
        },
      },
      orderBy: { testDate: 'desc' },
    });

    return res.json({ assessments });
  } catch (error) {
    console.error('Error fetching assessments:', error);
    return res.status(500).json({ error: 'Failed to fetch assessments' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      title,
      assessmentType = 'WEEKLY_TEST',
      gradeLevel = 'CLASS_1',
      board = 'CBSE',
      subject = 'Mathematics',
      testDate,
      maxMarks = 25,
      passingMarks = 10,
      topicsCovered,
    } = req.body || {};

    if (!title || !topicsCovered || !testDate) {
      return res.status(400).json({ error: 'title, topicsCovered, and testDate are required' });
    }

    const assessment = await db.assessment.create({
      data: {
        title: String(title).trim(),
        assessmentType,
        gradeLevel,
        board,
        subject: String(subject).trim(),
        testDate: new Date(testDate),
        maxMarks: parseFloat(String(maxMarks)) || 25,
        passingMarks: parseFloat(String(passingMarks)) || 10,
        topicsCovered: String(topicsCovered).trim(),
      },
    });

    return res.status(201).json({ success: true, assessment });
  } catch (error) {
    console.error('Error creating assessment:', error);
    return res.status(500).json({ error: 'Failed to create assessment' });
  }
});

router.post('/:id/results', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { id: assessmentId } = req.params;
    const { studentId, marksObtained, areasOfStrength, areasForImprovement } = req.body || {};

    if (!studentId || marksObtained === undefined) {
      return res.status(400).json({ error: 'studentId and marksObtained are required' });
    }

    const assessment = await db.assessment.findUnique({ where: { id: assessmentId } });
    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    const marks = parseFloat(String(marksObtained));
    const percentage = Math.round((marks / assessment.maxMarks) * 100);

    let grade = 'Needs Remediation';
    if (percentage >= 85) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 50) grade = 'C';

    const result = await db.studentAssessmentResult.upsert({
      where: {
        assessmentId_studentId: { assessmentId, studentId },
      },
      create: {
        assessmentId,
        studentId,
        marksObtained: marks,
        percentage,
        grade,
        areasOfStrength: areasOfStrength?.trim() || null,
        areasForImprovement: areasForImprovement?.trim() || null,
        recordedByUserId: user.id,
      },
      update: {
        marksObtained: marks,
        percentage,
        grade,
        areasOfStrength: areasOfStrength?.trim() || null,
        areasForImprovement: areasForImprovement?.trim() || null,
        recordedByUserId: user.id,
      },
      include: {
        student: true,
      },
    });

    await db.studentPoint.create({
      data: {
        studentId,
        points: percentage >= 70 ? 25 : 15,
        category: 'ACADEMIC_IMPROVEMENT',
        reason: `Completed assessment: ${assessment.title} (${percentage}%)`,
        awardedByUserId: user.id,
      },
    });

    return res.json({ success: true, result });
  } catch (error) {
    console.error('Error recording assessment result:', error);
    return res.status(500).json({ error: 'Failed to record student assessment result' });
  }
});

export default router;
