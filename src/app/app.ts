import { Component } from '@angular/core';
import { Header } from './layout/header';
import { CatalogPage } from './catalog/catalog.page';
import { AddressForm } from './account/address-form';
import { Newsletter } from './layout/newsletter';
import { Toast } from './layout/toast';
import { DevPanel } from './dev/dev-panel';

@Component({
  selector: 'app-root',
  imports: [Header, CatalogPage, AddressForm, Newsletter, Toast, DevPanel],
  template: `
    <app-header />
    <main class="page">
      <app-catalog-page />
      <aside>
        <app-address-form />
      </aside>
    </main>
    <app-newsletter />
    <app-toast />
    <app-dev-panel />
  `,
})
export class App {}
