import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import {
  listNotifications,
  getUnreadCount,
  markRead,
  markAllRead,
} from '../services/notifications-service';

const notificationsRouter = Router();

notificationsRouter.get('/', authenticate, async (req, res) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      listNotifications(req.userId),
      getUnreadCount(req.userId),
    ]);
    return res.status(200).json({ data: notifications, unreadCount });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

notificationsRouter.post('/:id/read', authenticate, async (req, res) => {
  try {
    await markRead(req.userId, req.params.id);
    return res.status(200).json({ data: { read: true } });
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      return res.status(404).json({ error: 'Notification not found' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

notificationsRouter.post('/read-all', authenticate, async (req, res) => {
  try {
    await markAllRead(req.userId);
    return res.status(200).json({ data: { read: true } });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export { notificationsRouter };
