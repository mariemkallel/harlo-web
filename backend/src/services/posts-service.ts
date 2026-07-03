import { PostCategory } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { checkTone } from './tone-check-service';
import { notifyNewPost, notifyAcknowledgement } from './notifications-service';

interface CreatePostInput {
  userId: string;
  message: string;
  category: PostCategory;
  expiresAt: Date;
  photoUrl?: string;
}

async function getGroupIdForUser(userId: string): Promise<string> {
  const membership = await prisma.membership.findFirst({ where: { userId } });
  if (!membership) throw new Error('NOT_IN_GROUP');
  return membership.groupId;
}

async function createPost(input: CreatePostInput) {
  const groupId = await getGroupIdForUser(input.userId);

  const toneResult = await checkTone(input.message);

  const post = await prisma.statusPost.create({
    data: {
      userId: input.userId,
      groupId,
      message: input.message,
      category: input.category,
      expiresAt: input.expiresAt,
      photoUrl: input.photoUrl,
    },
    include: {
      user: { select: { id: true, displayName: true } },
      acknowledgements: { select: { userId: true } },
    },
  });

  await notifyNewPost(post);

  return { post, tone: toneResult };
}

async function listActivePosts(userId: string) {
  const groupId = await getGroupIdForUser(userId);

  return prisma.statusPost.findMany({
    where: { groupId, status: 'ACTIVE' },
    orderBy: { expiresAt: 'asc' },
    include: {
      user: { select: { id: true, displayName: true } },
      acknowledgements: { select: { userId: true } },
    },
  });
}

async function getPost(userId: string, postId: string) {
  const groupId = await getGroupIdForUser(userId);

  const post = await prisma.statusPost.findUnique({
    where: { id: postId },
    include: {
      user: { select: { id: true, displayName: true } },
      acknowledgements: { select: { userId: true } },
    },
  });

  if (!post || post.groupId !== groupId) throw new Error('NOT_FOUND');
  return post;
}

async function deletePost(userId: string, postId: string) {
  const post = await prisma.statusPost.findUnique({ where: { id: postId } });
  if (!post) throw new Error('NOT_FOUND');
  if (post.userId !== userId) throw new Error('FORBIDDEN');

  await prisma.statusPost.delete({ where: { id: postId } });
}

async function acknowledgePost(userId: string, postId: string) {
  const groupId = await getGroupIdForUser(userId);

  const post = await prisma.statusPost.findUnique({ where: { id: postId } });
  if (!post || post.groupId !== groupId) throw new Error('NOT_FOUND');
  if (post.status === 'EXPIRED') throw new Error('POST_EXPIRED');
  if (post.userId === userId) throw new Error('CANNOT_ACK_OWN_POST');

  const existing = await prisma.acknowledgement.findUnique({
    where: { statusPostId_userId: { statusPostId: postId, userId } },
  });
  if (existing) return existing;

  const ack = await prisma.acknowledgement.create({
    data: { statusPostId: postId, userId },
  });

  await notifyAcknowledgement(post, userId);

  return ack;
}

export { createPost, listActivePosts, getPost, deletePost, acknowledgePost };
