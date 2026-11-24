/**
 * Формат даты YYYY-MM-DD (ключ для дневника).
 */
export const formatDate = (d: Date): string => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

/**
 * Человеческий формат: «24 ноября 2026».
 */
export const formatDateHuman = (iso: string): string => {
  const months = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
  ];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
};

export const formatCalories = (n: number): string => `${Math.round(n)} ккал`;

export const formatNumber = (n: number, digits = 0): string =>
  n.toFixed(digits);

export const formatMacros = (p: number, f: number, c: number): string =>
  `Б ${Math.round(p)} · Ж ${Math.round(f)} · У ${Math.round(c)}`;
