import { Router } from 'express';
import db from '../lib/db';
import { requireAuth, requireClubHead } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const board = String(req.query.board || 'CBSE');
    const gradeLevel = String(req.query.gradeLevel || 'CLASS_4');

    const subjects = await db.curriculumSubject.findMany({
      where: { board, gradeLevel },
      include: {
        chapters: {
          include: { topics: true },
          orderBy: { chapterNumber: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });

    return res.json({ subjects });
  } catch (error) {
    console.error('Error fetching curriculum:', error);
    return res.status(500).json({ error: 'Failed to fetch curriculum structure' });
  }
});

router.post('/', requireClubHead, async (req, res) => {
  try {
    const { subjectId, chapterNumber, chapterTitle, topics = [] } = req.body || {};

    if (!subjectId || !chapterTitle) {
      return res.status(400).json({ error: 'subjectId and chapterTitle required' });
    }

    const chapter = await db.curriculumChapter.create({
      data: {
        subjectId,
        chapterNumber: chapterNumber || 1,
        title: String(chapterTitle).trim(),
        topics: {
          create: topics.map((t: { title: string; learningObjectives?: string; difficultyTier?: number }, idx: number) => ({
            topicNumber: idx + 1,
            title: String(t.title).trim(),
            learningObjectives: t.learningObjectives || null,
            difficultyTier: t.difficultyTier || 1,
          })),
        },
      },
      include: { topics: true },
    });

    return res.status(201).json({ success: true, chapter });
  } catch (error) {
    console.error('Error creating chapter:', error);
    return res.status(500).json({ error: 'Failed to create chapter' });
  }
});

router.get('/progress', requireAuth, async (req, res) => {
  try {
    const studentId = String(req.query.studentId || '').trim();
    if (!studentId) {
      return res.status(400).json({ error: 'studentId required' });
    }

    const progress = await db.studentSyllabusProgress.findMany({
      where: { studentId },
      include: {
        topic: {
          include: {
            chapter: {
              include: { subject: true },
            },
          },
        },
      },
    });

    return res.json({ progress });
  } catch (error) {
    console.error('Error fetching student syllabus progress:', error);
    return res.status(500).json({ error: 'Failed to fetch syllabus progress' });
  }
});

router.post('/progress', requireAuth, async (req, res) => {
  try {
    const { studentId, topicId, status = 'IN_PROGRESS', masteryScore = 50 } = req.body || {};
    if (!studentId || !topicId) {
      return res.status(400).json({ error: 'studentId and topicId are required' });
    }

    const progress = await db.studentSyllabusProgress.upsert({
      where: {
        studentId_topicId: { studentId, topicId },
      },
      create: {
        studentId,
        topicId,
        status,
        masteryScore: parseFloat(String(masteryScore)),
        lastAssessedAt: new Date(),
      },
      update: {
        status,
        masteryScore: parseFloat(String(masteryScore)),
        lastAssessedAt: new Date(),
      },
      include: { topic: true },
    });

    return res.json({ success: true, progress });
  } catch (error) {
    console.error('Error updating topic progress:', error);
    return res.status(500).json({ error: 'Failed to update topic status' });
  }
});

export default router;
