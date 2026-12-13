import { useState } from 'react';
import type { Product, Review } from '../api/models';
import { requestAddToCart } from '../cart/cart';
import { getReviews } from './reviews-api';

export function ProductCard({ product: p }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const [reviews, setReviews] = useState<Review[] | null>(null);

  function toggleReviews() {
    const next = !open;
    setOpen(next);
    if (next && reviews === null) {
      getReviews(p.id).then(setReviews);
    }
  }

  return (
    <article className="card">
      <div className="thumb" style={{ background: p.tint }} aria-hidden="true">
        {p.emoji}
      </div>
      <div className="card-body">
        <h3 className="card-title">{p.title}</h3>
        <p className="card-brand">{p.brand}</p>
        <span className="card-rating">
          <b>★ {p.rating}</b> ({p.reviewCount.toLocaleString()} ratings)
        </span>
        <p className="card-price">${p.price}</p>
        <div className="card-actions">
          <button className="btn" type="button" onClick={() => requestAddToCart({ productId: p.id, title: p.title })}>
            Add to cart
          </button>
          <button className="btn btn-ghost" type="button" aria-expanded={open} onClick={toggleReviews}>
            Reviews
          </button>
        </div>

        {open && (
          <section className="reviews" aria-label="Reviews">
            {reviews === null ? (
              <p className="empty">Loading reviews…</p>
            ) : reviews.length ? (
              <ul>
                {reviews.map((r, i) => (
                  <li key={i}>
                    <span className="who">{r.author}</span>
                    <span className="stars">{'★'.repeat(r.stars)}</span>
                    <p>{r.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty">No reviews yet. Be the first to write one!</p>
            )}
          </section>
        )}
      </div>
    </article>
  );
}
