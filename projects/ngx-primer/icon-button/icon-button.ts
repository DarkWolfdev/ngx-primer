import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  isDevMode,
  ViewEncapsulation,
} from '@angular/core';
import { PrButtonBase } from 'ngx-primer/internal';
import { PrOcticon, type PrOcticonData } from 'ngx-primer/octicons';
import { PrSpinner } from 'ngx-primer/spinner';

/**
 * Where an IconButton shows its notification dot: on the Button's edge, or on its Octicon.
 * Matches `notificationIndicator` on Primer React's `IconButton`.
 */
export type PrIconButtonNotificationIndicator = 'button' | 'icon';

/**
 * Turns a native `<button>` or `<a>` into a Primer IconButton: a Button that shows only an
 * Octicon.
 *
 * `icon` and `aria-label` are required, so an IconButton cannot be built without an accessible
 * name: a template that leaves out either one fails to compile (`NG8008`). Write `aria-label`
 * as a static attribute or bind it with `[aria-label]`; `[attr.aria-label]` does not count. The
 * Octicon is decorative (hidden from screen readers); `aria-label` names the action.
 *
 * IconButton shares Button's Variants, Sizes, states, and styles. Native semantics stay
 * untouched: inside a form, write `type="button"` on an IconButton that should not submit it.
 * While `loading`, a Spinner replaces the Octicon, the IconButton keeps focus and its
 * `aria-label`, gets `aria-disabled="true"`, ignores clicks, and screen readers hear the loading
 * announcement.
 *
 * Primer React shows the `aria-label` as a tooltip on hover and focus. ngx-primer adds that
 * tooltip in milestone 2, without a breaking change.
 *
 * @example
 * <button prIconButton type="button" [icon]="XIcon" aria-label="Dismiss banner"></button>
 * <a prIconButton href="/settings" [icon]="GearIcon" aria-label="Settings"></a>
 */
@Component({
  selector: 'button[prIconButton], a[prIconButton]',
  imports: [PrOcticon, PrSpinner],
  template: `
    @if (loading()) {
      <pr-spinner size="small" [srText]="null" />
      <span class="pr-VisuallyHidden" [id]="loadingDescriptionId">{{ loadingText() }}</span>
    } @else {
      <pr-octicon [icon]="icon()" />
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Button-IconButton',
    'data-component': 'IconButton',
    // As in Primer React: an IconButton has no Leading Visual, Trailing Visual, or Trailing Action.
    'data-no-visuals': 'true',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.data-notification-indicator]': 'notificationIndicator()',
  },
})
export class PrIconButton extends PrButtonBase {
  /** The Octicon to show, e.g. `SearchIcon` from `ngx-primer/octicons`. Decorative. Required. */
  readonly icon = input.required<PrOcticonData>();

  /**
   * The IconButton's accessible name: what the action does, e.g. `Dismiss banner`. Required,
   * and it must not be empty.
   */
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });

  /**
   * Shows a dot for new activity, on the Button's edge or on its Octicon. The dot is not
   * announced: say what it means in `aria-label` or an `aria-describedby` text.
   */
  readonly notificationIndicator = input<PrIconButtonNotificationIndicator>();

  /** The IconButton keeps its `aria-label` while loading (it has no label element). */
  protected readonly labelledWhileLoading = false;

  constructor() {
    super();
    if (isDevMode()) {
      effect(() => {
        if (!this.ariaLabel().trim()) {
          console.warn(
            'PrIconButton: `aria-label` is empty, so the IconButton has no accessible name.',
          );
        }
      });
    }
  }
}
