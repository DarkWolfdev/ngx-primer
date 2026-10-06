import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { injectPrimerI18n } from 'ngx-primer/i18n';
import { loadStyles, PrVisuallyHiddenStyles } from 'ngx-primer/internal';

/** The size step of a Spinner. Matches `size` on Primer React's `Spinner`. */
export type PrSpinnerSize = 'small' | 'medium' | 'large';

/**
 * How long a Spinner waits before it appears: `false` shows it right away, `true` and `'long'`
 * wait 1000 ms, `'short'` 300 ms, a number that many milliseconds. Matches `delay` on Primer
 * React's `Spinner`.
 */
export type PrSpinnerDelay = boolean | 'short' | 'long' | number;

const SIZES: Record<PrSpinnerSize, string> = {
  small: '16px',
  medium: '32px',
  large: '64px',
};

/** One full turn of the animation (`--base-duration-1000`). */
const ANIMATION_DURATION_MS = 1000;

let nextId = 0;

/**
 * Shows that content is loading.
 *
 * The rotating graphic is hidden from assistive technology. Screen readers read a visually
 * hidden text instead: `Loading` by default, translatable app-wide with `providePrimerI18n`
 * (`spinner.srText`) and per instance with `srText`.
 *
 * @example
 * <pr-spinner size="small" srText="Loading comments" />
 */
@Component({
  selector: 'pr-spinner',
  template: `
    @if (visible()) {
      <svg
        [attr.height]="pixels()"
        [attr.width]="pixels()"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        [attr.aria-labelledby]="text() ? labelId : null"
        class="pr-Spinner-SpinnerAnimation"
        [style.animation-delay.ms]="syncDelay()"
      >
        <circle
          cx="8"
          cy="8"
          r="7"
          stroke="currentColor"
          stroke-opacity="0.25"
          stroke-width="2"
          vector-effect="non-scaling-stroke"
        />
        <path
          d="M15 8a7.002 7.002 0 00-7-7"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      @if (text(); as text) {
        <span class="pr-VisuallyHidden" [id]="labelId">{{ text }}</span>
      }
    }
  `,
  styleUrl: './spinner.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Spinner',
    'data-component': 'Spinner',
    '[attr.data-size]': 'size()',
  },
})
export class PrSpinner {
  /** The size step of the Spinner: 16, 32, or 64 pixels wide and high. */
  readonly size = input<PrSpinnerSize>('medium');

  /**
   * The text screen readers read for this Spinner. Leave it unset to use the app's text
   * (`spinner.srText` of `providePrimerI18n`, `Loading` by default). Set it to `null` when the
   * page already shows the loading state as text, e.g. in a live region.
   */
  readonly srText = input<string | null | undefined>(undefined);

  /**
   * How long to wait before the Spinner appears, so quick loads show no Spinner at all.
   * During server rendering a delayed Spinner renders nothing; it appears in the browser.
   */
  readonly delay = input<PrSpinnerDelay>(false);

  protected readonly labelId = `pr-spinner-${nextId++}-label`;

  private readonly i18n = injectPrimerI18n();

  /** The screen reader text in effect: the input, else the app's text. `null`: none. */
  protected readonly text = computed(() => {
    const own = this.srText();
    return own === undefined ? this.i18n().spinner.srText : own;
  });

  protected readonly pixels = computed(() => SIZES[this.size()]);

  private readonly waited = signal(false);

  protected readonly visible = computed(() => delayInMs(this.delay()) === 0 || this.waited());

  /** Negative `animation-delay` that puts every Spinner on the page at the same angle. */
  protected readonly syncDelay = signal<number | null>(null);

  constructor() {
    loadStyles(PrVisuallyHiddenStyles);
    // Browser only: render hooks never run on the server, so `matchMedia`, `performance`, and the
    // delay timer stay out of server rendering (a delayed Spinner renders nothing there).
    afterNextRender(() => this.syncDelay.set(computeSyncDelay()));
    afterRenderEffect((onCleanup) => {
      const delay = delayInMs(this.delay());
      if (delay === 0 || this.waited()) {
        return;
      }
      const timeout = setTimeout(() => {
        this.syncDelay.set(computeSyncDelay());
        this.waited.set(true);
      }, delay);
      onCleanup(() => clearTimeout(timeout));
    });
  }
}

function delayInMs(delay: PrSpinnerDelay): number {
  if (typeof delay === 'number') {
    return delay;
  }
  if (delay === 'short') {
    return 300;
  }
  return delay ? 1000 : 0;
}

/**
 * As in Primer React: all Spinners share one clock (`performance.now()`), so a negative
 * `animation-delay` keeps them in phase no matter when they appear. Only without a
 * reduced-motion preference; `null` leaves the delay alone.
 */
function computeSyncDelay(): number | null {
  if (
    typeof matchMedia !== 'function' ||
    !matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    return null;
  }
  return -(performance.now() % ANIMATION_DURATION_MS);
}
