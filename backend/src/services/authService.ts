import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { env } from '../config/env';

const SALT_ROUNDS = 10;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateEmail = (email: unknown): string => {
  const value = typeof email === 'string' ? email.trim() : '';
  if (!EMAIL_RE.test(value)) throw new Error('Некорректный email');
  return value;
};

const validatePassword = (password: unknown): void => {
  if (typeof password !== 'string' || password.length < 6) {
    throw new Error('Пароль должен содержать минимум 6 символов');
  }
};

export const authService = {
  async register(email: string, password: string, profile: any) {
    const normalizedEmail = validateEmail(email);
    validatePassword(password);

    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists) throw new Error('Пользователь уже существует');

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        profile: profile ? { create: profile } : undefined,
      },
      include: { profile: true },
    });

    const token = jwt.sign({ sub: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '30d' });
    return { user: { id: user.id, email: user.email, profile: user.profile }, token };
  },

  async login(email: string, password: string) {
    const normalizedEmail = typeof email === 'string' ? email.trim() : '';
    if (!EMAIL_RE.test(normalizedEmail) || typeof password !== 'string' || password.length === 0) {
      throw new Error('Неверный email или пароль');
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { profile: true },
    });
    if (!user) throw new Error('Неверный email или пароль');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new Error('Неверный email или пароль');

    const token = jwt.sign({ sub: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '30d' });
    return { user: { id: user.id, email: user.email, profile: user.profile }, token };
  },

  async me(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) throw new Error('Пользователь не найден');
    return { user: { id: user.id, email: user.email, profile: user.profile } };
  },
};
