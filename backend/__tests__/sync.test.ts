import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/database';
import { cleanDb, testEmail } from './helpers';

const app = createApp();

let token: string;

beforeAll(async () => {
  await cleanDb();
  const email = testEmail();
  const reg = await request(app).post('/api/auth/register').send({ email, password: '123456' });
  token = reg.body.token;
});

afterAll(async () => {
  await cleanDb();
  await prisma.$disconnect();
});

describe('GET /api/sync/pull', () => {
  it('требует авторизацию', async () => {
    const res = await request(app).get('/api/sync/pull');
    expect(res.status).toBe(401);
  });

  it('возвращает пустые changes + timestamp', async () => {
    const res = await request(app)
      .get('/api/sync/pull?lastPulledAt=0')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.changes).toBeDefined();
    expect(res.body.timestamp).toBeGreaterThan(0);
    expect(res.body.changes.profiles.created).toEqual([]);
  });
});

describe('POST /api/sync/push', () => {
  it('принимает changes и отвечает ok:true', async () => {
    const res = await request(app)
      .post('/api/sync/push')
      .set('Authorization', `Bearer ${token}`)
      .send({ changes: { profiles: { created: [], updated: [], deleted: [] } } });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});
