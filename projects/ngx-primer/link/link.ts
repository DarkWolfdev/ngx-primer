import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

/**
 * Applies Primer's link styles to a native `<a>`, or to a native `<button>` that should look
 * like a link.
 *
 * Native semantics, focus, and every native attribute (`href`, `target`, `rel`, `type`) stay
 * untouched. `muted` and `inline` are exposed as `data-muted` and `data-inline`, as in Primer
 * React. Set `inline` on every link inside running text: it is then underlined, so it can be
 * told apart from the text without relying on color.
 *
 * @slot default - The link text. It is also the link's accessible name.
 * @example
 * <p>Read the <a prLink inline href="/contributing">contributing guide</a> first.</p>
 */
@Component({
  selector: 'a[prLink], button[prLink]',
  template: `<ng-content />`,
  styleUrl: './link.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Link',
    'data-component': 'Link',
    '[attr.data-muted]': 'muted() || null',
    '[attr.data-inline]': 'inline() || null',
  },
})
export class PrLink {
  /** Uses the muted foreground color until hovered, for links of lesser importance. */
  readonly muted = input(false, { transform: booleanAttribute });

  /**
   * Marks a link inside running text. Inline links are underlined, so they are recognizable
   * without color (WCAG 1.4.1). An ancestor with `data-a11y-link-underlines="false"` turns the
   * underline off, as GitHub's "Link underlines" setting does.
   */
  readonly inline = input(false, { transform: booleanAttribute });
}
