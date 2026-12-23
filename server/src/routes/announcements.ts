import { Router } from 'express';
import db from '../lib/db';
import { requireAuth, requireClubHead } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const now = new Date();

    const announcements = await db.announcement.findMany({
      where: {
        OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
        targetRole: { in: ['ALL', user.role] },
      },
      include: { authorUser: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return res.json({ announcements });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    return res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

router.post('/', requireClubHead, async (req, res) => {
  try {
    const user = req.user!;
    const { title, content, priority = 'NORMAL', targetRole = 'ALL', expiryDays } = req.body || {};

    if (!title || !content) {
      return res.status(400).json({ error: 'title and content are required' });
    }

    let expiresAt: Date | null = null;
    if (expiryDays && typeof expiryDays === 'number') {
      expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);
    }

    const announcement = await db.announcement.create({
      data: {
        title: String(title).trim(),
        content: String(content).trim(),
        priority,
        targetRole,
        authorUserId: user.id,
        expiresAt,
      },
      include: { authorUser: true },
    });

    const userFilter: Record<string, unknown> = { status: 'ACTIVE' };
    if (targetRole !== 'ALL') userFilter.role = targetRole;

    const recipients = await db.user.findMany({
      where: userFilter,
      select: { id: true },
    });

    for (const r of recipients) {
      await db.notification.create({
        data: {
          userId: r.id,
          type: 'ANNOUNCEMENT',
          title: `Announcement: ${String(title).trim()}`,
          message: String(content).trim().slice(0, 120),
          linkUrl: '/tools',
          isRead: false,
        },
      });
    }

    return res.status(201).json({
      success: true,
      announcement,
      notifiedCount: recipients.length,
    });
  } catch (error) {
    console.error('Error broadcasting announcement:', error);
    return res.status(500).json({ error: 'Failed to broadcast announcement' });
  }
});

export default router;
