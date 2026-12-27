import type { Product } from '../types/shop.ts';
import {
  selectProductById,
  selectProducts,
  selectProductsError,
  selectProductsStatus,
  useProductsStore,
} from './productsStore.ts';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Minimal Watch',
    price: 120,
    description: 'Clean everyday wristwatch.',
    category: 'accessories',
    image: 'https://example.com/watch.png',
  },
  {
    id: 2,
    title: 'Desk Lamp',
    price: 45,
    description: 'Warm LED desk lamp.',
    category: 'home',
    image: 'https://example.com/lamp.png',
  },
];

function createJsonResponse(payload: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: () => Promise.resolve(payload),
  } as Response;
}

function resetProducts() {
  useProductsStore.setState({ items: [], status: 'idle', error: null });
  vi.restoreAllMocks();
}

describe('useProductsStore fetching and caching', () => {
  beforeEach(resetProducts);

  it('fetches products and exposes them via selectors', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(createJsonResponse(mockProducts));

    await useProductsStore.getState().fetchProducts();

    const state = useProductsStore.getState();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(selectProductsStatus(state)).toBe('success');
    expect(selectProductsError(state)).toBeNull();
    expect(selectProducts(state)).toEqual(mockProducts);
    expect(selectProductById(2)(state)?.title).toBe('Desk Lamp');
  });

  it('skips refetch when already loaded unless force is true', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(createJsonResponse(mockProducts));

    await useProductsStore.getState().fetchProducts();
    await useProductsStore.getState().fetchProducts();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await useProductsStore.getState().fetchProducts(true);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});

describe('useProductsStore guards and errors', () => {
  beforeEach(resetProducts);

  it('ignores duplicate calls while a request is already loading', async () => {
    useProductsStore.setState({ status: 'loading' });
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    await useProductsStore.getState().fetchProducts();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('handles HTTP error responses and malformed payloads', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(createJsonResponse({}, false, 503));

    await useProductsStore.getState().fetchProducts();
    expect(selectProductsStatus(useProductsStore.getState())).toBe('error');
    expect(selectProductsError(useProductsStore.getState())).toContain('503');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createJsonResponse([{ id: 'bad-id' }], true, 200),
    );

    await useProductsStore.getState().fetchProducts(true);
    expect(selectProductsStatus(useProductsStore.getState())).toBe('error');
    expect(selectProductsError(useProductsStore.getState())).toContain('Unexpected');
  });
});
