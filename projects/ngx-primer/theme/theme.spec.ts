import {
  ChangeDetectionStrategy,
  Component,
  inject,
  PLATFORM_ID,
  type Provider,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import {
  PR_DARK_THEMES,
  PR_LIGHT_THEMES,
  PrThemeService,
  providePrimerTheme,
  type PrThemeOptions,
} from 'ngx-primer/theme';

/** A minimal Theme switcher, written the way an app would write one. */
@Component({
  template: `
    <p>Color Mode: {{ theme.colorMode() }}</p>
    <p>Light Theme: {{ theme.lightTheme() }}</p>
    <p>Dark Theme: {{ theme.darkTheme() }}</p>
    <p>Resolved Color Mode: {{ theme.resolvedColorMode() }}</p>
    <button type="button" (click)="theme.colorMode.set('light')">Light</button>
    <button type="button" (click)="theme.colorMode.set('dark')">Dark</button>
    <button type="button" (click)="theme.colorMode.set('auto')">Auto</button>
    <button type="button" (click)="theme.lightTheme.set('light_high_contrast')">
      Light high contrast
    </button>
    <button type="button" (click)="theme.darkTheme.set('dark_dimmed')">Dark dimmed</button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ThemeSwitcher {
  protected readonly theme = inject(PrThemeService);
}

type ChangeListener = (event: MediaQueryListEvent) => void;

/** Replaces `window.matchMedia` with one whose `prefers-color-scheme` can be changed. */
function emulateColorScheme(initial: 'light' | 'dark') {
  let dark = initial === 'dark';
  const listeners = new Set<ChangeListener>();
  const query = '(prefers-color-scheme: dark)';
  const matchMedia = (media: string) => ({
    media,
    get matches() {
      return media === query && dark;
    },
    addEventListener: (_type: 'change', listener: ChangeListener) => listeners.add(listener),
    removeEventListener: (_type: 'change', listener: ChangeListener) => listeners.delete(listener),
  });
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMedia,
  });
  return {
    listeners,
    change(scheme: 'light' | 'dark') {
      dark = scheme === 'dark';
      for (const listener of listeners) {
        listener({ matches: dark, media: query } as MediaQueryListEvent);
      }
    },
  };
}

const onServer: Provider = { provide: PLATFORM_ID, useValue: 'server' };

function renderSwitcher(options?: PrThemeOptions, providers: Provider[] = []) {
  return render(ThemeSwitcher, { providers: [providePrimerTheme(options), ...providers] });
}

const root = () => document.documentElement;

describe('providePrimerTheme and PrThemeService', () => {
  afterEach(() => {
    for (const name of ['data-color-mode', 'data-light-theme', 'data-dark-theme']) {
      root().removeAttribute(name);
    }
    Reflect.deleteProperty(window, 'matchMedia');
  });

  describe('start values', () => {
    it('defaults to Color Mode auto with the light and dark Themes', async () => {
      emulateColorScheme('light');
      await renderSwitcher();

      expect(screen.getByText('Color Mode: auto')).toBeInTheDocument();
      expect(screen.getByText('Light Theme: light')).toBeInTheDocument();
      expect(screen.getByText('Dark Theme: dark')).toBeInTheDocument();
    });

    it('takes the start values from providePrimerTheme', async () => {
      emulateColorScheme('light');
      await renderSwitcher({
        colorMode: 'dark',
        lightTheme: 'light_colorblind',
        darkTheme: 'dark_dimmed',
      });

      expect(screen.getByText('Color Mode: dark')).toBeInTheDocument();
      expect(screen.getByText('Light Theme: light_colorblind')).toBeInTheDocument();
      expect(screen.getByText('Dark Theme: dark_dimmed')).toBeInTheDocument();
      expect(screen.getByText('Resolved Color Mode: dark')).toBeInTheDocument();
    });

    it('keeps the defaults for options that are left out', async () => {
      emulateColorScheme('light');
      await renderSwitcher({ darkTheme: 'dark_high_contrast' });

      expect(screen.getByText('Color Mode: auto')).toBeInTheDocument();
      expect(screen.getByText('Light Theme: light')).toBeInTheDocument();
      expect(screen.getByText('Dark Theme: dark_high_contrast')).toBeInTheDocument();
    });

    it('uses the defaults when the service is injected without providePrimerTheme', async () => {
      emulateColorScheme('light');
      await render(ThemeSwitcher);

      expect(screen.getByText('Color Mode: auto')).toBeInTheDocument();
      expect(root()).toHaveAttribute('data-color-mode', 'auto');
    });
  });

  describe('attributes on the root element', () => {
    it('sets the start values on the root element', async () => {
      emulateColorScheme('light');
      await renderSwitcher({ colorMode: 'light', lightTheme: 'light_tritanopia' });

      expect(root()).toHaveAttribute('data-color-mode', 'light');
      expect(root()).toHaveAttribute('data-light-theme', 'light_tritanopia');
      expect(root()).toHaveAttribute('data-dark-theme', 'dark');
    });

    it('sets the attributes when rendered on the server', async () => {
      await renderSwitcher({ colorMode: 'dark', darkTheme: 'dark_dimmed' }, [onServer]);

      expect(root()).toHaveAttribute('data-color-mode', 'dark');
      expect(root()).toHaveAttribute('data-light-theme', 'light');
      expect(root()).toHaveAttribute('data-dark-theme', 'dark_dimmed');
    });

    it('sets the attributes without any component injecting the service', async () => {
      @Component({ template: '' })
      class Empty {}

      await render(Empty, { providers: [providePrimerTheme({ colorMode: 'light' })] });

      expect(root()).toHaveAttribute('data-color-mode', 'light');
      expect(root()).toHaveAttribute('data-light-theme', 'light');
      expect(root()).toHaveAttribute('data-dark-theme', 'dark');
    });

    it('updates the attributes when the Color Mode or a Theme is switched', async () => {
      emulateColorScheme('light');
      await renderSwitcher();
      const user = userEvent.setup();

      await user.click(screen.getByRole('button', { name: 'Dark' }));
      await screen.findByText('Color Mode: dark');
      expect(root()).toHaveAttribute('data-color-mode', 'dark');

      await user.click(screen.getByRole('button', { name: 'Dark dimmed' }));
      await screen.findByText('Dark Theme: dark_dimmed');
      expect(root()).toHaveAttribute('data-dark-theme', 'dark_dimmed');

      await user.click(screen.getByRole('button', { name: 'Light high contrast' }));
      await screen.findByText('Light Theme: light_high_contrast');
      expect(root()).toHaveAttribute('data-light-theme', 'light_high_contrast');

      await user.click(screen.getByRole('button', { name: 'Light' }));
      await screen.findByText('Color Mode: light');
      expect(root()).toHaveAttribute('data-color-mode', 'light');
    });
  });

  describe('resolvedColorMode', () => {
    it('follows the Color Mode when it is light or dark', async () => {
      emulateColorScheme('dark');
      await renderSwitcher({ colorMode: 'light' });
      const user = userEvent.setup();

      expect(screen.getByText('Resolved Color Mode: light')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Dark' }));

      expect(await screen.findByText('Resolved Color Mode: dark')).toBeInTheDocument();
    });

    it('follows prefers-color-scheme in Color Mode auto', async () => {
      emulateColorScheme('dark');
      await renderSwitcher();

      expect(await screen.findByText('Resolved Color Mode: dark')).toBeInTheDocument();
    });

    it('reacts live when prefers-color-scheme changes', async () => {
      const scheme = emulateColorScheme('light');
      await renderSwitcher();
      expect(await screen.findByText('Resolved Color Mode: light')).toBeInTheDocument();

      scheme.change('dark');
      expect(await screen.findByText('Resolved Color Mode: dark')).toBeInTheDocument();

      scheme.change('light');
      expect(await screen.findByText('Resolved Color Mode: light')).toBeInTheDocument();
    });

    it('applies a prefers-color-scheme change that happened while the Color Mode was fixed', async () => {
      const scheme = emulateColorScheme('light');
      await renderSwitcher({ colorMode: 'light' });
      const user = userEvent.setup();

      scheme.change('dark');
      await user.click(screen.getByRole('button', { name: 'Auto' }));
      expect(await screen.findByText('Resolved Color Mode: dark')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Light' }));
      expect(await screen.findByText('Resolved Color Mode: light')).toBeInTheDocument();
    });

    it('stops listening to prefers-color-scheme when the app is destroyed', async () => {
      const scheme = emulateColorScheme('light');
      await renderSwitcher();
      await screen.findByText('Resolved Color Mode: light');
      expect(scheme.listeners.size).toBe(1);

      TestBed.resetTestingModule();

      expect(scheme.listeners.size).toBe(0);
    });

    it('resolves auto to the start value light on the server', async () => {
      emulateColorScheme('dark');
      await renderSwitcher({}, [onServer]);

      expect(screen.getByText('Resolved Color Mode: light')).toBeInTheDocument();
    });

    it('resolves the start Color Mode dark to dark on the server', async () => {
      await renderSwitcher({ colorMode: 'dark' }, [onServer]);

      expect(screen.getByText('Resolved Color Mode: dark')).toBeInTheDocument();
    });
  });

  describe('Theme names', () => {
    it('lists all 14 Themes of @primer/primitives, split into light and dark', () => {
      expect(PR_LIGHT_THEMES).toEqual([
        'light',
        'light_high_contrast',
        'light_colorblind',
        'light_colorblind_high_contrast',
        'light_tritanopia',
        'light_tritanopia_high_contrast',
      ]);
      expect(PR_DARK_THEMES).toEqual([
        'dark',
        'dark_high_contrast',
        'dark_dimmed',
        'dark_dimmed_high_contrast',
        'dark_colorblind',
        'dark_colorblind_high_contrast',
        'dark_tritanopia',
        'dark_tritanopia_high_contrast',
      ]);
    });
  });
});
