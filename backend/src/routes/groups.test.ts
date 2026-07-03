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

beforeEach(async () => {
  await prisma.membership.deleteMany();
  await prisma.group.deleteMany();
  await prisma.user.deleteMany();
});


describe('POST /api/groups', () => {
  it('creates a group and returns an invite code', async () => {
    const token = await signupAndGetToken('alice@example.com');

    const res = await request(app)
      .post('/api/groups')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Flat 4B' });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Flat 4B');
    expect(res.body.data.inviteCode).toMatch(/^[A-F0-9]{8}$/);
    expect(res.body.data.memberships).toHaveLength(1);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).post('/api/groups').send({ name: 'Flat 4B' });
    expect(res.status).toBe(401);
  });

  it('returns 400 if the user is already in a group', async () => {
    const token = await signupAndGetToken('alice@example.com');
    await request(app)
      .post('/api/groups')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Flat 4B' });

    const res = await request(app)
      .post('/api/groups')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Another Group' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('You are already a member of a group');
  });
});

describe('POST /api/groups/join', () => {
  it('lets a second user join via invite code', async () => {
    const ownerToken = await signupAndGetToken('alice@example.com');
    const joinerToken = await signupAndGetToken('bob@example.com');

    const createRes = await request(app)
      .post('/api/groups')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Flat 4B' });

    const { inviteCode } = createRes.body.data;

    const joinRes = await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${joinerToken}`)
      .send({ inviteCode });

    expect(joinRes.status).toBe(200);
    expect(joinRes.body.data.inviteCode).toBe(inviteCode);
    expect(joinRes.body.data.memberships).toHaveLength(2);
  });

  it('returns 404 for an invalid invite code', async () => {
    const token = await signupAndGetToken('alice@example.com');
    const res = await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${token}`)
      .send({ inviteCode: 'BADCODE' });

    expect(res.status).toBe(404);
  });

  it('returns 400 if the user is already in a group', async () => {
    const aliceToken = await signupAndGetToken('alice@example.com');
    const bobToken = await signupAndGetToken('bob@example.com');

    const createRes = await request(app)
      .post('/api/groups')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'Flat 4B' });

    const { inviteCode } = createRes.body.data;

    await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ inviteCode });

    const res = await request(app)
      .post('/api/groups/join')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ inviteCode });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/groups/me', () => {
  it('returns the group and its members', async () => {
    const token = await signupAndGetToken('alice@example.com');
    await request(app)
      .post('/api/groups')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Flat 4B' });

    const res = await request(app)
      .get('/api/groups/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Flat 4B');
    expect(res.body.data.memberships).toHaveLength(1);
  });

  it('returns 404 if the user has no group', async () => {
    const token = await signupAndGetToken('alice@example.com');
    const res = await request(app)
      .get('/api/groups/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});
