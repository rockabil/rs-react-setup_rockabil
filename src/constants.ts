export const DESKTOP_BREAKPOINT = 800;
export const CART_STORAGE_KEY = 'parts-by-cart';
export const FREE_DELIVERY_FROM = 100000;
export const DELIVERY_COST = 30000;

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
