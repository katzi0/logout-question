import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-newsletter',
  template: `
    <footer class="footer">
      <div class="footer-inner">
        <form class="newsletter" (submit)="subscribe(email.value)">
          <label for="nl-email">Get our best deals by email</label>
          <input id="nl-email" #email name="email" type="email" required placeholder="you@example.com" />
          <button class="btn" type="submit">Subscribe</button>
        </form>
        @if (subscribed()) {
          <p class="nl-done">You're subscribed. Check your inbox!</p>
        }
      </div>
    </footer>
  `,
})
export class Newsletter {
  private readonly http = inject(HttpClient);
  protected readonly subscribed = signal(false);

  protected subscribe(email: string): void {
    this.http.post('/api/newsletter', { email }).subscribe(() => this.subscribed.set(true));
  }
}
