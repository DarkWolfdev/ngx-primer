import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/** The semantic flavor of a Button. Matches `variant` on Primer React's `Button`. */
export type PrButtonVariant = 'default' | 'primary' | 'danger' | 'invisible' | 'link';

/** The size step of a Button. Matches `size` on Primer React's `Button`. */
export type PrButtonSize = 'small' | 'medium' | 'large';

/**
 * Turns a native `<button>` into a Primer Button.
 *
 * Native semantics, focus, form submission, and all native attributes (`type`,
 * `disabled`, `aria-*`) stay untouched. Variant and Size are exposed as
 * `data-variant` and `data-size`, as in Primer React.
 *
 * @slot default - The Button's label. It is also the Button's accessible name.
 * @example
 * <button prButton variant="primary" size="small">Save</button>
 */
@Component({
  selector: 'button[prButton]',
  template: `
    <span class="pr-Button-ButtonContent" data-component="buttonContent" data-align="center">
      <span class="pr-Button-Label" data-component="text"><ng-content /></span>
    </span>
  `,
  styleUrl: './button.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Button',
    'data-component': 'Button',
    // No Leading Visual, Trailing Visual, or Trailing Action yet (see Primer React's ButtonBase).
    'data-no-visuals': 'true',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
  },
})
export class PrButton {
  /** The semantic flavor of the Button. */
  readonly variant = input<PrButtonVariant>('default');

  /** The size step of the Button. */
  readonly size = input<PrButtonSize>('medium');
}
