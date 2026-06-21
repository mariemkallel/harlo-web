import { Router } from 'express';

const authRouter = Router();

authRouter.post('/signup', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

authRouter.post('/login', (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

export { authRouter };
