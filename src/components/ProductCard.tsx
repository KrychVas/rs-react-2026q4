import { Link } from 'react-router';
import { useCartStore } from '../store/cartStore.ts';
import type { Product } from '../types/shop.ts';

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-card-media">
        <img
          src={product.image}
          alt={product.title}
          className="product-card-image"
          loading="lazy"
        />
      </Link>

      <div className="product-card-body">
        <span className="product-category">{product.category}</span>
        <h2 className="product-card-title">
          <Link to={`/product/${product.id}`}>{product.title}</Link>
        </h2>
        <div className="product-card-footer">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <button type="button" className="btn btn-primary" onClick={() => addItem(product)}>
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}
