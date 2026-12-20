import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/database';
import { testEmail } from './helpers';

const app = createApp();
let token: string;
let userId: string;

beforeAll(async () => {
  const email = testEmail();
  const reg = await request(app).post('/api/auth/register').send({
    email, password: '123456',
    profile: { gender: 'male', age: 25, height: 175, weight: 70, activityLevel: 1.55, goal: 'maintain' },
  });
  token = reg.body.token;
  userId = reg.body.user.id;
});

afterAll(async () => {
  await prisma.diaryEntry.deleteMany({ where: { userId } });
  await prisma.recipe.deleteMany({ where: { userId } });
  await prisma.product.deleteMany({ where: { userId } });
  await prisma.profile.deleteMany({ where: { userId } });
  await prisma.user.deleteMany({ where: { id: userId } });
  await prisma.$disconnect();
});

describe('GET /api/sync/pull', () => {
  it('требует авторизацию', async () => {
    const res = await request(app).get('/api/sync/pull');
    expect(res.status).toBe(401);
  });

  it('возвращает профиль и пустые списки', async () => {
    const res = await request(app)
      .get('/api/sync/pull?lastPulledAt=0')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.changes.profiles.created.length).toBe(1);
    expect(res.body.changes.profiles.created[0].age).toBe(25);
    expect(res.body.timestamp).toBeGreaterThan(0);
  });
});

describe('POST /api/sync/push', () => {
  it('создаёт продукт в БД', async () => {
    const res = await request(app)
      .post('/api/sync/push')
      .set('Authorization', `Bearer ${token}`)
      .send({
        changes: {
          products: {
            created: [{
              id: 'test-prod-sync-1',
              name: 'Синх-продукт',
              calories: 100, protein: 5, fat: 3, carbs: 10,
              isGlobal: false,
            }],
            updated: [], deleted: [],
          },
        },
      });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);

    const created = await prisma.product.findUnique({ where: { id: 'test-prod-sync-1' } });
    expect(created?.name).toBe('Синх-продукт');
    expect(created?.userId).toBe(userId);
  });

  it('удаляет продукт по id', async () => {
    const res = await request(app)
      .post('/api/sync/push')
      .set('Authorization', `Bearer ${token}`)
      .send({
        changes: { products: { created: [], updated: [], deleted: ['test-prod-sync-1'] } },
      });
    expect(res.status).toBe(200);

    const deleted = await prisma.product.findUnique({ where: { id: 'test-prod-sync-1' } });
    expect(deleted).toBeNull();
  });
});
