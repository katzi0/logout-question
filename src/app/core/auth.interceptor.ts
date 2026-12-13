import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

/** Adds the access token to requests that go to our own API. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Never send our token to third-party URLs.
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }

  const token = inject(AuthService).accessToken;
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
