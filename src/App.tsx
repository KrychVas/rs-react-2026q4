import { RouterProvider } from 'react-router';
import './index.css';
import { router } from './router';

export function App() {
  return <RouterProvider router={router} />;
}
