import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrButton } from 'ngx-primer/button';
import { componentPages } from '../examples/component-docs';
import { PAGE_STYLES } from './page-styles';

@Component({
  selector: 'app-home',
  imports: [PrButton, RouterLink],
  template: `
    <h1>ngx-primer</h1>
    <p class="lead">
      An Angular port of GitHub's design system Primer: Primer's Components on native elements, with
      Primer's styles, Themes, and accessibility. Not affiliated with GitHub.
    </p>
    <div class="actions">
      <a prButton variant="primary" size="large" routerLink="/getting-started">Get started</a>
      <a prButton size="large" routerLink="/theming">Theming</a>
    </div>
    <h2 id="components">Components</h2>
    <ul class="components">
      @for (docs of components; track docs.slug) {
        <li>
          <a [routerLink]="['/components', docs.slug]">{{ docs.title }}</a>
        </li>
      }
    </ul>
  `,
  styles: [
    PAGE_STYLES,
    `
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--base-size-12);
      }
      .components {
        display: grid;
        grid-template-columns: repeat(
          auto-fill,
          minmax(calc(var(--base-size-128) + var(--base-size-32)), 1fr)
        );
        gap: var(--base-size-12);
        padding: 0;
        list-style: none;
      }
      .components li {
        margin: 0;
      }
      .components a {
        display: block;
        padding: var(--base-size-16);
        font-weight: var(--base-text-weight-semibold);
        color: var(--fgColor-default);
        text-decoration: none;
        border: var(--borderWidth-thin) solid var(--borderColor-default);
        border-radius: var(--borderRadius-large);
      }
      .components a:hover {
        background-color: var(--bgColor-muted);
        border-color: var(--borderColor-emphasis);
      }
      .components a:focus-visible {
        outline: var(--focus-outline);
        outline-offset: var(--base-size-2);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly components = componentPages;
}
