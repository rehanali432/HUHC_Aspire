import { Router } from 'express';
import db from '../lib/db';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;

    const notifications = await db.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return res.json({ notifications, unreadCount });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { action, notificationId, markAllRead, title, message, type, targetUserId, linkUrl } = req.body || {};

    if ((action === 'MARK_READ' || notificationId) && notificationId) {
      const updated = await db.notification.update({
        where: { id: notificationId },
        data: { isRead: true },
      });
      return res.json({ success: true, notification: updated });
    }

    if (action === 'MARK_ALL_READ' || markAllRead) {
      await db.notification.updateMany({
        where: { userId: user.id, isRead: false },
        data: { isRead: true },
      });
      return res.json({ success: true, message: 'All notifications marked as read' });
    }

    if (title && message) {
      const recipientId = targetUserId || user.id;
      const created = await db.notification.create({
        data: {
          userId: recipientId,
          type: type || 'ANNOUNCEMENT',
          title: String(title).trim(),
          message: String(message).trim(),
          linkUrl: linkUrl || null,
          isRead: false,
        },
      });
      return res.status(201).json({ success: true, notification: created });
    }

    return res.status(400).json({ error: 'Invalid notification action' });
  } catch (error) {
    console.error('Error processing notification request:', error);
    return res.status(500).json({ error: 'Failed to process notification' });
  }
});

export default router;
