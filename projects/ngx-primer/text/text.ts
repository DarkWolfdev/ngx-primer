import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/** The size step of Text. Matches `size` on Primer React's `Text`. */
export type PrTextSize = 'large' | 'medium' | 'small';

/** The font weight of Text. Matches `weight` on Primer React's `Text`. */
export type PrTextWeight = 'light' | 'normal' | 'medium' | 'semibold';

/** How Text handles white space. Matches `whiteSpace` on Primer React's `Text`. */
export type PrTextWhiteSpace = 'pre' | 'normal' | 'nowrap' | 'pre-wrap' | 'pre-line';

/**
 * Applies Primer's body text styles to the native element it is placed on, e.g.
 * `<span prText>` or `<p prText>`. The element keeps its semantics; pick it for meaning
 * (`<p>`, `<strong>`, `<em>`, `<small>`), not for looks.
 *
 * Without inputs nothing is set and the element inherits font size, line height, and weight
 * from its context. Size, weight, and white-space are exposed as `data-size`, `data-weight`,
 * and `data-white-space`, as in Primer React.
 *
 * @slot default - The text.
 * @example
 * <p prText size="small">Last updated 2 days ago</p>
 */
@Component({
  selector: '[prText]',
  template: `<ng-content />`,
  styleUrl: './text.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Text',
    'data-component': 'Text',
    '[attr.data-size]': 'size()',
    '[attr.data-weight]': 'weight()',
    '[attr.data-white-space]': 'whiteSpace()',
  },
})
export class PrText {
  /** The size step: font size and line height of Primer's body text. Inherited when not set. */
  readonly size = input<PrTextSize>();

  /** The font weight. Inherited when not set. */
  readonly weight = input<PrTextWeight>();

  /** The CSS `white-space` value. Inherited when not set. */
  readonly whiteSpace = input<PrTextWhiteSpace>();
}
