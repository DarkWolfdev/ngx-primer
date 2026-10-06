import { ChangeDetectionStrategy, Component, inject, Injectable, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import {
  injectPrimerI18n,
  PR_I18N_DEFAULTS,
  providePrimerI18n,
  type PrI18nOverrides,
} from 'ngx-primer/i18n';

/** Shows every built-in string, so the tests can read them like a user would. */
@Component({
  selector: 'pr-test-strings',
  template: `
    <p>Banner: {{ strings().banner.dismissLabel }}</p>
    <p>Button: {{ strings().button.loadingAnnouncement }}</p>
    <p>Spinner: {{ strings().spinner.srText }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class StringsHost {
  protected readonly strings = injectPrimerI18n();
}

describe('providePrimerI18n', () => {
  it('uses the English defaults without a provider', async () => {
    await render(StringsHost);

    expect(screen.getByText('Banner: Dismiss banner')).toBeInTheDocument();
    expect(screen.getByText('Button: Loading')).toBeInTheDocument();
    expect(screen.getByText('Spinner: Loading')).toBeInTheDocument();
  });

  it('exposes the English defaults', () => {
    expect(PR_I18N_DEFAULTS).toEqual({
      banner: { dismissLabel: 'Dismiss banner' },
      button: { loadingAnnouncement: 'Loading' },
      checkboxGroup: { requiredSrText: ', required' },
      radioGroup: { requiredSrText: ', required' },
      spinner: { srText: 'Loading' },
    });
  });

  it('overrides single strings globally and keeps the defaults for the rest', async () => {
    await render(StringsHost, {
      providers: [providePrimerI18n({ spinner: { srText: 'Wird geladen' } })],
    });

    expect(screen.getByText('Spinner: Wird geladen')).toBeInTheDocument();
    expect(screen.getByText('Button: Loading')).toBeInTheDocument();
    expect(screen.getByText('Banner: Dismiss banner')).toBeInTheDocument();
  });

  it('follows a signal, for apps that switch the language at runtime', async () => {
    const strings = signal<PrI18nOverrides>({ banner: { dismissLabel: 'Banner schließen' } });
    await render(StringsHost, { providers: [providePrimerI18n(strings)] });
    expect(screen.getByText('Banner: Banner schließen')).toBeInTheDocument();

    strings.set({ banner: { dismissLabel: 'Fermer la bannière' } });

    expect(await screen.findByText('Banner: Fermer la bannière')).toBeInTheDocument();
  });

  it('runs a factory in an injection context, e.g. to read a translation service', async () => {
    @Injectable({ providedIn: 'root' })
    class Translations {
      readonly language = signal<'en' | 'de'>('de');
    }
    await render(StringsHost, {
      providers: [
        providePrimerI18n(() => {
          const translations = inject(Translations);
          return () =>
            translations.language() === 'de' ? { button: { loadingAnnouncement: 'Lädt' } } : {};
        }),
      ],
    });
    expect(screen.getByText('Button: Lädt')).toBeInTheDocument();

    TestBed.inject(Translations).language.set('en');

    expect(await screen.findByText('Button: Loading')).toBeInTheDocument();
  });

  it('accepts a factory that returns plain strings', async () => {
    await render(StringsHost, {
      providers: [providePrimerI18n(() => ({ spinner: { srText: 'Chargement' } }))],
    });

    expect(screen.getByText('Spinner: Chargement')).toBeInTheDocument();
  });

  it('layers a nested provider over the app-wide one', async () => {
    @Component({
      selector: 'pr-test-section',
      imports: [StringsHost],
      providers: [providePrimerI18n({ spinner: { srText: 'Section loading' } })],
      template: `<pr-test-strings />`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Section {}

    await render(Section, {
      providers: [
        providePrimerI18n({
          spinner: { srText: 'App loading' },
          button: { loadingAnnouncement: 'App button loading' },
        }),
      ],
    });

    expect(screen.getByText('Spinner: Section loading')).toBeInTheDocument();
    expect(screen.getByText('Button: App button loading')).toBeInTheDocument();
  });

  it('rejects unknown keys at compile time', () => {
    // The checks are the `@ts-expect-error` comments: `npm run typecheck` fails if one of these
    // calls compiles.
    // @ts-expect-error: no Component called `spiner`
    providePrimerI18n({ spiner: { srText: 'Loading' } });
    // @ts-expect-error: Spinner has no string called `label`
    providePrimerI18n({ spinner: { label: 'Loading' } });
    // @ts-expect-error: strings are strings
    providePrimerI18n({ spinner: { srText: 42 } });
    // @ts-expect-error: unknown keys in a typed signal's value
    providePrimerI18n(signal<PrI18nOverrides>({ spinner: { label: 'Loading' } }));
    // @ts-expect-error: unknown keys in a factory's result
    providePrimerI18n(() => ({ spinner: { label: 'Loading' } }));
    expect(true).toBe(true);
  });
});
