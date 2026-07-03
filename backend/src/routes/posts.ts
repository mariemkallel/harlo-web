import { Router } from 'express';
import { z } from 'zod';
import { PostCategory } from '@prisma/client';
import { authenticate } from '../middleware/authenticate';
import {
  createPost,
  listActivePosts,
  getPost,
  deletePost,
  acknowledgePost,
} from '../services/posts-service';

const postsRouter = Router();

const createPostSchema = z.object({
  message: z.string().min(1).max(500),
  category: z.nativeEnum(PostCategory),
  expiresAt: z.string().datetime({ message: 'expiresAt must be an ISO 8601 UTC datetime' }),
  photoUrl: z.string().url().optional(),
});

postsRouter.get('/', authenticate, async (req, res) => {
  try {
    const posts = await listActivePosts(req.userId);
    return res.status(200).json({ data: posts });
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_IN_GROUP') {
      return res.status(403).json({ error: 'You are not a member of any group' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

postsRouter.post('/', authenticate, async (req, res) => {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  try {
    const { post, tone } = await createPost({
      userId: req.userId,
      message: parsed.data.message,
      category: parsed.data.category,
      expiresAt: new Date(parsed.data.expiresAt),
      photoUrl: parsed.data.photoUrl,
    });
    return res.status(201).json({ data: post, tone });
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_IN_GROUP') {
      return res.status(403).json({ error: 'You are not a member of any group' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

postsRouter.get('/:id', authenticate, async (req, res) => {
  try {
    const post = await getPost(req.userId, req.params.id);
    return res.status(200).json({ data: post });
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_IN_GROUP') {
      return res.status(403).json({ error: 'You are not a member of any group' });
    }
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      return res.status(404).json({ error: 'Post not found' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

postsRouter.post('/:id/acknowledge', authenticate, async (req, res) => {
  try {
    const ack = await acknowledgePost(req.userId, req.params.id);
    return res.status(200).json({ data: ack });
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_IN_GROUP') {
      return res.status(403).json({ error: 'You are not a member of any group' });
    }
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      return res.status(404).json({ error: 'Post not found' });
    }
    if (err instanceof Error && err.message === 'POST_EXPIRED') {
      return res.status(400).json({ error: 'Cannot acknowledge an expired post' });
    }
    if (err instanceof Error && err.message === 'CANNOT_ACK_OWN_POST') {
      return res.status(400).json({ error: 'You cannot acknowledge your own post' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

postsRouter.delete('/:id', authenticate, async (req, res) => {
  try {
    await deletePost(req.userId, req.params.id);
    return res.status(200).json({ data: { deleted: true } });
  } catch (err) {
    if (err instanceof Error && err.message === 'NOT_FOUND') {
      return res.status(404).json({ error: 'Post not found' });
    }
    if (err instanceof Error && err.message === 'FORBIDDEN') {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export { postsRouter };
