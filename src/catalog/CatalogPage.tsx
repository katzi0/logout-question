import { useEffect, useState } from 'react';
import type { Product } from '../api/models';
import { searchProducts } from './search-api';
import { ProductCard } from './ProductCard';

export function CatalogPage({ query }: { query: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // FIX (ticket 1): when the query changes, cancel the previous request in the effect's cleanup,
    // so a slow, older response can never overwrite a newer one.
    // (Debouncing would cut the number of requests, but on its own it doesn't fix the race.)
    const controller = new AbortController();
    setLoading(true);
    searchProducts(query, controller.signal)
      .then((results) => {
        setProducts(results);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return; // we cancelled it: not an error
        setProducts([]);
        setLoading(false);
      });
    return () => controller.abort();
  }, [query]);

  return (
    <section>
      <div className="results-head">
        <h1>{query ? `Results for “${query}”` : 'All products'}</h1>
        <p>{loading ? 'Searching…' : `${products.length} items`}</p>
      </div>
      <div className="grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
        {!loading && products.length === 0 && <p className="no-results">No products match your search.</p>}
      </div>
    </section>
  );
}
