import { createBrowserRouter, type RouteObject } from 'react-router';
import { Layout } from './components/Layout';
import { RouteError } from './components/RouteError';
import { AboutPage } from './pages/AboutPage';
import { catalogLoader, CatalogPage } from './pages/CatalogPage';
import { characterDetailLoader, CharacterDetailPage } from './pages/CharacterDetailPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <output className="status-message">Loading...</output>,
    children: [
      {
        element: <CatalogPage />,
        loader: catalogLoader,
        errorElement: <RouteError />,
        children: [
          {
            index: true,
            element: null,
          },
          {
            path: 'character/:id',
            element: <CharacterDetailPage />,
            loader: characterDetailLoader,
            errorElement: <RouteError isDetailPane />,
          },
        ],
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
