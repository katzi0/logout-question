import { apiJson } from '../api/client';
import type { Product } from '../api/models';

export async function searchProducts(query: string, signal?: AbortSignal): Promise<Product[]> {
  const response = await apiJson<{ query: string; products: Product[] }>(`/api/products?q=${encodeURIComponent(query)}`, { signal });
  return response.products;
}
