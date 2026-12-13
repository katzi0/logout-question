import { useState } from 'react';
import { ToastProvider } from './layout/toast';
import { CartProvider } from './cart/cart';
import { Header } from './layout/Header';
import { CatalogPage } from './catalog/CatalogPage';
import { AddressForm } from './account/AddressForm';
import { Newsletter } from './layout/Newsletter';
import { DevPanel } from './dev/DevPanel';

export function App() {
  const [query, setQuery] = useState('');

  return (
    <ToastProvider>
      <CartProvider>
        <Header query={query} onQueryChange={setQuery} />
        <main className="page">
          <CatalogPage query={query} />
          <aside>
            <AddressForm />
          </aside>
        </main>
        <Newsletter />
        <DevPanel />
      </CartProvider>
    </ToastProvider>
  );
}
