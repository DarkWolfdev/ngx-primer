import {
  computed,
  inject,
  InjectionToken,
  isSignal,
  type Provider,
  type Signal,
  signal,
} from '@angular/core';

/**
 * Every built-in string of the library, grouped by Component. Each string has an English
 * default ({@link PR_I18N_DEFAULTS}), an app-wide override through {@link providePrimerI18n},
 * and an input on the Component for a single instance.
 */
export interface PrI18nStrings {
  readonly banner: {
    /** Accessible name of the Banner's dismiss button. Instance input: `dismissLabel`. */
    readonly dismissLabel: string;
  };
  readonly button: {
    /** Announced to screen readers while a Button is loading. Instance input: `loadingAnnouncement`. */
    readonly loadingAnnouncement: string;
  };
  readonly checkboxGroup: {
    /** Read by screen readers after the label of a required CheckboxGroup. Instance input: `requiredSrText`. */
    readonly requiredSrText: string;
  };
  readonly radioGroup: {
    /** Read by screen readers after the label of a required RadioGroup. Instance input: `requiredSrText`. */
    readonly requiredSrText: string;
  };
  readonly spinner: {
    /** Text screen readers read for a Spinner. Instance input: `srText`. */
    readonly srText: string;
  };
}

/** Overrides for some or all built-in strings. Strings left out keep their current value. */
export type PrI18nOverrides = {
  readonly [Component in keyof PrI18nStrings]?: Partial<PrI18nStrings[Component]>;
};

/** The English built-in strings, used where nothing overrides them. */
export const PR_I18N_DEFAULTS: PrI18nStrings = {
  banner: { dismissLabel: 'Dismiss banner' },
  button: { loadingAnnouncement: 'Loading' },
  checkboxGroup: { requiredSrText: ', required' },
  radioGroup: { requiredSrText: ', required' },
  spinner: { srText: 'Loading' },
};

const DEFAULTS = signal(PR_I18N_DEFAULTS).asReadonly();

const PR_I18N = new InjectionToken<Signal<PrI18nStrings>>('PR_I18N', {
  providedIn: 'root',
  factory: () => DEFAULTS,
});

/**
 * Overrides built-in strings of the library, e.g. to translate them. Strings left out keep
 * their English default. A Component's input for one instance still wins.
 *
 * Add it to the application config to translate the whole app, or to the `providers` of a
 * Component or route to translate only that part; a nested `providePrimerI18n` overrides the
 * outer one string by string.
 *
 * Pass one of:
 * - the strings, e.g. `providePrimerI18n({ spinner: { srText: 'Wird geladen' } })`
 * - a signal of the strings, to switch the language at runtime
 * - a factory, run once in an injection context, that returns the strings or a function that
 *   computes them from signals (e.g. those of a translation service)
 *
 * Unknown Components or strings fail at compile time.
 *
 * @example
 * bootstrapApplication(App, {
 *   providers: [providePrimerI18n({ banner: { dismissLabel: 'Banner schließen' } })],
 * });
 */
export function providePrimerI18n(strings: PrI18nOverrides): Provider;
export function providePrimerI18n(strings: Signal<PrI18nOverrides>): Provider;
export function providePrimerI18n(factory: () => PrI18nOverrides): Provider;
export function providePrimerI18n(factory: () => () => PrI18nOverrides): Provider;
export function providePrimerI18n(
  source:
    PrI18nOverrides | Signal<PrI18nOverrides> | (() => PrI18nOverrides | (() => PrI18nOverrides)),
): Provider {
  return {
    provide: PR_I18N,
    useFactory: (): Signal<PrI18nStrings> => {
      const outer = inject(PR_I18N, { skipSelf: true, optional: true }) ?? DEFAULTS;
      const overrides = toSignal(source);
      return computed(() => merge(outer(), overrides()));
    },
  };
}

/**
 * The built-in strings in effect at the caller's place in the injector tree: the English
 * defaults with every {@link providePrimerI18n} above applied. Call it in an injection context.
 *
 * A Component with a built-in string reads its string from here unless the instance's input
 * is set.
 */
export function injectPrimerI18n(): Signal<PrI18nStrings> {
  return inject(PR_I18N);
}

function toSignal(
  source:
    PrI18nOverrides | Signal<PrI18nOverrides> | (() => PrI18nOverrides | (() => PrI18nOverrides)),
): Signal<PrI18nOverrides> {
  if (isSignal(source)) {
    return source;
  }
  if (typeof source !== 'function') {
    return signal(source).asReadonly();
  }
  const result = source();
  return typeof result === 'function' ? computed(result) : signal(result).asReadonly();
}

function merge(base: PrI18nStrings, overrides: PrI18nOverrides): PrI18nStrings {
  const merged: Record<string, Record<string, string>> = {};
  for (const [component, strings] of Object.entries(base)) {
    merged[component] = { ...strings };
    const own: Record<string, string | undefined> =
      overrides[component as keyof PrI18nStrings] ?? {};
    for (const [key, value] of Object.entries(own)) {
      if (value !== undefined && key in strings) {
        merged[component][key] = value;
      }
    }
  }
  return merged as unknown as PrI18nStrings;
}
