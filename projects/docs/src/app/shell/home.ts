import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrLink } from 'ngx-primer/link';
import { componentPages } from '../examples/component-docs';

@Component({
  selector: 'app-home',
  imports: [PrLink, RouterLink],
  template: `
    <h1>ngx-primer</h1>
    <p>An Angular port of GitHub's design system Primer. Not affiliated with GitHub.</p>
    <p>
      <a prLink inline routerLink="/getting-started">Get started</a> with installation and a first
      form.
    </p>
    <h2>Components</h2>
    <ul>
      @for (docs of components; track docs.slug) {
        <li>
          <a [routerLink]="['/components', docs.slug]">{{ docs.title }}</a>
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly components = componentPages;
}
