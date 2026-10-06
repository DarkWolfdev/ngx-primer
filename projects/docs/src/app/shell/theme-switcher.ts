import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  PR_DARK_THEMES,
  PR_LIGHT_THEMES,
  PrThemeService,
  type PrColorMode,
} from 'ngx-primer/theme';
import { DocsTheme, isThemeName, themeLabel } from '../docs-theme';

/**
 * Lets the reader pick the Color Mode and the light and dark Theme, out of every Theme of
 * `@primer/primitives`. The choice is saved in the browser (see `DocsTheme`).
 */
@Component({
  selector: 'app-theme-switcher',
  template: `
    <div class="field">
      <label for="docs-color-mode">Color Mode</label>
      <select id="docs-color-mode" (change)="setColorMode($event)">
        @for (mode of colorModes; track mode.value) {
          <option [value]="mode.value" [selected]="mode.value === theme.colorMode()">
            {{ mode.label }}
          </option>
        }
      </select>
    </div>
    <div class="field">
      <label for="docs-light-theme">Light Theme</label>
      <select id="docs-light-theme" (change)="setLightTheme($event)">
        @for (name of lightThemes; track name) {
          <option [value]="name" [selected]="name === theme.lightTheme()">
            {{ label(name) }}
          </option>
        }
      </select>
    </div>
    <div class="field">
      <label for="docs-dark-theme">Dark Theme</label>
      <select id="docs-dark-theme" (change)="setDarkTheme($event)">
        @for (name of darkThemes; track name) {
          <option [value]="name" [selected]="name === theme.darkTheme()">
            {{ label(name) }}
          </option>
        }
      </select>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: var(--stack-gap-condensed) var(--stack-gap-normal);
    }
    .field {
      display: flex;
      gap: var(--base-size-8);
      align-items: center;
    }
    label {
      font-size: var(--text-body-size-small);
      font-weight: var(--base-text-weight-semibold);
    }
    select {
      height: var(--control-small-size);
      padding-inline: var(--control-small-paddingInline-condensed);
      font: inherit;
      font-size: var(--text-body-size-small);
      color: var(--fgColor-default);
      background-color: var(--bgColor-default);
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-radius: var(--borderRadius-medium);
    }
    select:focus-visible {
      outline: var(--focus-outline);
      outline-offset: calc(-1 * var(--borderWidth-thin));
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSwitcher {
  protected readonly theme = inject(PrThemeService);
  private readonly docsTheme = inject(DocsTheme);

  protected readonly colorModes: readonly { value: PrColorMode; label: string }[] = [
    { value: 'auto', label: 'Auto (system)' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];
  protected readonly lightThemes = PR_LIGHT_THEMES;
  protected readonly darkThemes = PR_DARK_THEMES;
  protected readonly label = themeLabel;

  protected setColorMode(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'auto' || value === 'light' || value === 'dark') {
      this.docsTheme.setColorMode(value);
    }
  }

  protected setLightTheme(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isThemeName(value)) {
      void this.docsTheme.setLightTheme(value);
    }
  }

  protected setDarkTheme(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isThemeName(value)) {
      void this.docsTheme.setDarkTheme(value);
    }
  }
}
