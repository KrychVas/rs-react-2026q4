import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { useCartStore } from '../store/cartStore.ts';
import {
  selectProductById,
  selectProductsError,
  selectProductsStatus,
  useProductsStore,
} from '../store/productsStore.ts';
import type { Product } from '../types/shop.ts';

function ProductNotFound({ message }: { message: string }) {
  return (
    <section className="page-section">
      <div className="status-box">
        <h1>Product not found</h1>
        <p>{message}</p>
        <Link to="/" className="btn btn-secondary">
          Back to catalog
        </Link>
      </div>
    </section>
  );
}

function ProductLoadError({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  return (
    <section className="page-section">
      <div className="status-box status-error" role="alert">
        <p>{error ?? 'Failed to load product.'}</p>
        <div className="status-actions">
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Retry
          </button>
          <Link to="/" className="btn btn-secondary">
            Back to catalog
          </Link>
        </div>
      </div>
    </section>
  );
}

function ProductDetailsContent({
  product,
  onAddToCart,
}: {
  product: Product;
  onAddToCart: () => void;
}) {
  return (
    <section className="page-section">
      <Link to="/" className="back-link">
        &larr; Back to catalog
      </Link>

      <article className="product-details">
        <div className="product-details-media">
          <img src={product.image} alt={product.title} className="product-details-image" />
        </div>

        <div className="product-details-info">
          <span className="product-category">{product.category}</span>
          <h1 className="page-title">{product.title}</h1>
          <p className="product-details-price">${product.price.toFixed(2)}</p>
          <p className="product-details-description">{product.description}</p>
          <button type="button" className="btn btn-primary" onClick={onAddToCart}>
            Add to cart
          </button>
        </div>
      </article>
    </section>
  );
}

export function ProductDetailsPage() {
  const { id } = useParams();
  const productId = Number(id);
  const isValidId = Number.isInteger(productId) && productId > 0;

  const product = useProductsStore(selectProductById(productId));
  const status = useProductsStore(selectProductsStatus);
  const error = useProductsStore(selectProductsError);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    if (isValidId && !product) {
      void fetchProducts();
    }
  }, [isValidId, product, fetchProducts]);

  if (!isValidId) {
    return <ProductNotFound message="The requested product ID is invalid." />;
  }

  if ((status === 'idle' || status === 'loading') && !product) {
    return (
      <section className="page-section">
        <output className="status-box">Loading product...</output>
      </section>
    );
  }

  if (status === 'error' && !product) {
    return <ProductLoadError error={error} onRetry={() => void fetchProducts(true)} />;
  }

  if (!product) {
    return <ProductNotFound message={`We could not find a product with ID ${productId}.`} />;
  }

  return <ProductDetailsContent product={product} onAddToCart={() => addItem(product)} />;
}
