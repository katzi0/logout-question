import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { Review } from '../core/models';

@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private readonly http = inject(HttpClient);

  // Reviews are planned to move to their own host, so this service builds full URLs.
  private readonly baseUrl = new URL('/api/', window.location.origin).href;

  getReviews(productId: string): Observable<Review[]> {
    return this.http.get<{ reviews: Review[] }>(`${this.baseUrl}products/${productId}/reviews`).pipe(
      map((response) => response.reviews),
      // Reviews are optional: never break the product card because of them.
      catchError(() => of([])),
    );
  }
}
