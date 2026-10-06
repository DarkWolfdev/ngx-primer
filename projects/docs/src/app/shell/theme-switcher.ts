import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PrFormControl, PrFormControlLabel } from 'ngx-primer/form-control';
import { PrIconButton } from 'ngx-primer/icon-button';
import { MoonIcon, SunIcon } from 'ngx-primer/octicons';
import { PrSelect } from 'ngx-primer/select';
import {
  PR_DARK_THEMES,
  PR_LIGHT_THEMES,
  PrThemeService,
  type PrColorMode,
} from 'ngx-primer/theme';
import { DocsTheme, isThemeName, themeLabel } from '../docs-theme';

/**
 * The Theme menu in the Docs Shell's header: a button that opens a popover where the reader
 * picks the Color Mode and the light and dark Theme, out of every Theme of `@primer/primitives`.
 * The choice is saved in the browser (see `DocsTheme`).
 *
 * The popover is a native `popover`: the button opens and closes it, Escape and a click outside
 * close it, and Tab moves from the button into it.
 */
@Component({
  selector: 'app-theme-switcher',
  imports: [PrFormControl, PrFormControlLabel, PrIconButton, PrSelect],
  template: `
    <button
      prIconButton
      type="button"
      variant="invisible"
      [icon]="icon()"
      aria-label="Theme settings"
      popovertarget="docs-theme-menu"
    ></button>
    <div
      id="docs-theme-menu"
      class="menu"
      popover
      role="dialog"
      aria-labelledby="docs-theme-menu-title"
    >
      <h2 id="docs-theme-menu-title" class="title">Theme</h2>
      <pr-form-control>
        <!-- The Form Controls set each label's for; the lint rule only knows <label for>. -->
        <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
        <label prFormControlLabel>Color Mode</label>
        <select prSelect block (change)="setColorMode($event)">
          @for (mode of colorModes; track mode.value) {
            <option [value]="mode.value" [selected]="mode.value === theme.colorMode()">
              {{ mode.label }}
            </option>
          }
        </select>
      </pr-form-control>
      <pr-form-control>
        <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
        <label prFormControlLabel>Light Theme</label>
        <select prSelect block (change)="setLightTheme($event)">
          @for (name of lightThemes; track name) {
            <option [value]="name" [selected]="name === theme.lightTheme()">
              {{ label(name) }}
            </option>
          }
        </select>
      </pr-form-control>
      <pr-form-control>
        <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
        <label prFormControlLabel>Dark Theme</label>
        <select prSelect block (change)="setDarkTheme($event)">
          @for (name of darkThemes; track name) {
            <option [value]="name" [selected]="name === theme.darkTheme()">
              {{ label(name) }}
            </option>
          }
        </select>
      </pr-form-control>
    </div>
  `,
  styles: `
    :host {
      display: contents;
    }
    .menu {
      position: fixed;
      inset: calc(var(--base-size-64) - var(--base-size-4)) var(--base-size-16) auto auto;
      width: min(var(--overlay-width-small), calc(100vw - var(--base-size-32)));
      padding: var(--overlay-padding-normal);
      margin: 0;
      color: var(--fgColor-default);
      background-color: var(--overlay-bgColor);
      border: var(--borderWidth-thin) solid var(--overlay-borderColor);
      border-radius: var(--overlay-borderRadius);
      box-shadow: var(--shadow-floating-small);
    }
    .menu:popover-open {
      display: grid;
      gap: var(--base-size-16);
    }
    .title {
      margin: 0;
      font-size: var(--text-title-size-small);
      font-weight: var(--base-text-weight-semibold);
      line-height: var(--text-title-lineHeight-small);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSwitcher {
  protected readonly theme = inject(PrThemeService);
  private readonly docsTheme = inject(DocsTheme);

  protected readonly icon = computed(() =>
    this.theme.resolvedColorMode() === 'dark' ? MoonIcon : SunIcon,
  );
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
