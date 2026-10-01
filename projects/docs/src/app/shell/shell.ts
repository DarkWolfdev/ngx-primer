import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { componentDocs } from '../examples/component-docs';

/** Layout of every docs page except the bare example pages. */
@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="header">
      <a class="home" routerLink="/">ngx-primer</a>
    </header>
    <div class="layout">
      <nav class="nav" aria-label="Components">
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
  protected readonly components = componentDocs;
}
