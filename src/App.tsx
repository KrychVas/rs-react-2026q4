import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';

export function AppRoutes() {
  return (
    <ThemeProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<h1>Mini-shop Catalog</h1>} />
          <Route path="product/:id" element={<h1>Product Details</h1>} />
          <Route path="cart" element={<h1>Shopping Cart</h1>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
