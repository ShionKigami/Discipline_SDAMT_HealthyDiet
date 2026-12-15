import {
  isValidEmail, isValidPassword, isValidNumber,
  isValidPositiveNumber, isInRange, sanitizeNumeric,
} from '../../src/utils/validators';

describe('validators', () => {
  it('isValidEmail', () => {
    expect(isValidEmail('a@b.com')).toBe(true);
    expect(isValidEmail('bad')).toBe(false);
  });
  it('isValidPassword: минимум 6 символов', () => {
    expect(isValidPassword('123456')).toBe(true);
    expect(isValidPassword('12345')).toBe(false);
  });
  it('isValidNumber', () => {
    expect(isValidNumber('123')).toBe(true);
    expect(isValidNumber('abc')).toBe(false);
  });
  it('isValidPositiveNumber', () => {
    expect(isValidPositiveNumber('5')).toBe(true);
    expect(isValidPositiveNumber('0')).toBe(false);
  });
  it('isInRange', () => {
    expect(isInRange(5, 0, 10)).toBe(true);
    expect(isInRange(15, 0, 10)).toBe(false);
  });
  it('sanitizeNumeric оставляет только цифры и точку', () => {
    expect(sanitizeNumeric('12a3.4b')).toBe('123.4');
    expect(sanitizeNumeric('12.3.4')).toBe('12.34');
  });
});
