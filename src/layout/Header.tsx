import { auth } from '../api/auth';
import { useCartCount } from '../cart/cart';

interface Props {
  query: string;
  onQueryChange: (query: string) => void;
}

export function Header({ query, onQueryChange }: Props) {
  const count = useCartCount();

  return (
    <header className="header">
      <div className="header-inner">
        <a className="logo" href="/">
          market<span>ly</span>
        </a>
        <label className="search">
          <span className="sr-only">Search products</span>
          <input type="search" placeholder="Search Marketly" value={query} onChange={(e) => onQueryChange(e.target.value)} />
        </label>
        <span className="user">Hi, {auth.userName}</span>
        <div className="cart" aria-live="polite">
          <span className="cart-icon" aria-hidden="true">
            🛒
          </span>
          <span className="cart-count" data-testid="cart-count">
            {count}
          </span>
          <span className="cart-label">Cart</span>
        </div>
      </div>
    </header>
  );
}
