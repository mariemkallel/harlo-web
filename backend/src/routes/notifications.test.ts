import request from 'supertest';
import { app } from '../index';
import { prisma } from '../lib/prisma';

async function signupAndGetToken(email: string) {
  const res = await request(app).post('/api/auth/signup').send({
    email,
    password: 'password123',
    displayName: 'Test User',
  });
  return res.body.data.token as string;
}

async function createGroup(token: string) {
  const res = await request(app)
    .post('/api/groups')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Test House' });
  return res.body.data as { id: string; inviteCode: string };
}

function futureDate(hoursFromNow = 24) {
  return new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
}

beforeEach(async () => {
  await prisma.notification.deleteMany();
  await prisma.acknowledgement.deleteMany();
  await prisma.statusPost.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.group.deleteMany();
  await prisma.user.deleteMany();
});

describe('notifications on post creation', () => {
  it('notifies other group members but not the author', async () => {
    const aliceToken = await signupAndGetToken('alice@example.com');
    const bobToken = await signupAndGetToken('bob@example.com');
    const group = await createGroup(aliceToken);

    await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ inviteCode: group.inviteCode });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ message: 'Quiet please', category: 'QUIET_REQUEST', expiresAt: futureDate() });

    const bobRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${bobToken}`);

    expect(bobRes.body.unreadCount).toBe(1);
    expect(bobRes.body.data).toHaveLength(1);
    expect(bobRes.body.data[0].type).toBe('NEW_POST');
    expect(bobRes.body.data[0].actor.displayName).toBe('Test User');

    const aliceRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(aliceRes.body.data).toHaveLength(0);
  });
});

describe('notifications on acknowledgement', () => {
  it('notifies the post author when someone acknowledges', async () => {
    const aliceToken = await signupAndGetToken('alice@example.com');
    const bobToken = await signupAndGetToken('bob@example.com');
    const group = await createGroup(aliceToken);

    await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ inviteCode: group.inviteCode });

    const createRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ message: 'Quiet please', category: 'QUIET_REQUEST', expiresAt: futureDate() });

    const postId = createRes.body.data.id;

    await request(app)
      .post(`/api/posts/${postId}/acknowledge`)
      .set('Authorization', `Bearer ${bobToken}`);

    const res = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${aliceToken}`);

    const ackNotifications = res.body.data.filter(
      (n: { type: string }) => n.type === 'POST_ACKNOWLEDGED'
    );
    expect(ackNotifications).toHaveLength(1);
    expect(ackNotifications[0].actor.displayName).toBe('Test User');
  });

  it('does not create a duplicate notification when acknowledging twice', async () => {
    const aliceToken = await signupAndGetToken('alice@example.com');
    const bobToken = await signupAndGetToken('bob@example.com');
    const group = await createGroup(aliceToken);

    await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ inviteCode: group.inviteCode });

    const createRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ message: 'Quiet please', category: 'QUIET_REQUEST', expiresAt: futureDate() });

    const postId = createRes.body.data.id;

    await request(app)
      .post(`/api/posts/${postId}/acknowledge`)
      .set('Authorization', `Bearer ${bobToken}`);
    await request(app)
      .post(`/api/posts/${postId}/acknowledge`)
      .set('Authorization', `Bearer ${bobToken}`);

    const res = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${aliceToken}`);

    const ackNotifications = res.body.data.filter(
      (n: { type: string }) => n.type === 'POST_ACKNOWLEDGED'
    );
    expect(ackNotifications).toHaveLength(1);
  });
});

describe('POST /api/notifications/:id/read', () => {
  it('marks a single notification as read', async () => {
    const aliceToken = await signupAndGetToken('alice@example.com');
    const bobToken = await signupAndGetToken('bob@example.com');
    const group = await createGroup(aliceToken);

    await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ inviteCode: group.inviteCode });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ message: 'Quiet please', category: 'QUIET_REQUEST', expiresAt: futureDate() });

    const listRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${bobToken}`);
    const notificationId = listRes.body.data[0].id;

    const readRes = await request(app)
      .post(`/api/notifications/${notificationId}/read`)
      .set('Authorization', `Bearer ${bobToken}`);
    expect(readRes.status).toBe(200);

    const afterRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${bobToken}`);
    expect(afterRes.body.unreadCount).toBe(0);
    expect(afterRes.body.data[0].read).toBe(true);
  });

  it('returns 404 for a notification belonging to another user', async () => {
    const aliceToken = await signupAndGetToken('alice@example.com');
    const bobToken = await signupAndGetToken('bob@example.com');
    const group = await createGroup(aliceToken);

    await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ inviteCode: group.inviteCode });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ message: 'Quiet please', category: 'QUIET_REQUEST', expiresAt: futureDate() });

    const listRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${bobToken}`);
    const notificationId = listRes.body.data[0].id;

    const res = await request(app)
      .post(`/api/notifications/${notificationId}/read`)
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/notifications/read-all', () => {
  it('marks every notification as read', async () => {
    const aliceToken = await signupAndGetToken('alice@example.com');
    const bobToken = await signupAndGetToken('bob@example.com');
    const group = await createGroup(aliceToken);

    await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ inviteCode: group.inviteCode });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ message: 'Post A', category: 'GENERAL_NOTE', expiresAt: futureDate() });
    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ message: 'Post B', category: 'GENERAL_NOTE', expiresAt: futureDate() });

    const res = await request(app)
      .post('/api/notifications/read-all')
      .set('Authorization', `Bearer ${bobToken}`);
    expect(res.status).toBe(200);

    const afterRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${bobToken}`);
    expect(afterRes.body.unreadCount).toBe(0);
  });
});
