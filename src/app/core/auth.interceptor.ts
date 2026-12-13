import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

/** Adds the access token to requests that go to our own API. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Never send our token to third-party URLs.
  // FIX (ticket 4): compare the resolved origin and path, not the raw string.
  // The reviews service uses a full URL (http://host/api/...), which failed startsWith('/api/'),
  // so it went out without a token and got 401.
  const url = new URL(req.url, window.location.origin);
  const isOurApi = url.origin === window.location.origin && url.pathname.startsWith('/api/');
  if (!isOurApi) {
    return next(req);
  }

  const token = inject(AuthService).accessToken;
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
