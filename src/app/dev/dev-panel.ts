import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface DevState {
  cart: { items: { title: string; qty: number }[]; count: number };
  address: { street: string; city: string; zip: string } | null;
  subscribers: string[];
}

/** Interviewer tools: what the server actually has. Not part of the exercise — leave this file alone. */
@Component({
  selector: 'app-dev-panel',
  template: `
    <aside class="dev">
      <button class="dev-toggle" type="button" (click)="toggle()">Interviewer tools {{ open() ? '▾' : '▴' }}</button>
      @if (open()) {
        <div class="dev-body">
          @if (state(); as s) {
            <h3>Server cart ({{ s.cart.count }})</h3>
            <p>{{ s.cart.items.length ? itemsText(s) : 'empty' }}</p>
            <h3>Saved address</h3>
            <p>{{ s.address ? s.address.street + ', ' + s.address.city + ' ' + s.address.zip : 'none' }}</p>
            <h3>Newsletter subscribers</h3>
            <p>{{ s.subscribers.length ? s.subscribers.join(', ') : 'none' }}</p>
          } @else {
            <p>Loading…</p>
          }
          <div class="dev-buttons">
            <button class="btn btn-ghost" type="button" (click)="refresh()">Refresh</button>
            <button class="btn btn-ghost" type="button" (click)="reset()">Reset demo data</button>
          </div>
        </div>
      }
    </aside>
  `,
})
export class DevPanel {
  private readonly http = inject(HttpClient);
  protected readonly open = signal(false);
  protected readonly state = signal<DevState | null>(null);

  protected toggle(): void {
    this.open.update((v) => !v);
    if (this.open()) this.refresh();
  }

  protected refresh(): void {
    this.http.get<DevState>('/api/dev/state').subscribe((s) => this.state.set(s));
  }

  protected reset(): void {
    this.http.post('/api/dev/reset', {}).subscribe(() => location.reload());
  }

  protected itemsText(s: DevState): string {
    return s.cart.items.map((i) => `${i.qty} × ${i.title}`).join(', ');
  }
}
