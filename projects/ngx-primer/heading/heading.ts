import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/** The visual size of a Heading. Matches `variant` on Primer React's `Heading`. */
export type PrHeadingVariant = 'large' | 'medium' | 'small';

/**
 * Applies Primer's title styles to a native heading, `<h1>` to `<h6>`.
 *
 * The heading level comes from the element and only from it: choose the level that fits the
 * document outline, then choose the look with `variant`. A Variant never changes the level.
 * Without a Variant the Heading uses Primer's large title size with semibold weight.
 * The Variant is exposed as `data-variant`, as in Primer React.
 *
 * @slot default - The heading text. It is also the heading's accessible name.
 * @example
 * <h3 prHeading variant="small">Danger zone</h3>
 */
@Component({
  selector:
    'h1[prHeading], h2[prHeading], h3[prHeading], h4[prHeading], h5[prHeading], h6[prHeading]',
  template: `<ng-content />`,
  styleUrl: './heading.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Heading',
    'data-component': 'Heading',
    '[attr.data-variant]': 'variant()',
  },
})
export class PrHeading {
  /** The visual size of the Heading. It changes only the look, never the heading level. */
  readonly variant = input<PrHeadingVariant>();
}
