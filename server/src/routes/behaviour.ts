import { Router } from 'express';
import db from '../lib/db';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const studentId = String(req.query.studentId || '').trim();
    const type = String(req.query.type || '').trim();

    const whereClause: Record<string, unknown> = {};
    if (studentId) whereClause.studentId = studentId;
    if (type && type !== 'ALL') whereClause.observationType = type;

    const observations = await db.behaviourObservation.findMany({
      where: whereClause,
      include: {
        student: true,
        volunteer: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return res.json({ observations });
  } catch (error) {
    console.error('Error fetching behaviour observations:', error);
    return res.status(500).json({ error: 'Failed to fetch behaviour observations' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const {
      studentId,
      sessionId,
      observationType = 'POSITIVE',
      description,
      positiveReinforcementGiven,
      actionTaken,
    } = req.body || {};

    if (!studentId || !description) {
      return res.status(400).json({ error: 'studentId and description are required' });
    }

    const observation = await db.behaviourObservation.create({
      data: {
        studentId,
        sessionId: sessionId || null,
        volunteerUserId: user.id,
        observationType,
        description: String(description).trim(),
        positiveReinforcementGiven: positiveReinforcementGiven?.trim() || null,
        actionTaken: actionTaken?.trim() || null,
      },
      include: {
        student: true,
        volunteer: true,
      },
    });

    if (
      observationType === 'POSITIVE' ||
      observationType === 'PEER_COOPERATION' ||
      observationType === 'PARTICIPATION_HIGH'
    ) {
      await db.studentPoint.create({
        data: {
          studentId,
          points: 10,
          category: 'POSITIVE_BEHAVIOUR',
          reason: `Positive behaviour recognized: ${String(description).slice(0, 50)}`,
          awardedByUserId: user.id,
        },
      });
    }

    return res.status(201).json({ success: true, observation });
  } catch (error) {
    console.error('Error recording behaviour observation:', error);
    return res.status(500).json({ error: 'Failed to record observation' });
  }
});

export default router;
