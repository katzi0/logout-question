import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Address } from '../core/models';

@Component({
  selector: 'app-address-form',
  imports: [FormsModule],
  template: `
    <section class="panel">
      <h2>Delivery address</h2>
      <form (ngSubmit)="save()">
        <label class="field">Street <input name="street" [(ngModel)]="street" required autocomplete="street-address" /></label>
        <label class="field">City <input name="city" [(ngModel)]="city" required autocomplete="address-level2" /></label>
        <label class="field">ZIP code <input name="zip" [(ngModel)]="zip" required autocomplete="postal-code" /></label>
        <button class="btn" type="submit">Save address</button>
      </form>
      @switch (status()) {
        @case ('saving') { <p class="status">Saving…</p> }
        @case ('saved') { <p class="status ok">Address saved.</p> }
        @case ('error') { <p class="status err">Couldn't save your address. Please check the fields and try again.</p> }
      }
    </section>
  `,
})
export class AddressForm implements OnInit {
  private readonly http = inject(HttpClient);

  protected street = '';
  protected city = '';
  protected zip = '';
  protected readonly status = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');

  ngOnInit(): void {
    this.http.get<{ address: Address | null }>('/api/address').subscribe(({ address }) => {
      if (address) ({ street: this.street, city: this.city, zip: this.zip } = address);
    });
  }

  protected save(): void {
    const address: Address = { street: this.street, city: this.city, zip: this.zip };
    this.status.set('saving');

    // FIX (ticket 3): pass the object. HttpClient serializes it and sends Content-Type: application/json.
    // A pre-stringified body went out as text/plain, so the API never parsed it and answered 400.
    this.http.put<{ address: Address }>('/api/address', address).subscribe({
      next: () => this.status.set('saved'),
      error: () => this.status.set('error'),
    });
  }
}
