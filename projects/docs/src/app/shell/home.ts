import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { componentDocs } from '../examples/component-docs';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <h1>ngx-primer</h1>
    <p>An Angular port of GitHub's design system Primer. Not affiliated with GitHub.</p>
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
  protected readonly components = componentDocs;
}
