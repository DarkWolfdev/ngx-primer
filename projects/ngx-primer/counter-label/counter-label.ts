import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { loadStyles, PrVisuallyHiddenStyles } from 'ngx-primer/internal';

/** The color scheme of a CounterLabel. Matches `variant` on Primer React's `CounterLabel`. */
export type PrCounterLabelVariant = 'primary' | 'secondary';

/**
 * A compact, rounded count, e.g. the number of open issues next to a tab or in a Button.
 *
 * Screen readers read the count in parentheses after the adjacent text ("Issues (12)"),
 * as in Primer React. The `<pr-counter-label>` element itself is the styled box: it carries
 * the class `pr-CounterLabel`, `data-component="CounterLabel"`, and `data-variant`. A
 * Component that embeds a CounterLabel can add its own class and replace `data-component`
 * with a static attribute (Button: `data-component="ButtonCounter"`). Without content, the
 * CounterLabel is hidden.
 *
 * @slot default - The count, e.g. `12` or `5k`. Always place it next to text that says what is counted.
 * @example
 * Issues <pr-counter-label>12</pr-counter-label>
 */
@Component({
  selector: 'pr-counter-label',
  // Primer React renders the count twice: hidden from screen readers, and visually hidden as
  // "&nbsp;(count)". Content can be projected only once, so the count stays readable and only
  // the parentheses are visually hidden around it.
  template: `
    <span class="pr-VisuallyHidden">&nbsp;(</span>
    <span class="pr-CounterLabel-Count"><ng-content /></span>
    <span class="pr-VisuallyHidden">)</span>
  `,
  styleUrl: './counter-label.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-CounterLabel',
    'data-component': 'CounterLabel',
    '[attr.data-variant]': 'variant()',
  },
})
export class PrCounterLabel {
  /** The color scheme of the CounterLabel. */
  readonly variant = input<PrCounterLabelVariant>('secondary');

  constructor() {
    loadStyles(PrVisuallyHiddenStyles);
  }
}
