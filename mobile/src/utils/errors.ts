import axios from 'axios';

export const getErrorMessage = (
  error: unknown,
  fallback = 'Что-то пошло не так. Попробуйте ещё раз.'
): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        return 'Сервер долго не отвечает. Попробуйте ещё раз через минуту.';
      }
      return 'Нет связи с сервером. Проверьте интернет или подождите минуту — сервер мог засыпать.';
    }
    if (error.response.status === 503) {
      return 'Сервер просыпается. Подождите 1–2 минуты и попробуйте снова.';
    }
    const data = error.response.data as { message?: unknown } | undefined;
    if (data && typeof data.message === 'string' && data.message) {
      return data.message;
    }
    return fallback;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};
