import { Router } from 'express';

const uploadsRouter = Router();

uploadsRouter.post('/', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

export { uploadsRouter };
