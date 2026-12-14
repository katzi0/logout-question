import { apiJson } from '../api/client';
import type { Review } from '../api/models';

const REVIEWS_BASE_URL = new URL('/api/', window.location.origin).href;

export async function getReviews(productId: string): Promise<Review[]> {
  try {
    const response = await apiJson<{ reviews: Review[] }>(`${REVIEWS_BASE_URL}products/${productId}/reviews`);
    return response.reviews;
  } catch {
    return [];
  }
}
