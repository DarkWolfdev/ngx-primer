import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PR_DARK_THEMES, PR_LIGHT_THEMES, PrThemeService } from 'ngx-primer/theme';
import { themeLabel } from '../docs-theme';

const STYLES_CODE = `// angular.json, in the build options of your app
"styles": [
  "ngx-primer/styles/all.css",
  "ngx-primer/styles/themes/dark-dimmed.css",
  "src/styles.css"
]`;

const PICK_STYLES_CODE = `"styles": [
  "ngx-primer/styles/base.css",
  "ngx-primer/styles/themes/light-high-contrast.css",
  "ngx-primer/styles/themes/dark-high-contrast.css"
]`;

const PROVIDER_CODE = `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { providePrimerTheme } from 'ngx-primer/theme';

export const appConfig: ApplicationConfig = {
  providers: [
    providePrimerTheme({ colorMode: 'auto', lightTheme: 'light', darkTheme: 'dark_dimmed' }),
  ],
};`;

const SERVICE_CODE = `import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PrThemeService } from 'ngx-primer/theme';

@Component({
  selector: 'app-color-mode-toggle',
  template: \`
    <button type="button" (click)="toggle()">
      Switch to {{ theme.resolvedColorMode() === 'dark' ? 'light' : 'dark' }} mode
    </button>
  \`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorModeToggle {
  protected readonly theme = inject(PrThemeService);

  protected toggle(): void {
    this.theme.colorMode.set(this.theme.resolvedColorMode() === 'dark' ? 'light' : 'dark');
  }
}`;

const SAVE_CODE = `// app.config.ts
import { isPlatformBrowser } from '@angular/common';
import { ApplicationConfig, effect, inject, PLATFORM_ID, provideAppInitializer } from '@angular/core';
import { PrThemeService, providePrimerTheme } from 'ngx-primer/theme';

export const appConfig: ApplicationConfig = {
  providers: [
    providePrimerTheme(),
    provideAppInitializer(() => {
      if (!isPlatformBrowser(inject(PLATFORM_ID))) {
        return;
      }
      const theme = inject(PrThemeService);
      const saved = localStorage.getItem('color-mode');
      if (saved === 'auto' || saved === 'light' || saved === 'dark') {
        theme.colorMode.set(saved);
      }
      effect(() => localStorage.setItem('color-mode', theme.colorMode()));
    }),
  ],
};`;

interface ThemeRow {
  readonly name: string;
  readonly label: string;
  readonly file: string;
  readonly inAllCss: boolean;
}

function themeRow(name: (typeof PR_LIGHT_THEMES | typeof PR_DARK_THEMES)[number]): ThemeRow {
  return {
    name,
    label: themeLabel(name),
    file: `ngx-primer/styles/themes/${name.replaceAll('_', '-')}.css`,
    inAllCss: name === 'light' || name === 'dark',
  };
}

/** Guide page: Themes, Color Mode, `providePrimerTheme`, `PrThemeService`. */
@Component({
  selector: 'app-theming-page',
  template: `
    <h1>Theming</h1>
    <p>
      A <strong>Theme</strong> is a complete set of color Primitives from Primer, such as
      <code>light</code>, <code>dark</code>, or <code>dark_dimmed</code>. The
      <strong>Color Mode</strong> chooses between one light and one dark Theme: <code>light</code>,
      <code>dark</code>, or <code>auto</code>, which follows the system setting. Every Component
      reads its colors from the active Theme.
    </p>
    <p>
      This page is rendered in the Theme you pick at the top. Right now the Color Mode is
      <code>{{ theme.colorMode() }}</code
      >, which resolves to <code>{{ theme.resolvedColorMode() }}</code
      >, with the light Theme <code>{{ theme.lightTheme() }}</code> and the dark Theme
      <code>{{ theme.darkTheme() }}</code
      >.
    </p>

    <h2>Load the Themes you use</h2>
    <p>
      <code>ngx-primer/styles/all.css</code> contains the Base Styles and the <code>light</code> and
      <code>dark</code> Themes. Add more Themes as separate files:
    </p>
    <pre class="code" tabindex="0"><code>{{ stylesCode }}</code></pre>
    <p>
      To ship only what you use, combine <code>ngx-primer/styles/base.css</code> with single Themes
      instead of <code>all.css</code>:
    </p>
    <pre class="code" tabindex="0"><code>{{ pickStylesCode }}</code></pre>
    <p>
      A Theme's colors apply only when its file is loaded. Every Theme of
      <code>&#64;primer/primitives</code> ships as its own file:
    </p>
    <div class="table-wrapper">
      <table>
        <caption>
          Themes and their stylesheets
        </caption>
        <thead>
          <tr>
            <th scope="col">Theme</th>
            <th scope="col">Name</th>
            <th scope="col">File</th>
          </tr>
        </thead>
        <tbody>
          @for (row of themes; track row.name) {
            <tr>
              <th scope="row">{{ row.label }}</th>
              <td>
                <code>{{ row.name }}</code>
              </td>
              <td>
                <code>{{ row.file }}</code>
                @if (row.inAllCss) {
                  (also in <code>all.css</code>)
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <h2>Set the start values</h2>
    <p>
      <code>providePrimerTheme</code> sets the Color Mode and the light and dark Theme the app
      starts with. The defaults are <code>auto</code>, <code>light</code>, and <code>dark</code>.
      The Theme service writes them to the root element as <code>data-color-mode</code>,
      <code>data-light-theme</code>, and <code>data-dark-theme</code>, which the Theme stylesheets
      read.
    </p>
    <pre class="code" tabindex="0"><code>{{ providerCode }}</code></pre>

    <h2>Switch at runtime</h2>
    <p>
      <code>PrThemeService</code> holds the writable signals <code>colorMode</code>,
      <code>lightTheme</code>, and <code>darkTheme</code>. Setting one updates the root element. The
      read-only signal <code>resolvedColorMode</code> is <code>light</code> or <code>dark</code>: in
      Color Mode <code>auto</code> it follows <code>prefers-color-scheme</code>, also when the
      system setting changes while the app runs. <code>PR_LIGHT_THEMES</code> and
      <code>PR_DARK_THEMES</code> list every Theme name, e.g. for a Theme picker.
    </p>
    <pre class="code" tabindex="0"><code>{{ serviceCode }}</code></pre>

    <h2>Save the choice</h2>
    <p>
      ngx-primer stores nothing, so you decide where a user's choice lives: local storage, a cookie,
      or your backend. This example restores the Color Mode from local storage in the browser and
      saves every change:
    </p>
    <pre class="code" tabindex="0"><code>{{ saveCode }}</code></pre>
    <p>
      These docs work the same way: the Theme picker at the top saves your choice in local storage.
    </p>

    <h2>Server rendering</h2>
    <p>
      With server rendering or prerendering, the Theme attributes are already part of the server
      HTML, so the page does not flash in the wrong Theme. The server cannot know the system
      setting: there, and in the browser until the app has rendered once,
      <code>resolvedColorMode</code> resolves <code>auto</code> to <code>light</code>. The Theme
      stylesheets still apply the right colors for <code>auto</code> through CSS. If you save the
      choice in a cookie, read it on the server and set the signals there too, so the server HTML
      already carries the user's Theme.
    </p>
  `,
  styles: `
    .code {
      padding: var(--stack-padding-normal);
      overflow: auto;
      font-family: var(--fontStack-monospace);
      font-size: var(--text-body-size-small);
      background-color: var(--bgColor-muted);
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-radius: var(--borderRadius-medium);
    }
    .table-wrapper {
      overflow-x: auto;
    }
    table {
      text-align: start;
    }
    caption {
      font-weight: var(--base-text-weight-semibold);
      text-align: start;
      padding-block-end: var(--base-size-8);
    }
    th,
    td {
      padding: var(--base-size-4) var(--base-size-8);
      text-align: start;
      border-bottom: var(--borderWidth-thin) solid var(--borderColor-default);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemingPage {
  protected readonly theme = inject(PrThemeService);

  protected readonly themes: readonly ThemeRow[] = [...PR_LIGHT_THEMES, ...PR_DARK_THEMES].map(
    themeRow,
  );
  protected readonly stylesCode = STYLES_CODE;
  protected readonly pickStylesCode = PICK_STYLES_CODE;
  protected readonly providerCode = PROVIDER_CODE;
  protected readonly serviceCode = SERVICE_CODE;
  protected readonly saveCode = SAVE_CODE;
}
