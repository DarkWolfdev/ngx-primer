import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DocsExample } from './docs-model';

/**
 * Renders one example inside a padded frame. The frame is what Seam 2 checks with axe and
 * screenshots, so focus rings and shadows that extend beyond the Component stay in view.
 */
@Component({
  selector: 'app-example-frame',
  imports: [NgComponentOutlet],
  template: `<div class="frame" [attr.data-example]="slug() + '/' + example().id">
    <ng-container [ngComponentOutlet]="example().component" />
  </div>`,
  styles: `
    .frame {
      padding: var(--stack-padding-normal);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExampleFrame {
  /** Slug of the Component the example belongs to. */
  readonly slug = input.required<string>();
  readonly example = input.required<DocsExample>();
}
