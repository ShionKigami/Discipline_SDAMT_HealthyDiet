import { authService } from '../../src/services/auth/authService';
import { tokenService } from '../../src/services/auth/tokenService';

describe('AuthFlow (integration)', () => {
  beforeEach(async () => {
    await authService.logout();
  });

  it('Регистрация создаёт пользователя и токен', async () => {
    const { user, token } = await authService.register('test@test.com', '123456', { age: 25 });
    expect(user.email).toBe('test@test.com');
    expect(user.id).toMatch(/^local-/);
    expect(token).toMatch(/^local-token-/);
    expect(authService.isLocalUser(user)).toBe(true);
  });

  it('Токен сохраняется после регистрации', async () => {
    await authService.register('a@b.com', '123456');
    const saved = await tokenService.getToken();
    expect(saved).toMatch(/^local-token-/);
  });

  it('getCurrentUser возвращает сохранённого пользователя', async () => {
    await authService.register('x@y.com', '123456');
    const u = await authService.getCurrentUser();
    expect(u?.email).toBe('x@y.com');
  });

  it('logout очищает пользователя и токен', async () => {
    await authService.register('x@y.com', '123456');
    await authService.logout();
    expect(await authService.getCurrentUser()).toBeNull();
    expect(await tokenService.getToken()).toBeNull();
  });

  it('Вход с коротким паролем бросает ошибку', async () => {
    await expect(authService.login('a@b.com', '123')).rejects.toThrow();
  });
});
