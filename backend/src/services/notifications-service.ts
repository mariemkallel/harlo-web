import { StatusPost } from '@prisma/client';
import { prisma } from '../lib/prisma';

async function notifyNewPost(post: StatusPost): Promise<void> {
  const members = await prisma.membership.findMany({
    where: { groupId: post.groupId, userId: { not: post.userId } },
    select: { userId: true },
  });

  if (members.length === 0) return;

  await prisma.notification.createMany({
    data: members.map((m) => ({
      userId: m.userId,
      actorId: post.userId,
      postId: post.id,
      type: 'NEW_POST',
    })),
  });
}

async function notifyAcknowledgement(post: StatusPost, ackUserId: string): Promise<void> {
  await prisma.notification.create({
    data: {
      userId: post.userId,
      actorId: ackUserId,
      postId: post.id,
      type: 'POST_ACKNOWLEDGED',
    },
  });
}

async function listNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      actor: { select: { id: true, displayName: true } },
      post: { select: { id: true, category: true, message: true } },
    },
  });
}

async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({ where: { userId, read: false } });
}

async function markRead(userId: string, notificationId: string): Promise<void> {
  const result = await prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { read: true },
  });
  if (result.count === 0) throw new Error('NOT_FOUND');
}

async function markAllRead(userId: string): Promise<void> {
  await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
}

export {
  notifyNewPost,
  notifyAcknowledgement,
  listNotifications,
  getUnreadCount,
  markRead,
  markAllRead,
};
