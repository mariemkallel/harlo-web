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
  await prisma.acknowledgement.deleteMany();
  await prisma.statusPost.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.group.deleteMany();
  await prisma.user.deleteMany();
});

describe('POST /api/posts', () => {
  it('creates a post and returns it with tone result', async () => {
    const token = await signupAndGetToken('alice@example.com');
    await createGroup(token);

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        message: 'Quiet please, recovering from surgery until Sunday',
        category: 'QUIET_REQUEST',
        expiresAt: futureDate(48),
      });

    expect(res.status).toBe(201);
    expect(res.body.data.message).toBe('Quiet please, recovering from surgery until Sunday');
    expect(res.body.data.status).toBe('ACTIVE');
    expect(res.body.tone).toEqual({ flagged: false });
  });

  it('returns 400 for an invalid category', async () => {
    const token = await signupAndGetToken('alice@example.com');
    await createGroup(token);

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Hello', category: 'INVALID', expiresAt: futureDate() });

    expect(res.status).toBe(400);
  });

  it('returns 403 if user has no group', async () => {
    const token = await signupAndGetToken('alice@example.com');

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Hello', category: 'GENERAL_NOTE', expiresAt: futureDate() });

    expect(res.status).toBe(403);
  });
});

describe('GET /api/posts', () => {
  it('returns active posts for the group, soonest-expiring first', async () => {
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
      .send({ message: 'Post A', category: 'GENERAL_NOTE', expiresAt: futureDate(48) });

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ message: 'Post B', category: 'QUIET_REQUEST', expiresAt: futureDate(24) });

    const res = await request(app)
      .get('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0].message).toBe('Post B');
  });
});

describe('GET /api/posts/:id', () => {
  it('returns a single post', async () => {
    const token = await signupAndGetToken('alice@example.com');
    await createGroup(token);

    const createRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Hello', category: 'GENERAL_NOTE', expiresAt: futureDate() });

    const postId = createRes.body.data.id;
    const res = await request(app)
      .get(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(postId);
  });

  it('returns 404 for a post from a different group', async () => {
    const aliceToken = await signupAndGetToken('alice@example.com');
    const bobToken = await signupAndGetToken('bob@example.com');
    await createGroup(aliceToken);
    await createGroup(bobToken);

    const createRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ message: 'Private', category: 'GENERAL_NOTE', expiresAt: futureDate() });

    const postId = createRes.body.data.id;
    const res = await request(app)
      .get(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${bobToken}`);

    expect(res.status).toBe(404);
  });
});

describe('POST /api/posts/:id/acknowledge', () => {
  it('lets a group member acknowledge a post', async () => {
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

    const res = await request(app)
      .post(`/api/posts/${postId}/acknowledge`)
      .set('Authorization', `Bearer ${bobToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.userId).toBeDefined();
  });

  it('returns 400 when the poster tries to acknowledge their own post', async () => {
    const token = await signupAndGetToken('alice@example.com');
    await createGroup(token);

    const createRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Hello', category: 'GENERAL_NOTE', expiresAt: futureDate() });

    const res = await request(app)
      .post(`/api/posts/${createRes.body.data.id}/acknowledge`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/posts/:id', () => {
  it('lets the poster delete their own post', async () => {
    const token = await signupAndGetToken('alice@example.com');
    await createGroup(token);

    const createRes = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Hello', category: 'GENERAL_NOTE', expiresAt: futureDate() });

    const res = await request(app)
      .delete(`/api/posts/${createRes.body.data.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.deleted).toBe(true);
  });

  it('returns 403 when another user tries to delete the post', async () => {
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
      .send({ message: 'Hello', category: 'GENERAL_NOTE', expiresAt: futureDate() });

    const res = await request(app)
      .delete(`/api/posts/${createRes.body.data.id}`)
      .set('Authorization', `Bearer ${bobToken}`);

    expect(res.status).toBe(403);
  });
});
