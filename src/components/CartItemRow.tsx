import { Link } from 'react-router';
import { useCartStore } from '../store/cartStore.ts';
import type { CartItem } from '../types/shop.ts';

export interface CartItemRowProps {
  item: CartItem;
}

interface QuantityControlsProps {
  title: string;
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
}

function QuantityControls({ title, quantity, onDecrement, onIncrement }: QuantityControlsProps) {
  return (
    <div className="cart-qty">
      <button
        type="button"
        className="btn btn-secondary cart-qty-btn"
        aria-label={`Decrease quantity of ${title}`}
        onClick={onDecrement}
      >
        -
      </button>
      <span className="cart-qty-value" aria-label={`Quantity of ${title}`}>
        {quantity}
      </span>
      <button
        type="button"
        className="btn btn-secondary cart-qty-btn"
        aria-label={`Increase quantity of ${title}`}
        onClick={onIncrement}
      >
        +
      </button>
    </div>
  );
}

export function CartItemRow({ item }: CartItemRowProps) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const subtotal = item.price * item.quantity;

  return (
    <li className="cart-row">
      <Link to={`/product/${item.id}`} className="cart-row-media">
        <img src={item.image} alt={item.title} className="cart-row-image" />
      </Link>

      <div className="cart-row-info">
        <Link to={`/product/${item.id}`} className="cart-row-title">
          {item.title}
        </Link>
        <span className="cart-row-unit-price">${item.price.toFixed(2)} each</span>
      </div>

      <QuantityControls
        title={item.title}
        quantity={item.quantity}
        onDecrement={() => updateQuantity(item.id, item.quantity - 1)}
        onIncrement={() => updateQuantity(item.id, item.quantity + 1)}
      />

      <div className="cart-row-subtotal">${subtotal.toFixed(2)}</div>

      <button
        type="button"
        className="btn btn-danger"
        aria-label={`Remove ${item.title} from cart`}
        onClick={() => removeItem(item.id)}
      >
        Remove
      </button>
    </li>
  );
}
