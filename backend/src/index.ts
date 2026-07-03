import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth';
import { groupsRouter } from './routes/groups';
import { postsRouter } from './routes/posts';
import { uploadsRouter } from './routes/uploads';
import { notificationsRouter } from './routes/notifications';
import { startExpiryJob } from './jobs/expiry-job';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/posts', postsRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api/notifications', notificationsRouter);

app.get('/health', (_req, res) => {
  res.json({ data: { status: 'ok' } });
});

export { app };

// Only bind to a port when run directly — not when imported by tests
if (require.main === module) {
  startExpiryJob();
  const PORT = process.env.PORT ?? 4000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
