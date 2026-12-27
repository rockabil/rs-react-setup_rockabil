export const ROUTES = {
  CATALOG: '/',
  PART: '/part/:id',
  CART: '/cart',
  CONTACTS: '/contacts',
  NOT_FOUND: '*',
} as const;

export const NAV_ITEMS = [
  { path: ROUTES.CATALOG, label: 'Каталог' },
  { path: ROUTES.CART, label: 'Корзина' },
  { path: ROUTES.CONTACTS, label: 'Контакты' },
] as const;

export const buildPath = {
  part: (id: string) => `/part/${encodeURIComponent(id)}`,
} as const;

export type PartRouteParams = { id: string };
