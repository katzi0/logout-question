import { useState } from 'react';

interface DevState {
  cart: { items: { title: string; qty: number }[]; count: number };
  address: { street: string; city: string; zip: string } | null;
  subscribers: string[];
}

/** Interviewer tools: what the server actually has. Not part of the exercise — leave this file alone. */
export function DevPanel() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<DevState | null>(null);

  const refresh = () =>
    fetch('/api/dev/state')
      .then((r) => r.json())
      .then(setState);

  const reset = () => fetch('/api/dev/reset', { method: 'POST' }).then(() => location.reload());

  function toggle() {
    setOpen(!open);
    if (!open) refresh();
  }

  return (
    <aside className="dev">
      <button className="dev-toggle" type="button" onClick={toggle}>
        Interviewer tools {open ? '▾' : '▴'}
      </button>
      {open && (
        <div className="dev-body">
          {state ? (
            <>
              <h3>Server cart ({state.cart.count})</h3>
              <p>{state.cart.items.length ? state.cart.items.map((i) => `${i.qty} × ${i.title}`).join(', ') : 'empty'}</p>
              <h3>Saved address</h3>
              <p>{state.address ? `${state.address.street}, ${state.address.city} ${state.address.zip}` : 'none'}</p>
              <h3>Newsletter subscribers</h3>
              <p>{state.subscribers.length ? state.subscribers.join(', ') : 'none'}</p>
            </>
          ) : (
            <p>Loading…</p>
          )}
          <div className="dev-buttons">
            <button className="btn btn-ghost" type="button" onClick={refresh}>
              Refresh
            </button>
            <button className="btn btn-ghost" type="button" onClick={reset}>
              Reset demo data
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
