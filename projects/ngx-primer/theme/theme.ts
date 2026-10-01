import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  type EnvironmentProviders,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideEnvironmentInitializer,
  signal,
} from '@angular/core';

/** The light Themes of `@primer/primitives`, as used in `data-light-theme`. */
export const PR_LIGHT_THEMES = [
  'light',
  'light_high_contrast',
  'light_colorblind',
  'light_colorblind_high_contrast',
  'light_tritanopia',
  'light_tritanopia_high_contrast',
] as const;

/** The dark Themes of `@primer/primitives`, as used in `data-dark-theme`. */
export const PR_DARK_THEMES = [
  'dark',
  'dark_high_contrast',
  'dark_dimmed',
  'dark_dimmed_high_contrast',
  'dark_colorblind',
  'dark_colorblind_high_contrast',
  'dark_tritanopia',
  'dark_tritanopia_high_contrast',
] as const;

/**
 * The name of a Theme from `@primer/primitives`. Any Theme works as the light or the dark Theme;
 * its colors only apply when its stylesheet (`ngx-primer/styles/themes/<name>.css`) is loaded.
 */
export type PrThemeName = (typeof PR_LIGHT_THEMES)[number] | (typeof PR_DARK_THEMES)[number];

/** Light, dark, or `auto` (follow the system setting `prefers-color-scheme`). */
export type PrColorMode = 'auto' | 'light' | 'dark';

/** The Color Mode in effect once `auto` is resolved. */
export type PrResolvedColorMode = 'light' | 'dark';

/** Start values for {@link PrThemeService}. Left-out values keep their defaults. */
export interface PrThemeOptions {
  /** Default: `auto`. */
  readonly colorMode?: PrColorMode;
  /** The Theme used in Color Mode `light`, and in `auto` when the system is light. Default: `light`. */
  readonly lightTheme?: PrThemeName;
  /** The Theme used in Color Mode `dark`, and in `auto` when the system is dark. Default: `dark`. */
  readonly darkTheme?: PrThemeName;
}

const DEFAULT_OPTIONS: Required<PrThemeOptions> = {
  colorMode: 'auto',
  lightTheme: 'light',
  darkTheme: 'dark',
};

const PR_THEME_OPTIONS = new InjectionToken<PrThemeOptions>('PR_THEME_OPTIONS', {
  providedIn: 'root',
  factory: () => DEFAULT_OPTIONS,
});

const PREFERS_DARK = '(prefers-color-scheme: dark)';

/**
 * Sets the start values of the Theme service and applies them when the app starts, on the
 * server as well as in the browser, so the server HTML already carries the Theme attributes.
 * Add it to the application config.
 *
 * @example
 * bootstrapApplication(App, {
 *   providers: [providePrimerTheme({ colorMode: 'auto', lightTheme: 'light', darkTheme: 'dark_dimmed' })],
 * });
 */
export function providePrimerTheme(options: PrThemeOptions = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: PR_THEME_OPTIONS, useValue: { ...DEFAULT_OPTIONS, ...options } },
    provideEnvironmentInitializer(() => inject(PrThemeService)),
  ]);
}

/**
 * The Color Mode and the light and dark Theme of the app, as signals.
 *
 * Writes `data-color-mode`, `data-light-theme`, and `data-dark-theme` to the root element on
 * creation (also during server rendering) and on every change. The Theme stylesheets resolve
 * the colors from these attributes, `auto` included.
 *
 * The service stores nothing. To remember a user's choice, the app saves the signals' values
 * and sets them again on the next visit.
 */
@Injectable({ providedIn: 'root' })
export class PrThemeService {
  private readonly options = { ...DEFAULT_OPTIONS, ...inject(PR_THEME_OPTIONS) };
  private readonly root = inject(DOCUMENT).documentElement;

  /** The Color Mode: `light`, `dark`, or `auto` (follow the system setting). */
  readonly colorMode = signal<PrColorMode>(this.options.colorMode);

  /** The Theme used in Color Mode `light`, and in `auto` when the system is light. */
  readonly lightTheme = signal<PrThemeName>(this.options.lightTheme);

  /** The Theme used in Color Mode `dark`, and in `auto` when the system is dark. */
  readonly darkTheme = signal<PrThemeName>(this.options.darkTheme);

  /** Whether the system prefers dark colors. `false` on the server and until the first render. */
  private readonly prefersDark = signal(false);

  /**
   * The Color Mode in effect: `colorMode`, with `auto` resolved through `prefers-color-scheme`.
   * In the browser it follows changes of the system setting live. On the server, and in the
   * browser until the app has rendered once (so hydration sees the server's markup), `auto`
   * resolves to `light`.
   */
  readonly resolvedColorMode = computed<PrResolvedColorMode>(() => {
    const colorMode = this.colorMode();
    if (colorMode !== 'auto') {
      return colorMode;
    }
    return this.prefersDark() ? 'dark' : 'light';
  });

  constructor() {
    // Written right away, so the attributes are in place before anything renders.
    this.applyAttributes();
    effect(() => this.applyAttributes());

    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const destroyRef = inject(DestroyRef);
      afterNextRender(() => this.watchColorScheme(destroyRef));
    }
  }

  private applyAttributes(): void {
    this.root.setAttribute('data-color-mode', this.colorMode());
    this.root.setAttribute('data-light-theme', this.lightTheme());
    this.root.setAttribute('data-dark-theme', this.darkTheme());
  }

  private watchColorScheme(destroyRef: DestroyRef): void {
    const view = this.root.ownerDocument.defaultView;
    if (destroyRef.destroyed || typeof view?.matchMedia !== 'function') {
      return;
    }
    const query = view.matchMedia(PREFERS_DARK);
    const onChange = (event: MediaQueryListEvent) => this.prefersDark.set(event.matches);
    this.prefersDark.set(query.matches);
    query.addEventListener('change', onChange);
    destroyRef.onDestroy(() => query.removeEventListener('change', onChange));
  }
}
