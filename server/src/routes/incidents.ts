import { Router } from 'express';
import db from '../lib/db';
import { requireAuth, requireClubHead } from '../middleware/authMiddleware';

const router = Router();

// Strictly restricted to Club Heads!
router.get('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    if (user.role !== 'CLUB_HEAD') {
      return res.status(403).json({
        error: 'Access denied. Confidential incident reports are strictly restricted to Club Heads.',
      });
    }

    const status = String(req.query.status || '').trim();
    const whereClause: Record<string, unknown> = {};
    if (status && status !== 'ALL') whereClause.resolutionStatus = status;

    const incidents = await db.confidentialIncidentReport.findMany({
      where: whereClause,
      include: {
        student: true,
        reporterUser: true,
        resolvedByUser: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ incidents });
  } catch (error) {
    console.error('Error fetching confidential incidents:', error);
    return res.status(500).json({ error: 'Failed to fetch confidential incident reports' });
  }
});

// Any authenticated user can report a safeguarding incident
router.post('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { studentId, severity = 'MODERATE', incidentDetails, witnessNames } = req.body || {};

    if (!studentId || !incidentDetails) {
      return res.status(400).json({ error: 'studentId and incidentDetails are required' });
    }

    const report = await db.confidentialIncidentReport.create({
      data: {
        studentId,
        reporterUserId: user.id,
        severity,
        incidentDetails: String(incidentDetails).trim(),
        witnessNames: witnessNames?.trim() || null,
        resolutionStatus: 'OPEN',
        isRestrictedToHeads: true,
      },
      include: {
        student: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Confidential report submitted safely. It will be reviewed exclusively by Club Heads.',
      reportId: report.id,
    });
  } catch (error) {
    console.error('Error submitting confidential report:', error);
    return res.status(500).json({ error: 'Failed to record confidential incident report' });
  }
});

router.post('/:id/resolve', requireClubHead, async (req, res) => {
  try {
    const user = req.user!;
    const { id } = req.params;
    const { actionTaken, resolutionStatus = 'RESOLVED' } = req.body || {};

    const report = await db.confidentialIncidentReport.findUnique({ where: { id } });
    if (!report) {
      return res.status(404).json({ error: 'Incident report not found' });
    }

    const updated = await db.confidentialIncidentReport.update({
      where: { id },
      data: {
        resolutionStatus,
        clubHeadActionTaken: actionTaken?.trim() || 'Reviewed and addressed by Club Head.',
        resolvedByUserId: user.id,
        resolvedAt: new Date(),
      },
      include: { student: true },
    });

    return res.json({
      success: true,
      message: 'Incident marked as resolved with action recorded.',
      report: updated,
    });
  } catch (error) {
    console.error('Error resolving incident:', error);
    return res.status(500).json({ error: 'Failed to resolve incident report' });
  }
});

export default router;
