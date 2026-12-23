import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { getStudentContinuityContext } from '../lib/continuity-engine';

const router = Router();

router.get('/:studentId', requireAuth, async (req, res) => {
  try {
    const { studentId } = req.params;
    const briefing = await getStudentContinuityContext(studentId);

    if (!briefing) {
      return res.status(404).json({ error: 'Student not found' });
    }

    return res.json({ briefing });
  } catch (error) {
    console.error('Error retrieving student continuity briefing:', error);
    return res.status(500).json({ error: 'Failed to retrieve continuity context' });
  }
});

export default router;
