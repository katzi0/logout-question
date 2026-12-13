import { Component, OnInit, inject } from '@angular/core';
import { Product } from '../core/models';
import { SearchService } from './search.service';
import { CartService } from '../cart/cart.service';
import { ToastService } from '../layout/toast';
import { ProductCard } from './product-card';

@Component({
  selector: 'app-catalog-page',
  imports: [ProductCard],
  template: `
    <section>
      <div class="results-head">
        <h1>{{ search.query() ? 'Results for “' + search.query() + '”' : 'All products' }}</h1>
        <p>{{ search.loading() ? 'Searching…' : search.results().length + ' items' }}</p>
      </div>
      <div class="grid">
        @for (product of search.results(); track product.id) {
          <app-product-card [product]="product" (addToCart)="addToCart(product)" />
        } @empty {
          @if (!search.loading()) {
            <p class="no-results">No products match your search.</p>
          }
        }
      </div>
    </section>
  `,
})
export class CatalogPage implements OnInit {
  protected readonly search = inject(SearchService);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  ngOnInit(): void {
    this.search.search('');
  }

  protected addToCart(product: Product): void {
    // FIX (ticket 2): HttpClient observables are cold. Every subscribe sends the request again,
    // so two subscribes meant two POSTs. Subscribe once and do both things there.
    this.cart.add(product.id).subscribe((cart) => {
      this.cart.count.set(cart.count);
      this.toast.show(`Added “${product.title}” to your cart`);
    });
  }
}
