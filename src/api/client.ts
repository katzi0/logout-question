import { auth } from './auth';

/** fetch() that adds the access token to requests that go to our own API. */
export function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);

  // Never send our token to third-party URLs.
  if (url.startsWith('/api/')) {
    headers.set('Authorization', `Bearer ${auth.accessToken}`);
  }

  return fetch(url, { ...init, headers });
}

/** apiFetch + JSON, throwing on a non-2xx status. */
export async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await apiFetch(url, init);
  if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${url} failed with ${response.status}`);
  return response.json() as Promise<T>;
}
