import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/database';
import { testEmail } from './helpers';

const app = createApp();
const suffix = Date.now();
let token: string;
let userId: string;

const withAuth = (req: request.Test) => req.set('Authorization', `Bearer ${token}`);

beforeAll(async () => {
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ email: testEmail(), password: '123456' });
  token = reg.body.token;
  userId = reg.body.user.id;

  await prisma.product.createMany({
    data: [
      { name: `Яблоко-${suffix}`, calories: 52, protein: 0.3, fat: 0.2, carbs: 14, isGlobal: true },
      { name: `Банан-${suffix}`, calories: 89, protein: 1.1, fat: 0.3, carbs: 23, isGlobal: true },
      { name: `Куриная грудка-${suffix}`, calories: 165, protein: 31, fat: 3.6, carbs: 0, isGlobal: true },
      { name: `Творог-${suffix}`, calories: 121, protein: 17, fat: 5, carbs: 3, brand: `ТестБренд-${suffix}`, isGlobal: true },
    ],
  });
});

afterAll(async () => {
  await prisma.product.deleteMany({ where: { name: { contains: String(suffix) } } });
  await prisma.product.deleteMany({ where: { userId } });
  await prisma.user.deleteMany({ where: { id: userId } });
  await prisma.$disconnect();
});

describe('GET /api/products (защита маршрутов)', () => {
  it('search без токена → 401', async () => {
    const res = await request(app).get('/api/products/search');
    expect(res.status).toBe(401);
  });

  it('POST без токена → 401', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Без токена', calories: 10, protein: 1, fat: 1, carbs: 1 });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/products', () => {
  it('создаёт продукт с userId из токена и игнорирует чужой userId и isGlobal', async () => {
    const res = await withAuth(
      request(app).post('/api/products').send({
        name: `Продукт-${suffix}`,
        calories: 100,
        protein: 5,
        fat: 2,
        carbs: 10,
        userId: 'чужой-пользователь',
        isGlobal: true,
      })
    );
    expect(res.status).toBe(200);
    expect(res.body.userId).toBe(userId);
    expect(res.body.isGlobal).toBe(false);
  });

  it('отклоняет продукт без названия и с некорректными числами', async () => {
    const noName = await withAuth(
      request(app).post('/api/products').send({ name: '   ', calories: 100, protein: 5, fat: 2, carbs: 10 })
    );
    expect(noName.status).toBe(400);

    const badNumber = await withAuth(
      request(app).post('/api/products').send({ name: 'Кривой', calories: 'abc', protein: 5, fat: 2, carbs: 10 })
    );
    expect(badNumber.status).toBe(400);
  });
});

describe('GET /api/products/search', () => {
  it('находит продукты по подстроке', async () => {
    const res = await withAuth(request(app).get(`/api/products/search?q=Яблоко-${suffix}`));
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].name).toBe(`Яблоко-${suffix}`);
  });

  it('фильтрует по калориям', async () => {
    const res = await withAuth(request(app).get('/api/products/search?minCalories=100&maxCalories=200'));
    expect(res.body.every((p: any) => p.calories >= 100 && p.calories <= 200)).toBe(true);
  });

  it('фильтрует по белкам, жирам и углеводам', async () => {
    const res = await withAuth(
      request(app).get(`/api/products/search?q=${suffix}&minProtein=20&maxFat=10`)
    );
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].name).toBe(`Куриная грудка-${suffix}`);
  });

  it('фильтрует по бренду', async () => {
    const res = await withAuth(request(app).get(`/api/products/search?brand=ТестБренд-${suffix}`));
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].name).toBe(`Творог-${suffix}`);
  });

  it('сортирует по калориям и белкам', async () => {
    const asc = await withAuth(request(app).get(`/api/products/search?q=${suffix}&sort=calories_asc`));
    const cals = asc.body.map((p: any) => p.calories);
    expect([...cals].sort((a: number, b: number) => a - b)).toEqual(cals);

    const prot = await withAuth(request(app).get(`/api/products/search?q=${suffix}&sort=protein_desc`));
    expect(prot.body[0].protein).toBe(31);
  });
});

describe('GET /api/products/check', () => {
  it('exists:true при совпадении', async () => {
    const res = await withAuth(request(app).get(`/api/products/check?name=Яблоко-${suffix}`));
    expect(res.body.exists).toBe(true);
  });

  it('exists:false при несуществующем', async () => {
    const res = await withAuth(request(app).get('/api/products/check?name=НесуществующийПродукт12345'));
    expect(res.body.exists).toBe(false);
  });
});

describe('GET /api/products/barcode/:barcode', () => {
  it('404 при неизвестном', async () => {
    const res = await withAuth(request(app).get('/api/products/barcode/0000000000'));
    expect(res.status).toBe(404);
  });
});
