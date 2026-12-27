import { create } from 'zustand';
import { fetchProductsFromApi } from '../api/products.ts';
import type { Product, ProductsStatus } from '../types/shop.ts';

export interface ProductsState {
  items: Product[];
  status: ProductsStatus;
  error: string | null;
  fetchProducts: (force?: boolean) => Promise<void>;
}

export const useProductsStore = create<ProductsState>((set, get) => ({
  items: [],
  status: 'idle',
  error: null,

  fetchProducts: async (force = false) => {
    const { status, items } = get();

    if (status === 'loading') {
      return;
    }

    if (!force && status === 'success' && items.length > 0) {
      return;
    }

    set({ status: 'loading', error: null });

    try {
      const products = await fetchProductsFromApi();
      set({ items: products, status: 'success', error: null });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load products';
      set({ status: 'error', error: message });
    }
  },
}));

export const selectProducts = (state: ProductsState): Product[] => state.items;

export const selectProductsStatus = (state: ProductsState): ProductsStatus => state.status;

export const selectProductsError = (state: ProductsState): string | null => state.error;

export const selectProductById =
  (id: number) =>
  (state: ProductsState): Product | undefined =>
    state.items.find((product) => product.id === id);
