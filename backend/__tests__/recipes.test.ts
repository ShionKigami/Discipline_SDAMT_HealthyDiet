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

describe('POST /api/recipes/publish', () => {
  it('требует авторизацию', async () => {
    const res = await request(app).post('/api/recipes/publish').send({ name: 'Test' });
    expect(res.status).toBe(401);
  });

  it('публикует рецепт с токеном', async () => {
    const res = await request(app)
      .post('/api/recipes/publish')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Смузи',
        ingredients: [{ name: 'Банан', weight: 100 }],
        totalWeight: 300,
        calories: 67,
        protein: 1,
        fat: 0.3,
        carbs: 15,
      });
    expect(res.status).toBe(200);
    expect(res.body.id).toBeTruthy();
  });
});

describe('GET /api/recipes/public/search', () => {
  it('находит опубликованный рецепт', async () => {
    const res = await request(app).get('/api/recipes/public/search?q=смузи');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].name).toBe('Смузи');
  });

  it('не находит неопубликованные', async () => {
    const res = await request(app).get('/api/recipes/public/search?q=несуществующее');
    expect(res.body.length).toBe(0);
  });
});
