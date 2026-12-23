import { Router } from 'express';
import db from '../lib/db';
import { requireAuth } from '../middleware/authMiddleware';
import { generatePersonalizedLessonPlan } from '../lib/ai-service';

const router = Router();

router.post('/lesson-plan', requireAuth, async (req, res) => {
  try {
    const { studentId, topicId } = req.body || {};

    if (!studentId || !topicId) {
      return res.status(400).json({ error: 'studentId and topicId are required' });
    }

    const lessonPlan = await generatePersonalizedLessonPlan(studentId, topicId);

    await db.aiLessonPlan.create({
      data: {
        studentId,
        topicId,
        lessonOutlineJson: JSON.stringify(lessonPlan.timeline30Min),
        practiceQuestions: JSON.stringify(lessonPlan.practiceQuestions),
        homeworkSuggestions: JSON.stringify(lessonPlan.homeworkSuggestion),
        status: 'DRAFT',
      },
    });

    return res.json({ success: true, lessonPlan });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to generate personalized lesson plan';
    console.error('Error generating AI lesson plan:', error);
    return res.status(500).json({ error: message });
  }
});

export default router;
