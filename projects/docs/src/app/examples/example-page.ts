import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DocsExample } from './docs-model';
import { ExampleFrame } from './example-frame';

/**
 * The page of a single example, without any docs chrome: `examples/<component>/<example>/`.
 * Seam 2 opens it with `?theme=<Theme>`.
 */
@Component({
  selector: 'app-example-page',
  imports: [ExampleFrame],
  template: `<main>
    @if (found(); as found) {
      <app-example-frame [slug]="component()" [example]="found" />
    } @else {
      <p>Unknown example.</p>
    }
  </main>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamplePage {
  /** Route param: Component slug. */
  readonly component = input.required<string>();
  /** Resolved by the route (`app.routes.ts`): the example, `undefined` if unknown. */
  readonly found = input<DocsExample | undefined>();
}
