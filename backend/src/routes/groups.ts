import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { createGroup, joinGroup, getMyGroup } from '../services/groups-service';

const groupsRouter = Router();

const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
});

const joinGroupSchema = z.object({
  inviteCode: z.string().min(1),
});

groupsRouter.post('/', authenticate, async (req, res) => {
  const parsed = createGroupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  try {
    const group = await createGroup({ userId: req.userId, name: parsed.data.name });
    return res.status(201).json({ data: group });
  } catch (err) {
    if (err instanceof Error && err.message === 'ALREADY_IN_GROUP') {
      return res.status(400).json({ error: 'You are already a member of a group' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

groupsRouter.post('/join', authenticate, async (req, res) => {
  const parsed = joinGroupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  try {
    const group = await joinGroup({ userId: req.userId, inviteCode: parsed.data.inviteCode });
    return res.status(200).json({ data: group });
  } catch (err) {
    if (err instanceof Error && err.message === 'ALREADY_IN_GROUP') {
      return res.status(400).json({ error: 'You are already a member of a group' });
    }
    if (err instanceof Error && err.message === 'INVALID_INVITE_CODE') {
      return res.status(404).json({ error: 'Invite code not found' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

groupsRouter.get('/me', authenticate, async (req, res) => {
  try {
    const group = await getMyGroup(req.userId);
    return res.status(200).json({ data: group });
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_IN_GROUP') {
      return res.status(404).json({ error: 'You are not a member of any group' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export { groupsRouter };
