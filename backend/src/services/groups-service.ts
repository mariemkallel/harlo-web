import { randomBytes } from 'crypto';
import { prisma } from '../lib/prisma';

interface CreateGroupInput {
  userId: string;
  name: string;
}

interface JoinGroupInput {
  userId: string;
  inviteCode: string;
}

function generateInviteCode(): string {
  return randomBytes(4).toString('hex').toUpperCase();
}

async function createGroup(input: CreateGroupInput) {
  const existing = await prisma.membership.findFirst({ where: { userId: input.userId } });
  if (existing) {
    throw new Error('ALREADY_IN_GROUP');
  }

  return prisma.group.create({
    data: {
      name: input.name,
      inviteCode: generateInviteCode(),
      memberships: {
        create: { userId: input.userId },
      },
    },
    include: {
      memberships: {
        include: { user: { select: { id: true, displayName: true } } },
      },
    },
  });
}

async function joinGroup(input: JoinGroupInput) {
  const existing = await prisma.membership.findFirst({ where: { userId: input.userId } });
  if (existing) {
    throw new Error('ALREADY_IN_GROUP');
  }

  const group = await prisma.group.findUnique({ where: { inviteCode: input.inviteCode } });
  if (!group) {
    throw new Error('INVALID_INVITE_CODE');
  }

  await prisma.membership.create({ data: { userId: input.userId, groupId: group.id } });

  return prisma.group.findUniqueOrThrow({
    where: { id: group.id },
    include: {
      memberships: {
        include: { user: { select: { id: true, displayName: true } } },
      },
    },
  });
}

async function getMyGroup(userId: string) {
  const membership = await prisma.membership.findFirst({
    where: { userId },
    include: {
      group: {
        include: {
          memberships: {
            include: { user: { select: { id: true, displayName: true, email: true } } },
          },
        },
      },
    },
  });

  if (!membership) {
    throw new Error('NOT_IN_GROUP');
  }

  return membership.group;
}

export { createGroup, joinGroup, getMyGroup };
