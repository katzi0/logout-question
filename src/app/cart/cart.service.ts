import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cart } from '../core/models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);

  /** Number of items in the cart, shown in the header. */
  readonly count = signal(0);

  load(): void {
    this.http.get<Cart>('/api/cart').subscribe((cart) => this.count.set(cart.count));
  }

  /** Adds one of the product. Returns the updated cart. */
  add(productId: string): Observable<Cart> {
    return this.http.post<Cart>('/api/cart/items', { productId });
  }
}
