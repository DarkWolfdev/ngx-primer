import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrLink } from 'ngx-primer/link';
import { PAGE_STYLES } from './page-styles';

@Component({
  selector: 'app-not-found',
  imports: [PrLink, RouterLink],
  template: `
    <h1>Page not found</h1>
    <p><a prLink routerLink="/">Back to the start page</a></p>
  `,
  styles: PAGE_STYLES,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
