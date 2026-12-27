import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App, AppRoutes } from './App.tsx';
import { useCartStore } from './store/cartStore.ts';
import { useProductsStore } from './store/productsStore.ts';
import type { Product } from './types/shop.ts';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Ceramic Mug',
    price: 15,
    description: 'Handcrafted stoneware mug.',
    category: 'kitchen',
    image: 'https://example.com/mug.png',
  },
  {
    id: 2,
    title: 'Wool Beanie',
    price: 30,
    description: 'Warm winter beanie.',
    category: 'apparel',
    image: 'https://example.com/beanie.png',
  },
];

function createResponse(payload: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: () => Promise.resolve(payload),
  } as Response;
}

function resetApp() {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
  useCartStore.setState({ items: [] });
  useProductsStore.setState({ items: [], status: 'idle', error: null });
  vi.restoreAllMocks();
}

describe('Mini-shop catalog flows', () => {
  beforeEach(resetApp);

  it('renders catalog, adds items to cart, and updates sticky summary', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(createResponse(mockProducts));
    const user = userEvent.setup();

    render(<App />);

    expect(await screen.findByText('Ceramic Mug')).toBeInTheDocument();
    const addButtons = screen.getAllByRole('button', { name: 'Add to cart' });
    await user.click(addButtons[0]!);

    expect(screen.getByRole('link', { name: 'Cart (1)' })).toBeInTheDocument();
    expect(screen.getByLabelText('Cart summary')).toHaveTextContent('$15.00');
  });

  it('shows error state with working retry in catalog', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(createResponse({}, false, 500))
      .mockResolvedValueOnce(createResponse(mockProducts));
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('500');
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Wool Beanie')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});

describe('Mini-shop product details and cart flows', () => {
  beforeEach(resetApp);

  it('loads product details on direct route and handles invalid IDs', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(createResponse(mockProducts));
    const user = userEvent.setup();

    const { unmount } = render(
      <MemoryRouter initialEntries={['/product/2']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Wool Beanie' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(screen.getByLabelText('Cart summary')).toHaveTextContent('$30.00');
    unmount();

    render(
      <MemoryRouter initialEntries={['/product/abc']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Product not found' })).toBeInTheDocument();
  });

  it('manages quantities, removal, and clearing on /cart and toggles theme', async () => {
    useCartStore.getState().addItem(mockProducts[0]!);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/cart']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Ceramic Mug' }));
    expect(screen.getByLabelText('Quantity of Ceramic Mug')).toHaveTextContent('2');
    expect(screen.getByText('Total: $30.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Ceramic Mug' }));
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Ceramic Mug' }));
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /switch to dark theme/iu }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
