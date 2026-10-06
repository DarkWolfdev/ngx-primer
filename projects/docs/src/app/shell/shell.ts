import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { componentPages } from '../examples/component-docs';
import { ThemeSwitcher } from './theme-switcher';

/** Layout of every docs page except the bare example pages. */
@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ThemeSwitcher],
  template: `
    <header class="header">
      <a class="home" routerLink="/">ngx-primer</a>
      <app-theme-switcher />
    </header>
    <div class="layout">
      <nav class="nav" aria-label="Docs">
        <h2 class="nav-heading">Guides</h2>
        <ul>
          <li>
            <a routerLink="/getting-started" routerLinkActive ariaCurrentWhenActive="page"
              >Getting started</a
            >
          </li>
          <li>
            <a routerLink="/theming" routerLinkActive ariaCurrentWhenActive="page">Theming</a>
          </li>
          <li>
            <a routerLink="/localization" routerLinkActive ariaCurrentWhenActive="page"
              >Localization</a
            >
          </li>
        </ul>
        <h2 class="nav-heading">Components</h2>
        <ul>
          @for (docs of components; track docs.slug) {
            <li>
              <a
                [routerLink]="['/components', docs.slug]"
                routerLinkActive
                ariaCurrentWhenActive="page"
                >{{ docs.title }}</a
              >
            </li>
          }
        </ul>
      </nav>
      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    .header {
      display: flex;
      flex-wrap: wrap;
      gap: var(--stack-gap-condensed) var(--stack-gap-spacious);
      align-items: center;
      justify-content: space-between;
      padding: var(--stack-padding-condensed) var(--stack-padding-normal);
      border-bottom: var(--borderWidth-thin) solid var(--borderColor-default);
    }
    .home {
      font: var(--text-title-shorthand-medium);
      color: var(--fgColor-default);
      text-decoration: none;
    }
    .layout {
      display: flex;
      flex-wrap: wrap;
    }
    .nav {
      padding: var(--stack-padding-normal);
    }
    .nav-heading {
      padding-inline: var(--base-size-8);
      margin: var(--base-size-16) 0 var(--base-size-4);
      font-size: var(--text-body-size-small);
      color: var(--fgColor-muted);
    }
    .nav-heading:first-child {
      margin-block-start: 0;
    }
    .nav ul {
      padding: 0;
      margin: 0;
      list-style: none;
    }
    .nav a {
      display: block;
      padding: var(--base-size-4) var(--base-size-8);
      color: var(--fgColor-default);
      text-decoration: none;
      border-radius: var(--borderRadius-medium);
    }
    .nav a[aria-current='page'] {
      font-weight: var(--base-text-weight-semibold);
      background-color: var(--bgColor-neutral-muted);
    }
    .content {
      flex: 1;
      min-width: 0;
      padding: var(--stack-padding-normal);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly components = componentPages;
}
