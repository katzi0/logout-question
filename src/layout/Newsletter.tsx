import { useState, type FormEvent } from 'react';
import { apiJson } from '../api/client';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event: FormEvent) {
    // FIX (ticket 5): stop the browser's default form submit, which reloaded the page (GET /?email=…)
    // and cancelled our request.
    event.preventDefault();
    apiJson('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }).then(() => setSubscribed(true));
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <form className="newsletter" onSubmit={subscribe}>
          <label htmlFor="nl-email">Get our best deals by email</label>
          <input
            id="nl-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="btn" type="submit">
            Subscribe
          </button>
        </form>
        {subscribed && <p className="nl-done">You're subscribed. Check your inbox!</p>}
      </div>
    </footer>
  );
}
