import { Injectable } from '@angular/core';

/** The signed-in user. In the real app the token comes from the login flow. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly userName = 'Alice';
  readonly accessToken = 'mk_demo_alice_7f3a9c';
}
