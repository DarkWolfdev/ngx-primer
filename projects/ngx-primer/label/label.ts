import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/** The color of a Label. Matches `variant` on Primer React's `Label`. */
export type PrLabelVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'success'
  | 'attention'
  | 'severe'
  | 'danger'
  | 'done'
  | 'sponsors';

/** The size step of a Label. Matches `size` on Primer React's `Label`. */
export type PrLabelSize = 'small' | 'large';

/**
 * A small, rounded text marker for a status, a category, or a topic.
 *
 * The Label is purely visual: it adds no role, so its text is read as part of the
 * surrounding content. Variant and Size are exposed as `data-variant` and `data-size`,
 * as in Primer React.
 *
 * @slot default - The Label's text. It has to carry the meaning on its own; the Variant only changes the color.
 * @example
 * <pr-label variant="success">Pass</pr-label>
 */
@Component({
  selector: 'pr-label',
  template: `<ng-content />`,
  styleUrl: './label.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Label',
    'data-component': 'Label',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
  },
})
export class PrLabel {
  /** The color of the Label. */
  readonly variant = input<PrLabelVariant>('default');

  /** How large the Label is rendered. */
  readonly size = input<PrLabelSize>('small');
}
