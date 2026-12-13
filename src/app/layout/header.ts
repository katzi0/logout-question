import { Component, OnInit, inject } from '@angular/core';
import { SearchService } from '../catalog/search.service';
import { CartService } from '../cart/cart.service';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-header',
  template: `
    <header class="header">
      <div class="header-inner">
        <a class="logo" href="/">market<span>ly</span></a>
        <label class="search">
          <span class="sr-only">Search products</span>
          <input
            type="search"
            placeholder="Search Marketly"
            [value]="search.query()"
            (input)="search.search($any($event.target).value)"
          />
        </label>
        <span class="user">Hi, {{ auth.userName }}</span>
        <div class="cart" aria-live="polite">
          <span class="cart-icon" aria-hidden="true">🛒</span>
          <span class="cart-count" data-testid="cart-count">{{ cart.count() }}</span>
          <span class="cart-label">Cart</span>
        </div>
      </div>
    </header>
  `,
})
export class Header implements OnInit {
  protected readonly search = inject(SearchService);
  protected readonly cart = inject(CartService);
  protected readonly auth = inject(AuthService);

  ngOnInit(): void {
    this.cart.load();
  }
}
