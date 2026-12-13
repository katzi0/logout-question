import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, map, of, switchMap, tap } from 'rxjs';
import { Product } from '../core/models';

/** Search-as-you-type. Holds the current query and its results. */
@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly http = inject(HttpClient);
  private readonly queries = new Subject<string>();

  readonly query = signal('');
  readonly results = signal<Product[]>([]);
  readonly loading = signal(false);

  constructor() {
    // FIX (ticket 1): switchMap cancels the previous request when a new query comes in,
    // so a slow, older response can never overwrite a newer one.
    // (A debounceTime would cut the number of requests, but on its own it doesn't fix the race.)
    this.queries
      .pipe(
        tap((query) => {
          this.query.set(query);
          this.loading.set(true);
        }),
        switchMap((query) =>
          this.http.get<{ query: string; products: Product[] }>('/api/products', { params: { q: query } }).pipe(
            map((response) => response.products),
            catchError(() => of([] as Product[])), // keep the stream alive after an error
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((products) => {
        this.results.set(products);
        this.loading.set(false);
      });
  }

  search(query: string): void {
    this.queries.next(query);
  }
}
