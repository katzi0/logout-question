import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Product } from '../core/models';

/** Search-as-you-type. Holds the current query and its results. */
@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly http = inject(HttpClient);

  readonly query = signal('');
  readonly results = signal<Product[]>([]);
  readonly loading = signal(false);

  search(query: string): void {
    this.query.set(query);
    this.loading.set(true);

    this.http
      .get<{ query: string; products: Product[] }>('/api/products', { params: { q: query } })
      .subscribe((response) => {
        this.results.set(response.products);
        this.loading.set(false);
      });
  }
}
