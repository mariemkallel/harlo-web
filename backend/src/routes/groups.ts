import { Router } from 'express';

const groupsRouter = Router();

groupsRouter.post('/', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

groupsRouter.post('/join', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

groupsRouter.get('/me', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

export { groupsRouter };
