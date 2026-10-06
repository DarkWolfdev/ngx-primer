import { DOCUMENT, inject, Injectable } from '@angular/core';
import {
  PR_DARK_THEMES,
  PR_LIGHT_THEMES,
  PrThemeService,
  type PrColorMode,
  type PrThemeName,
} from 'ngx-primer/theme';

/** Every Theme the docs offer. */
export const DOCS_THEMES: readonly PrThemeName[] = [...PR_LIGHT_THEMES, ...PR_DARK_THEMES];

/** Themes in the initial stylesheet (`ngx-primer/styles/all.css`); all others load on demand. */
const BUNDLED_THEMES: readonly PrThemeName[] = ['light', 'dark'];

/** Where the docs keep the reader's choice. The library itself stores nothing. */
const STORAGE_KEY = 'ngx-primer-docs:theme';

interface ThemeChoice {
  colorMode: PrColorMode;
  lightTheme: PrThemeName;
  darkTheme: PrThemeName;
}

export function isThemeName(value: unknown): value is PrThemeName {
  return (DOCS_THEMES as readonly unknown[]).includes(value);
}

function isColorMode(value: unknown): value is PrColorMode {
  return value === 'auto' || value === 'light' || value === 'dark';
}

/** Human-readable Theme name: `dark_dimmed_high_contrast` -> `Dark dimmed high contrast`. */
export function themeLabel(name: PrThemeName): string {
  const words = name.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * The docs app's side of theming, on top of `PrThemeService` from `ngx-primer/theme`:
 *
 * - Loads the stylesheet of a Theme before switching to it. Only `light` and `dark` are in the
 *   initial stylesheet; every other Theme is its own non-injected style bundle
 *   (`theme-<file name>.css`, see `styles` in angular.json), added as a `<link>` on demand.
 * - Saves the reader's choice in `localStorage` and restores it on the next visit.
 * - `?theme=<Theme>` previews one Theme without saving it. Seam 2 opens examples this way.
 *
 * Browser only: nothing here runs during prerendering.
 */
@Injectable({ providedIn: 'root' })
export class DocsTheme {
  private readonly theme = inject(PrThemeService);
  private readonly document = inject(DOCUMENT);
  private readonly stylesheets = new Map<PrThemeName, Promise<void>>();
  /** Latest request per slot, so a slow stylesheet never overrides a later choice. */
  private readonly requests = { light: 0, dark: 0 };

  /**
   * Applies `?theme=` or else the saved choice. Resolves once the Themes' stylesheets are
   * loaded and the choice is applied.
   */
  async restore(): Promise<void> {
    const preview = new URLSearchParams(this.document.location.search).get('theme');
    if (preview !== null) {
      await this.preview(preview);
      return;
    }
    const saved = this.read();
    if (saved) {
      await Promise.all([this.load(saved.lightTheme), this.load(saved.darkTheme)]);
      this.theme.lightTheme.set(saved.lightTheme);
      this.theme.darkTheme.set(saved.darkTheme);
      this.theme.colorMode.set(saved.colorMode);
    }
  }

  setColorMode(colorMode: PrColorMode): void {
    this.theme.colorMode.set(colorMode);
    this.save();
  }

  async setLightTheme(name: PrThemeName): Promise<void> {
    const request = ++this.requests.light;
    await this.load(name);
    if (request === this.requests.light) {
      this.theme.lightTheme.set(name);
      this.save();
    }
  }

  async setDarkTheme(name: PrThemeName): Promise<void> {
    const request = ++this.requests.dark;
    await this.load(name);
    if (request === this.requests.dark) {
      this.theme.darkTheme.set(name);
      this.save();
    }
  }

  /** Shows one Theme: a light Theme in Color Mode `light`, a dark one in `dark`. */
  private async preview(name: string): Promise<void> {
    if (!isThemeName(name)) {
      console.warn(`Unknown theme "${name}". Known: ${DOCS_THEMES.join(', ')}.`);
      return;
    }
    await this.load(name);
    if ((PR_DARK_THEMES as readonly string[]).includes(name)) {
      this.theme.darkTheme.set(name);
      this.theme.colorMode.set('dark');
    } else {
      this.theme.lightTheme.set(name);
      this.theme.colorMode.set('light');
    }
  }

  /** Adds the Theme's stylesheet once and resolves when the browser has loaded it. */
  private load(name: PrThemeName): Promise<void> {
    if (BUNDLED_THEMES.includes(name)) {
      return Promise.resolve();
    }
    let loaded = this.stylesheets.get(name);
    if (!loaded) {
      loaded = new Promise<void>((resolve) => {
        const link = this.document.createElement('link');
        link.rel = 'stylesheet';
        // Relative to <base href>, like the other bundles. `outputHashing` leaves non-injected style
        // bundles out, so the file keeps its `bundleName` in production builds too.
        link.href = `theme-${name.replaceAll('_', '-')}.css`;
        link.setAttribute('data-docs-theme', name);
        link.addEventListener('load', () => resolve());
        link.addEventListener('error', () => {
          console.error(`Could not load the stylesheet of the theme "${name}".`);
          resolve();
        });
        this.document.head.appendChild(link);
      });
      this.stylesheets.set(name, loaded);
    }
    return loaded;
  }

  private read(): ThemeChoice | null {
    try {
      const value: Partial<ThemeChoice> | null = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? 'null',
      );
      if (
        value &&
        isColorMode(value.colorMode) &&
        isThemeName(value.lightTheme) &&
        isThemeName(value.darkTheme)
      ) {
        return value as ThemeChoice;
      }
    } catch {
      // Storage blocked or the value is corrupt: start with the defaults.
    }
    return null;
  }

  private save(): void {
    const choice: ThemeChoice = {
      colorMode: this.theme.colorMode(),
      lightTheme: this.theme.lightTheme(),
      darkTheme: this.theme.darkTheme(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
  }
}
