import { useEffect, useState } from 'react';
import type { Product } from '../api/models';
import { searchProducts } from './search-api';
import { ProductCard } from './ProductCard';

export function CatalogPage({ query }: { query: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    searchProducts(query).then((results) => {
      setProducts(results);
      setLoading(false);
    });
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
