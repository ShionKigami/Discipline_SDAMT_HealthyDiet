import { getErrorMessage } from '../../src/utils/errors';

describe('getErrorMessage', () => {
  it('возвращает сообщение сервера, если оно есть', () => {
    const error = {
      isAxiosError: true,
      response: { status: 400, data: { message: 'Некорректный email' } },
    };
    expect(getErrorMessage(error)).toBe('Некорректный email');
  });

  it('объясняет 503 как пробуждение сервера', () => {
    const error = {
      isAxiosError: true,
      response: { status: 503, data: {} },
    };
    expect(getErrorMessage(error)).toMatch(/просыпается/i);
  });

  it('без ответа сервера подсказывает про интернет или сон сервера', () => {
    const error = { isAxiosError: true, response: undefined, code: 'ERR_NETWORK' };
    expect(getErrorMessage(error)).toMatch(/Нет связи с сервером/i);
  });

  it('таймаут объясняет отдельно', () => {
    const error = { isAxiosError: true, response: undefined, code: 'ECONNABORTED' };
    expect(getErrorMessage(error)).toMatch(/долго не отвечает/i);
  });

  it('обычную ошибку берёт по message, иначе возвращает fallback', () => {
    expect(getErrorMessage(new Error('Нет доступа'))).toBe('Нет доступа');
    expect(getErrorMessage(null, 'Резерв')).toBe('Резерв');
  });
});
