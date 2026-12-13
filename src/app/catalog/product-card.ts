import { Component, inject, input, output, signal } from '@angular/core';
import { Product, Review } from '../core/models';
import { ReviewsService } from './reviews.service';

@Component({
  selector: 'app-product-card',
  template: `
    @let p = product();
    <article class="card">
      <div class="thumb" [style.background]="p.tint" aria-hidden="true">{{ p.emoji }}</div>
      <div class="card-body">
        <h3 class="card-title">{{ p.title }}</h3>
        <p class="card-brand">{{ p.brand }}</p>
        <span class="card-rating"><b>★ {{ p.rating }}</b> ({{ p.reviewCount.toLocaleString() }} ratings)</span>
        <p class="card-price">\${{ p.price }}</p>
        <div class="card-actions">
          <button class="btn" type="button" (click)="addToCart.emit()">Add to cart</button>
          <button class="btn btn-ghost" type="button" [attr.aria-expanded]="open()" (click)="toggleReviews()">Reviews</button>
        </div>

        @if (open()) {
          <section class="reviews" aria-label="Reviews">
            @if (reviews(); as list) {
              @if (list.length) {
                <ul>
                  @for (r of list; track $index) {
                    <li>
                      <span class="who">{{ r.author }}</span><span class="stars">{{ '★'.repeat(r.stars) }}</span>
                      <p>{{ r.text }}</p>
                    </li>
                  }
                </ul>
              } @else {
                <p class="empty">No reviews yet. Be the first to write one!</p>
              }
            } @else {
              <p class="empty">Loading reviews…</p>
            }
          </section>
        }
      </div>
    </article>
  `,
})
export class ProductCard {
  private readonly reviewsService = inject(ReviewsService);

  readonly product = input.required<Product>();
  readonly addToCart = output<void>();

  protected readonly open = signal(false);
  protected readonly reviews = signal<Review[] | null>(null);

  protected toggleReviews(): void {
    this.open.update((v) => !v);
    if (this.open() && this.reviews() === null) {
      this.reviewsService.getReviews(this.product().id).subscribe((list) => this.reviews.set(list));
    }
  }
}
