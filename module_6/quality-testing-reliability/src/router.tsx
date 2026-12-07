import { createBrowserRouter } from 'react-router';
import App from './App';

export const router = createBrowserRouter([
  { path: '/', element: <App /> },
  {
    path: '/admin',
    lazy: async () => ({
      Component: (await import('./pages/AdminPage')).AdminPage,
    }),
  },
]);
