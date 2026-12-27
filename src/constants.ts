export const DESKTOP_BREAKPOINT = 800;

export const CATEGORIES = [
  'Ходовая',
  'Тормозная система',
  'Система питания',
  'Впускная система',
  'Выпускная система',
  'Двигатель',
  'Трансмиссия и КПП',
  'Фильтры',
  'Кузовные детали',
  'Система охлаждения',
  'Система ГРМ',
] as const;

export type Category = (typeof CATEGORIES)[number];
