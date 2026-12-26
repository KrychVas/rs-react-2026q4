import { Link } from 'react-router';
import { CartItemRow } from '../components/CartItemRow.tsx';
import {
  selectCartItems,
  selectCartTotalCount,
  selectCartTotalPrice,
  useCartStore,
} from '../store/cartStore.ts';

export function CartPage() {
  const items = useCartStore(selectCartItems);
  const totalCount = useCartStore(selectCartTotalCount);
  const totalPrice = useCartStore(selectCartTotalPrice);
  const clearCart = useCartStore((state) => state.clearCart);

  if (items.length === 0) {
    return (
      <section className="page-section">
        <h1 className="page-title">Shopping Cart</h1>
        <div className="status-box">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">
            Browse catalog
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="cart-header">
        <h1 className="page-title">Shopping Cart</h1>
        <button type="button" className="btn btn-secondary" onClick={clearCart}>
          Clear cart
        </button>
      </div>

      <ul className="cart-list">
        {items.map((item) => (
          <CartItemRow key={item.id} item={item} />
        ))}
      </ul>

      <div className="cart-footer">
        <div className="cart-totals">
          <span>
            Total items: <strong>{totalCount}</strong>
          </span>
          <span className="cart-total-price">Total: ${totalPrice.toFixed(2)}</span>
        </div>
        <Link to="/" className="btn btn-secondary">
          Continue shopping
        </Link>
      </div>
    </section>
  );
}
