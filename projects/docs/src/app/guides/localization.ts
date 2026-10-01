import { ChangeDetectionStrategy, Component, inject, Injectable, signal } from '@angular/core';
import {
  injectPrimerI18n,
  PR_I18N_DEFAULTS,
  providePrimerI18n,
  type PrI18nOverrides,
  type PrI18nStrings,
} from 'ngx-primer/i18n';
import { PrSpinner } from 'ngx-primer/spinner';

const PROVIDER_CODE = `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { providePrimerI18n } from 'ngx-primer/i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    providePrimerI18n({
      banner: { dismissLabel: 'Banner schließen' },
      button: { loadingAnnouncement: 'Wird geladen' },
      spinner: { srText: 'Wird geladen' },
    }),
  ],
};`;

const LOCALIZE_CODE = `providePrimerI18n({
  banner: { dismissLabel: $localize\`:@@primer.banner.dismissLabel:Dismiss banner\` },
  button: { loadingAnnouncement: $localize\`:@@primer.button.loadingAnnouncement:Loading\` },
  spinner: { srText: $localize\`:@@primer.spinner.srText:Loading\` },
}),`;

const RUNTIME_CODE = `// app.config.ts
import { ApplicationConfig, inject } from '@angular/core';
import { providePrimerI18n } from 'ngx-primer/i18n';
import { Translations } from './translations'; // your translation service

export const appConfig: ApplicationConfig = {
  providers: [
    // Runs once in an injection context. The returned function is reactive:
    // it runs again whenever a signal it reads changes.
    providePrimerI18n(() => {
      const translations = inject(Translations);
      return () => ({
        spinner: { srText: translations.get('loading')() },
      });
    }),
  ],
};`;

const SIGNAL_CODE = `const primerStrings = signal<PrI18nOverrides>({});

providePrimerI18n(primerStrings);

// later, e.g. when the user picks a language:
primerStrings.set({ spinner: { srText: 'Chargement' } });`;

const SECTION_CODE = `@Component({
  selector: 'app-german-preview',
  providers: [providePrimerI18n({ spinner: { srText: 'Vorschau wird geladen' } })],
  template: \`<pr-spinner />\`,
})
export class GermanPreview {}`;

const INSTANCE_CODE = `<pr-spinner srText="Loading comments" />`;

const DEMO_STRINGS = {
  en: {},
  de: {
    banner: { dismissLabel: 'Banner schließen' },
    button: { loadingAnnouncement: 'Wird geladen' },
    spinner: { srText: 'Wird geladen' },
  },
  fr: {
    banner: { dismissLabel: 'Fermer la bannière' },
    button: { loadingAnnouncement: 'Chargement' },
    spinner: { srText: 'Chargement' },
  },
} satisfies Record<string, PrI18nOverrides>;

type DemoLanguage = keyof typeof DEMO_STRINGS;

const DEMO_LANGUAGES: readonly { readonly value: DemoLanguage; readonly label: string }[] = [
  { value: 'en', label: 'English (default)' },
  { value: 'de', label: 'Deutsch' },
  { value: 'fr', label: 'Français' },
];

@Injectable()
class DemoLanguageState {
  readonly language = signal<DemoLanguage>('de');
}

/** A live example: its own `providePrimerI18n`, driven by a select. */
@Component({
  selector: 'app-localization-demo',
  imports: [PrSpinner],
  providers: [
    DemoLanguageState,
    providePrimerI18n(() => {
      const state = inject(DemoLanguageState);
      return () => DEMO_STRINGS[state.language()];
    }),
  ],
  template: `
    <div class="demo" data-localization-demo>
      <label for="demo-language">Language of this example</label>
      <select id="demo-language" (change)="select($event)">
        @for (language of languages; track language.value) {
          <option
            [value]="language.value"
            [attr.selected]="language.value === state.language() ? '' : null"
          >
            {{ language.label }}
          </option>
        }
      </select>
      <div class="result">
        <pr-spinner size="small" />
        <span
          >Screen reader text of this Spinner: <code>{{ strings().spinner.srText }}</code></span
        >
      </div>
    </div>
  `,
  styles: `
    .demo {
      display: grid;
      gap: var(--stack-gap-condensed);
      justify-items: start;
      padding: var(--stack-padding-normal);
      border: var(--borderWidth-thin) solid var(--borderColor-default);
      border-radius: var(--borderRadius-medium);
    }
    label {
      font-weight: var(--base-text-weight-semibold);
    }
    .result {
      display: flex;
      align-items: center;
      gap: var(--stack-gap-condensed);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LocalizationDemo {
  protected readonly state = inject(DemoLanguageState);
  protected readonly strings = injectPrimerI18n();
  protected readonly languages = DEMO_LANGUAGES;

  protected select(event: Event): void {
    this.state.language.set((event.target as HTMLSelectElement).value as DemoLanguage);
  }
}

interface StringRow {
  readonly component: string;
  readonly key: string;
  readonly english: string;
  /** By convention the Component's input has the same name as the key. */
  readonly input: string;
}

/** One row per built-in string, straight from the library's English defaults. */
function stringRows(defaults: PrI18nStrings): StringRow[] {
  return Object.entries(defaults).flatMap(([component, strings]) =>
    Object.entries(strings as Record<string, string>).map(([key, english]) => ({
      component: component.charAt(0).toUpperCase() + component.slice(1),
      key: `${component}.${key}`,
      english,
      input: key,
    })),
  );
}

/** Guide page: built-in strings, `providePrimerI18n`, per-instance inputs. */
@Component({
  selector: 'app-localization-page',
  imports: [LocalizationDemo],
  template: `
    <h1>Localization</h1>
    <p>
      Some Components bring their own text: the label of the Banner's dismiss button, the text
      screen readers read for a Spinner, the announcement while a Button is loading. These texts are
      English by default. You can replace them for the whole app with
      <code>providePrimerI18n</code>, and for a single Component with an input. ngx-primer only
      takes the finished strings, so it works with any translation solution.
    </p>
    <p>
      For each string, the input of the instance wins over <code>providePrimerI18n</code>, which
      wins over the English default.
    </p>

    <h2>Built-in strings</h2>
    <div class="table-wrapper">
      <table>
        <caption>
          Built-in strings, their English defaults, and the input that overrides each one per
          instance
        </caption>
        <thead>
          <tr>
            <th scope="col">Component</th>
            <th scope="col">Key</th>
            <th scope="col">English default</th>
            <th scope="col">Input</th>
          </tr>
        </thead>
        <tbody>
          @for (row of strings; track row.key) {
            <tr>
              <th scope="row">{{ row.component }}</th>
              <td>
                <code>{{ row.key }}</code>
              </td>
              <td>{{ row.english }}</td>
              <td>
                <code>{{ row.input }}</code>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    <p>
      The strings are typed (<code>PrI18nStrings</code>): a misspelled Component or key is a compile
      error.
    </p>

    <h2>Translate the whole app</h2>
    <p>
      Add <code>providePrimerI18n</code> to the application config. Strings you leave out keep their
      English default.
    </p>
    <pre class="code" tabindex="0"><code>{{ providerCode }}</code></pre>
    <p>With Angular's built-in i18n, mark the strings with <code>$localize</code>:</p>
    <pre class="code" tabindex="0"><code>{{ localizeCode }}</code></pre>

    <h2>Switch the language at runtime</h2>
    <p>
      Pass a factory to connect a translation service. It runs once in an injection context and
      returns either the strings or a function that computes them from signals. The Components
      update when those signals change.
    </p>
    <pre class="code" tabindex="0"><code>{{ runtimeCode }}</code></pre>
    <p>A signal of the strings works too. Give it the type <code>PrI18nOverrides</code>:</p>
    <pre class="code" tabindex="0"><code>{{ signalCode }}</code></pre>

    <h2>Translate one part of the app</h2>
    <p>
      <code>providePrimerI18n</code> also works in the <code>providers</code> of a Component or a
      route. It applies below that point and overrides the strings of the outer one, string by
      string.
    </p>
    <pre class="code" tabindex="0"><code>{{ sectionCode }}</code></pre>
    <p>This example has its own <code>providePrimerI18n</code> that follows the select:</p>
    <app-localization-demo />

    <h2>Override a single instance</h2>
    <p>
      Every Component with a built-in string has an input of the same name. Set it to describe what
      this instance is about; leave it unset to use the app's string.
    </p>
    <pre class="code" tabindex="0"><code>{{ instanceCode }}</code></pre>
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
export class LocalizationPage {
  protected readonly strings = stringRows(PR_I18N_DEFAULTS);
  protected readonly providerCode = PROVIDER_CODE;
  protected readonly localizeCode = LOCALIZE_CODE;
  protected readonly runtimeCode = RUNTIME_CODE;
  protected readonly signalCode = SIGNAL_CODE;
  protected readonly sectionCode = SECTION_CODE;
  protected readonly instanceCode = INSTANCE_CODE;
}
