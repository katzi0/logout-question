import { useEffect, useState, type FormEvent } from 'react';
import { apiFetch, apiJson } from '../api/client';
import type { Address } from '../api/models';

type Status = 'idle' | 'saving' | 'saved' | 'error';

export function AddressForm() {
  const [address, setAddress] = useState<Address>({ street: '', city: '', zip: '' });
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    apiJson<{ address: Address | null }>('/api/address').then((r) => r.address && setAddress(r.address));
  }, []);

  const field = (name: keyof Address) => ({
    name,
    value: address[name],
    required: true,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setAddress({ ...address, [name]: e.target.value }),
  });

  async function save(event: FormEvent) {
    event.preventDefault();
    setStatus('saving');
    try {
      // FIX (ticket 3): say the body is JSON. Without the header, fetch sends a string body as
      // text/plain, the API doesn't parse it, and answers 400.
      const response = await apiFetch('/api/address', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(address),
      });
      if (!response.ok) throw new Error(`Save failed with ${response.status}`);
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section className="panel">
      <h2>Delivery address</h2>
      <form onSubmit={save}>
        <label className="field">
          Street <input {...field('street')} autoComplete="street-address" />
        </label>
        <label className="field">
          City <input {...field('city')} autoComplete="address-level2" />
        </label>
        <label className="field">
          ZIP code <input {...field('zip')} autoComplete="postal-code" />
        </label>
        <button className="btn" type="submit">
          Save address
        </button>
      </form>
      {status === 'saving' && <p className="status">Saving…</p>}
      {status === 'saved' && <p className="status ok">Address saved.</p>}
      {status === 'error' && <p className="status err">Couldn't save your address. Please check the fields and try again.</p>}
    </section>
  );
}
