import { createHashRouter } from 'react-router';

import { MainLayout } from './components/main-layout/MainLayout';
import { CatalogPage, PartPage, CartPage, ContactsPage, NotFoundPage } from './pages/index';
import { ROUTES } from './routes';

export const router = createHashRouter([
  {
    element: <MainLayout />,
    children: [
      { path: ROUTES.CATALOG, element: <CatalogPage /> },
      { path: ROUTES.PART, element: <PartPage /> },
      { path: ROUTES.CART, element: <CartPage /> },
      { path: ROUTES.CONTACTS, element: <ContactsPage /> },
    ],
  },
  { path: ROUTES.NOT_FOUND, element: <NotFoundPage /> },
]);
