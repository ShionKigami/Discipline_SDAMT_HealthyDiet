import { prisma } from '../src/config/database';

export const cleanDb = async () => {
  await prisma.diaryEntry.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.product.deleteMany();
};

export const testEmail = () =>
  `test-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@test.com`;
