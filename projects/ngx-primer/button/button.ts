import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  isDevMode,
  ViewEncapsulation,
} from '@angular/core';
import { PrCounterLabel } from 'ngx-primer/counter-label';
import { PrButtonBase } from 'ngx-primer/internal';
import { PrOcticon, type PrOcticonData } from 'ngx-primer/octicons';
import { PrSpinner } from 'ngx-primer/spinner';

/**
 * How the label and visuals are aligned inside a Button that is wider than its content (e.g. a
 * `block` Button). Matches `alignContent` on Primer React's `Button`.
 */
export type PrButtonAlignContent = 'start' | 'center';

/**
 * Where a Button shows its notification dot: on the Button's edge, or on its Leading Visual.
 * Matches `notificationIndicator` on Primer React's `Button`.
 */
export type PrButtonNotificationIndicator = 'button' | 'leadingVisual';

/**
 * Turns a native `<button>` or `<a>` into a Primer Button.
 *
 * Native semantics, focus, form submission, links, and all native attributes (`type`,
 * `disabled`, `href`, `aria-*`) stay untouched. On `<a href>` it looks the same and stays a
 * link (Primer React's `LinkButton`). Variant, Size, and states are exposed as data attributes
 * (`data-variant`, `data-size`, `data-loading`, …), as in Primer React.
 *
 * Visuals are Octicons, decorative (hidden from screen readers): the label names the action.
 * While `loading`, a Spinner replaces the Leading Visual (else the Trailing Visual or Counter,
 * else the Trailing Action, else it covers the label), the Button stays focusable with
 * `aria-disabled="true"`, ignores clicks, and screen readers hear the loading announcement.
 * Write `id`, `aria-describedby`, `aria-labelledby`, and `aria-disabled` as static attributes
 * if you use `loading`: the Button extends them while loading.
 *
 * @slot default - The Button's label. It is also the Button's accessible name.
 * @example
 * <button prButton variant="primary" [leadingVisual]="CheckIcon" [loading]="saving()">Save</button>
 * <a prButton href="/new" [count]="3">Issues</a>
 */
@Component({
  selector: 'button[prButton], a[prButton]',
  imports: [PrCounterLabel, PrOcticon, PrSpinner],
  template: `
    <span
      class="pr-Button-ButtonContent"
      data-component="buttonContent"
      [attr.data-align]="alignContent()"
    >
      @if (spinnerAlone()) {
        <span class="pr-Button-Visual pr-Button-LoadingSpinner" data-component="loadingSpinner">
          <pr-spinner size="small" [srText]="null" />
        </span>
      }
      @if (leadingVisual(); as icon) {
        <span
          class="pr-Button-Visual pr-Button-LeadingVisual"
          [class.pr-Button-LoadingSpinner]="loading()"
          [class.pr-Button-VisualWrap]="!loading()"
          data-component="leadingVisual"
        >
          @if (loading()) {
            <pr-spinner size="small" [srText]="null" />
          } @else {
            <pr-octicon [icon]="icon" />
          }
        </span>
      }
      <span class="pr-Button-Label" data-component="text" [attr.id]="loading() ? labelId : null"
        ><ng-content
      /></span>
      @if (count() !== undefined && !trailingVisual()) {
        <span
          [class.pr-Button-LoadingSpinner]="spinnerTrailing()"
          [class.pr-Button-VisualWrap]="!spinnerTrailing()"
          data-component="trailingVisual"
        >
          @if (spinnerTrailing()) {
            <pr-spinner size="small" [srText]="null" />
          } @else {
            <pr-counter-label class="pr-Button-CounterLabel" data-component="ButtonCounter">{{
              count()
            }}</pr-counter-label>
          }
        </span>
      } @else if (trailingVisual(); as icon) {
        <span
          class="pr-Button-Visual"
          [class.pr-Button-LoadingSpinner]="spinnerTrailing()"
          [class.pr-Button-VisualWrap]="!spinnerTrailing()"
          data-component="trailingVisual"
        >
          @if (spinnerTrailing()) {
            <pr-spinner size="small" [srText]="null" />
          } @else {
            <pr-octicon [icon]="icon" />
          }
        </span>
      }
    </span>
    @if (trailingAction(); as icon) {
      <span
        class="pr-Button-Visual"
        [class.pr-Button-LoadingSpinner]="spinnerAction()"
        [class.pr-Button-VisualWrap]="!spinnerAction()"
        data-component="trailingAction"
      >
        @if (spinnerAction()) {
          <pr-spinner size="small" [srText]="null" />
        } @else {
          <pr-octicon [icon]="icon" />
        }
      </span>
    }
    @if (loading()) {
      <span class="pr-VisuallyHidden" [id]="loadingDescriptionId">{{ loadingText() }}</span>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-component]': 'component',
    '[attr.data-no-visuals]': "noVisuals() ? 'true' : null",
    '[attr.data-has-count]': "count() !== undefined ? 'true' : null",
    '[attr.data-notification-indicator]': 'notificationIndicator()',
  },
})
export class PrButton extends PrButtonBase {
  /** How the label and visuals are aligned when the Button is wider than its content. */
  readonly alignContent = input<PrButtonAlignContent>('center');

  /** An Octicon before the label, e.g. `SearchIcon` from `ngx-primer/octicons`. Decorative. */
  readonly leadingVisual = input<PrOcticonData>();

  /**
   * An Octicon after the label, e.g. `ArrowRightIcon` from `ngx-primer/octicons`. Decorative.
   * Takes the place of the Counter.
   */
  readonly trailingVisual = input<PrOcticonData>();

  /**
   * An Octicon at the very end of the Button, e.g. `TriangleDownIcon` for a Button that opens
   * a menu. Decorative: say what it does with `aria-haspopup` and `aria-expanded`.
   */
  readonly trailingAction = input<PrOcticonData>();

  /**
   * A count after the label, shown as a CounterLabel, e.g. the number of open issues. Screen
   * readers read it in parentheses after the label ("Issues (12)"). Ignored when
   * `trailingVisual` is set.
   */
  readonly count = input<number | string>();

  /**
   * Shows a dot for new activity, on the Button's edge or on its Leading Visual
   * (`leadingVisual` needs one). The dot is not announced: say what it means in the label or
   * an `aria-describedby` text.
   */
  readonly notificationIndicator = input<PrButtonNotificationIndicator>();

  protected readonly labelledWhileLoading = true;

  /** `LinkButton` on `<a>`, as Primer React's `LinkButton`. */
  protected readonly component =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName.toLowerCase() === 'a'
      ? 'LinkButton'
      : 'Button';

  /** No Leading Visual, Trailing Visual, or Trailing Action (a Counter does not count). */
  protected readonly noVisuals = computed(
    () => !this.leadingVisual() && !this.trailingVisual() && !this.trailingAction(),
  );

  /** While loading without anything to replace, the Spinner covers the label. */
  protected readonly spinnerAlone = computed(
    () => this.loading() && this.noVisuals() && this.count() === undefined,
  );

  /** The Spinner replaces the Trailing Visual or Counter unless there is a Leading Visual. */
  protected readonly spinnerTrailing = computed(() => this.loading() && !this.leadingVisual());

  /**
   * The Spinner replaces the Trailing Action unless there is a Leading or Trailing Visual. As in
   * Primer React, a Counter does not count here, so it shows a Spinner as well.
   */
  protected readonly spinnerAction = computed(
    () => this.loading() && !this.leadingVisual() && !this.trailingVisual(),
  );

  constructor() {
    super();
    if (isDevMode()) {
      effect(() => {
        if (this.notificationIndicator() === 'leadingVisual' && !this.leadingVisual()) {
          console.warn(
            'PrButton: `notificationIndicator="leadingVisual"` requires a `leadingVisual`.',
          );
        }
      });
    }
  }
}
