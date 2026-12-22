import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/database';
import { cleanDb, testEmail } from './helpers';

const app = createApp();

beforeAll(async () => {
  await cleanDb();
});

afterAll(async () => {
  await cleanDb();
  await prisma.$disconnect();
});

describe('POST /api/auth/register', () => {
  it('создаёт пользователя и возвращает токен', async () => {
    const email = testEmail();
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email,
        password: '123456',
        profile: { gender: 'male', age: 25, height: 175, weight: 70, activityLevel: 1.55, goal: 'maintain' },
      });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(email);
    expect(res.body.user.id).toMatch(/^c/);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.profile.age).toBe(25);
  });

  it('отказывает при повторной регистрации того же email', async () => {
    const email = testEmail();
    await request(app).post('/api/auth/register').send({ email, password: '123456' });
    const res = await request(app).post('/api/auth/register').send({ email, password: '123456' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/существует/i);
  });

  it('отклоняет некорректный email и короткий пароль', async () => {
    const badEmail = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: '123456' });
    expect(badEmail.status).toBe(400);
    expect(badEmail.body.message).toMatch(/email/i);

    const shortPassword = await request(app)
      .post('/api/auth/register')
      .send({ email: testEmail(), password: '123' });
    expect(shortPassword.status).toBe(400);
    expect(shortPassword.body.message).toMatch(/пароль/i);
  });
});

describe('POST /api/auth/login', () => {
  it('успешный вход возвращает токен', async () => {
    const email = testEmail();
    await request(app).post('/api/auth/register').send({ email, password: '123456' });
    const res = await request(app).post('/api/auth/login').send({ email, password: '123456' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it('неверный пароль → 401', async () => {
    const email = testEmail();
    await request(app).post('/api/auth/register').send({ email, password: '123456' });
    const res = await request(app).post('/api/auth/login').send({ email, password: 'wrong' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('возвращает пользователя при валидном токене', async () => {
    const email = testEmail();
    const reg = await request(app).post('/api/auth/register').send({ email, password: '123456' });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(email);
  });

  it('без токена → 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
