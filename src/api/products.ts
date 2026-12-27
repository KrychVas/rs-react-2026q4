import type { Product } from '../types/shop.ts';

export const FAKE_STORE_PRODUCTS_URL = 'https://fakestoreapi.com/products';

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'number' &&
    typeof candidate.title === 'string' &&
    typeof candidate.price === 'number' &&
    typeof candidate.description === 'string' &&
    typeof candidate.category === 'string' &&
    typeof candidate.image === 'string'
  );
}

export async function fetchProductsFromApi(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(FAKE_STORE_PRODUCTS_URL, { signal });

  if (!response.ok) {
    throw new Error(`Failed to load products (HTTP ${response.status})`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data) || !data.every((item) => isProduct(item))) {
    throw new Error('Unexpected products response format');
  }

  return data;
}
