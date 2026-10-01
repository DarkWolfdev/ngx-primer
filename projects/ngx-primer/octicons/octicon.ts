import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';

/** One `<path>` of an Octicon. Attribute names as in `@primer/octicons`' data. */
export interface PrOcticonPath {
  readonly d: string;
  readonly fillRule?: 'evenodd' | 'nonzero';
  readonly clipRule?: 'evenodd' | 'nonzero';
  readonly fill?: string;
}

/** An Octicon drawn at one of its natural heights. */
export interface PrOcticonShape {
  /** Natural width at this height (wider than the height for logos). */
  readonly width: number;
  readonly paths: readonly PrOcticonPath[];
}

/**
 * An Octicon: its name and its drawings at every natural height (12, 16, 24, …), keyed by
 * height. `ngx-primer/octicons` exports one constant of this type per Octicon, named as in
 * `@primer/octicons-react` (`check` → `CheckIcon`, `x-circle-fill` → `XCircleFillIcon`).
 */
export interface PrOcticonData {
  /** Octicon name, e.g. `x-circle-fill`. */
  readonly name: string;
  readonly heights: Readonly<Record<number, PrOcticonShape>>;
}

/** Rendered height in pixels, or a Size: `small` (16), `medium` (32), `large` (64). */
export type PrOcticonSize = number | 'small' | 'medium' | 'large';

/** CSS `vertical-align` of the Octicon. Matches `verticalAlign` on Primer React's `Octicon`. */
export type PrOcticonVerticalAlign = 'middle' | 'text-bottom' | 'text-top' | 'top' | 'unset';

const SIZES: Record<Exclude<PrOcticonSize, number>, number> = { small: 16, medium: 32, large: 64 };

/**
 * Renders an Octicon as an inline `<svg>`, the way `@primer/octicons-react` does.
 *
 * Pass one of the generated constants from `ngx-primer/octicons` (`CheckIcon`, `AlertIcon`, …;
 * the overview on this page lists them all). Only the constants an app imports end up in its
 * bundle. The Octicon is drawn with `fill="currentColor"`, so it takes the text color.
 *
 * Without `aria-label` the Octicon is decorative and hidden from assistive technology
 * (`aria-hidden="true"`). With `aria-label` it is an image (`role="img"`) with that name.
 *
 * The `<pr-octicon>` element itself generates no box (`display: contents`): layout and styles
 * apply to the `<svg>` inside, which carries `class="octicon octicon-<name>"`.
 *
 * Primer React deprecated its `Octicon` wrapper in favor of one React component per icon from
 * `@primer/octicons-react`. In Angular, an input that takes an icon constant is the idiomatic
 * equivalent; Leading Visual and Trailing Visual inputs of other Components take the same
 * constants.
 *
 * @example
 * <pr-octicon [icon]="CheckIcon" />
 * <pr-octicon [icon]="AlertIcon" size="medium" aria-label="Warning" />
 */
@Component({
  selector: 'pr-octicon',
  template: `
    @let drawing = shape();
    <svg
      data-component="Octicon"
      [attr.class]="'octicon octicon-' + icon().name"
      [attr.aria-hidden]="label() ? null : 'true'"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label()"
      focusable="false"
      [attr.viewBox]="drawing.viewBox"
      [attr.width]="drawing.width"
      [attr.height]="drawing.height"
      fill="currentColor"
      display="inline-block"
      overflow="visible"
      [style.vertical-align]="verticalAlign()"
    >
      @for (path of drawing.paths; track $index) {
        <svg:path
          [attr.d]="path.d"
          [attr.fill-rule]="path.fillRule ?? null"
          [attr.clip-rule]="path.clipRule ?? null"
          [attr.fill]="path.fill ?? null"
        />
      }
    </svg>
  `,
  styleUrl: './octicon.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-Octicon',
    // The label belongs to the <svg>; a static `aria-label` attribute would also stay on the host.
    '[attr.aria-label]': 'null',
  },
})
export class PrOcticon {
  /** The Octicon to render: a constant from `ngx-primer/octicons`, e.g. `CheckIcon`. */
  readonly icon = input.required<PrOcticonData>();

  /**
   * Rendered height in pixels, or a Size: `small` (16), `medium` (32), `large` (64). The
   * Octicon is drawn from the largest natural height that is not larger than this (or the
   * smallest one if none fits), scaled to this height.
   */
  readonly size = input<PrOcticonSize>(16);

  /**
   * Accessible name. Without it the Octicon is decorative and hidden from assistive
   * technology; with it, the Octicon is an image with this name.
   */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** CSS `vertical-align` of the `<svg>`. */
  readonly verticalAlign = input<PrOcticonVerticalAlign>('text-bottom');

  protected readonly label = computed(() => this.ariaLabel() || null);

  protected readonly shape = computed(() => {
    const { heights } = this.icon();
    const size = this.size();
    const height = typeof size === 'number' ? size : SIZES[size];
    const natural = naturalHeight(heights, height);
    const { width, paths } = heights[natural];
    return {
      height,
      width: (height * width) / natural,
      viewBox: `0 0 ${width} ${natural}`,
      paths,
    };
  });
}

/**
 * The largest natural height not larger than `height`, else the smallest one: the same choice
 * as `@primer/octicons-react` (`closestNaturalHeight`).
 */
function naturalHeight(heights: PrOcticonData['heights'], height: number): number {
  const naturals = Object.keys(heights)
    .map(Number)
    .sort((a, b) => a - b);
  return naturals.reduce((best, natural) => (natural <= height ? natural : best), naturals[0]);
}
