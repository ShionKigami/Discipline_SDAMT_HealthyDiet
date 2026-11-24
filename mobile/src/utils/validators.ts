export const isValidNumber = (v: string): boolean => {
  if (!v) return false;
  const n = Number(v);
  return !isNaN(n) && isFinite(n) && n >= 0;
};

export const isValidPositiveNumber = (v: string): boolean => {
  if (!isValidNumber(v)) return false;
  return Number(v) > 0;
};

export const isValidEmail = (v: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export const isValidPassword = (v: string): boolean => v.length >= 6;

export const isInRange = (v: number, min: number, max: number): boolean =>
  v >= min && v <= max;

/**
 * Санитизация числового ввода — оставляет только цифры и одну точку.
 * Используется в NumericKeyboard и числовых инпутах.
 */
export const sanitizeNumeric = (v: string): string => {
  let cleaned = v.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length > 2) {
    cleaned = parts[0] + '.' + parts.slice(1).join('');
  }
  return cleaned;
};
