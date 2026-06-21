import { Router } from 'express';

const postsRouter = Router();

postsRouter.get('/', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

postsRouter.post('/', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

postsRouter.get('/:id', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

postsRouter.post('/:id/acknowledge', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

postsRouter.delete('/:id', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

export { postsRouter };
