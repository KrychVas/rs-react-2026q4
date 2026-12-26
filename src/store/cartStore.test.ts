import {
  CART_STORAGE_KEY,
  selectCartItems,
  selectCartTotalCount,
  selectCartTotalPrice,
  useCartStore,
} from './cartStore.ts';
import type { CartProductInput } from './cartStore.ts';

const sampleShirt: CartProductInput = {
  id: 1,
  title: 'Cotton T-Shirt',
  price: 25,
  image: 'https://example.com/shirt.png',
};

const sampleBag: CartProductInput = {
  id: 2,
  title: 'Canvas Backpack',
  price: 49.5,
  image: 'https://example.com/bag.png',
};

function resetCart() {
  window.localStorage.clear();
  useCartStore.setState({ items: [] });
}

describe('useCartStore actions and selectors', () => {
  beforeEach(resetCart);

  it('adds new items and increments quantity on duplicates', () => {
    useCartStore.getState().addItem(sampleShirt);
    useCartStore.getState().addItem(sampleShirt);
    useCartStore.getState().addItem(sampleBag);

    const state = useCartStore.getState();
    expect(selectCartItems(state)).toHaveLength(2);
    expect(selectCartItems(state)[0]?.quantity).toBe(2);
    expect(selectCartTotalCount(state)).toBe(3);
    expect(selectCartTotalPrice(state)).toBeCloseTo(99.5);
  });

  it('updates quantity and removes item when quantity <= 0', () => {
    useCartStore.getState().addItem(sampleShirt);
    useCartStore.getState().updateQuantity(sampleShirt.id, 4);
    expect(selectCartTotalCount(useCartStore.getState())).toBe(4);

    useCartStore.getState().updateQuantity(sampleShirt.id, 0);
    expect(selectCartItems(useCartStore.getState())).toHaveLength(0);

    useCartStore.getState().addItem(sampleBag);
    useCartStore.getState().updateQuantity(sampleBag.id, -2);
    expect(selectCartItems(useCartStore.getState())).toHaveLength(0);
  });
});

describe('useCartStore removal and persistence', () => {
  beforeEach(resetCart);

  it('removes a single item and clears the cart', () => {
    useCartStore.getState().addItem(sampleShirt);
    useCartStore.getState().addItem(sampleBag);

    useCartStore.getState().removeItem(sampleShirt.id);
    expect(selectCartItems(useCartStore.getState())).toHaveLength(1);
    expect(selectCartItems(useCartStore.getState())[0]?.id).toBe(sampleBag.id);

    useCartStore.getState().clearCart();
    expect(selectCartItems(useCartStore.getState())).toHaveLength(0);
  });

  it('persists only items to localStorage under CART_STORAGE_KEY', () => {
    useCartStore.getState().addItem(sampleShirt);

    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw ?? '{}') as { state?: { items?: unknown[]; addItem?: unknown } };
    expect(parsed.state?.items).toHaveLength(1);
    expect(parsed.state?.addItem).toBeUndefined();
  });
});
