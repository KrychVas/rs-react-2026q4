import { useEffect } from 'react';
import { ProductList } from '../components/ProductList.tsx';
import {
  selectProducts,
  selectProductsError,
  selectProductsStatus,
  useProductsStore,
} from '../store/productsStore.ts';

export function CatalogPage() {
  const products = useProductsStore(selectProducts);
  const status = useProductsStore(selectProductsStatus);
  const error = useProductsStore(selectProductsError);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return (
    <section className="page-section">
      <h1 className="page-title">Mini-shop Catalog</h1>

      {(status === 'idle' || status === 'loading') && products.length === 0 ? (
        <output className="status-box">Loading products...</output>
      ) : null}

      {status === 'error' ? (
        <div className="status-box status-error" role="alert">
          <p>{error ?? 'Failed to load products.'}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              void fetchProducts(true);
            }}
          >
            Retry
          </button>
        </div>
      ) : null}

      {status === 'success' && products.length === 0 ? (
        <div className="status-box">No products available.</div>
      ) : null}

      {products.length > 0 ? <ProductList products={products} /> : null}
    </section>
  );
}
