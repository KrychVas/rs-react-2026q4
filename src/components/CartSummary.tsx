import { Link } from 'react-router';
import { selectCartTotalCount, selectCartTotalPrice, useCartStore } from '../store/cartStore.ts';

export function CartSummary() {
  const totalCount = useCartStore(selectCartTotalCount);
  const totalPrice = useCartStore(selectCartTotalPrice);

  return (
    <aside className="cart-summary" aria-label="Cart summary">
      <div className="cart-summary-stats">
        <span>
          Cart: <strong>{totalCount}</strong> {totalCount === 1 ? 'item' : 'items'}
        </span>
        <span className="cart-summary-total">${totalPrice.toFixed(2)}</span>
      </div>
      <Link to="/cart" className="btn btn-primary">
        View cart
      </Link>
    </aside>
  );
}
