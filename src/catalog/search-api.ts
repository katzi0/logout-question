import { apiJson } from '../api/client';
import type { Product } from '../api/models';

export async function searchProducts(query: string): Promise<Product[]> {
  const response = await apiJson<{ query: string; products: Product[] }>(`/api/products?q=${encodeURIComponent(query)}`);
  return response.products;
}
