import { signal } from '@angular/core';
import { render, screen } from '@testing-library/angular';
import { providePrimerI18n, type PrI18nOverrides } from 'ngx-primer/i18n';
import { PrSpinner, type PrSpinnerSize } from 'ngx-primer/spinner';

function svgOf(spinner: HTMLElement): SVGSVGElement {
  const svg = spinner.querySelector('svg');
  if (!svg) {
    throw new Error('The Spinner renders no svg');
  }
  return svg;
}

describe('PrSpinner', () => {
  describe('screen reader text', () => {
    it('is "Loading" by default', async () => {
      await render(`<pr-spinner />`, { imports: [PrSpinner] });

      expect(screen.getByLabelText('Loading')).toBeInTheDocument();
      expect(screen.getByText('Loading')).toBeInTheDocument();
    });

    it('comes from the global provider', async () => {
      await render(`<pr-spinner />`, {
        imports: [PrSpinner],
        providers: [providePrimerI18n({ spinner: { srText: 'Wird geladen' } })],
      });

      expect(screen.getByLabelText('Wird geladen')).toBeInTheDocument();
      expect(screen.queryByText('Loading')).not.toBeInTheDocument();
    });

    it('follows a global provider that changes at runtime', async () => {
      const strings = signal<PrI18nOverrides>({ spinner: { srText: 'Wird geladen' } });
      await render(`<pr-spinner />`, {
        imports: [PrSpinner],
        providers: [providePrimerI18n(strings)],
      });

      strings.set({ spinner: { srText: 'Chargement' } });

      expect(await screen.findByLabelText('Chargement')).toBeInTheDocument();
    });

    it('comes from the instance input before the global provider', async () => {
      await render(`<pr-spinner srText="Loading comments" />`, {
        imports: [PrSpinner],
        providers: [providePrimerI18n({ spinner: { srText: 'Wird geladen' } })],
      });

      expect(screen.getByLabelText('Loading comments')).toBeInTheDocument();
      expect(screen.queryByText('Wird geladen')).not.toBeInTheDocument();
    });

    it('falls back to the global text when the input changes to undefined', async () => {
      const { rerender } = await render(`<pr-spinner [srText]="text" />`, {
        imports: [PrSpinner],
        componentProperties: { text: 'Loading comments' as string | undefined },
      });

      await rerender({ componentProperties: { text: undefined } });

      expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    });

    it('is left out with `null`, when the page shows the loading state as text', async () => {
      const { container } = await render(`<pr-spinner [srText]="null" />`, {
        imports: [PrSpinner],
      });

      expect(screen.queryByLabelText('Loading')).not.toBeInTheDocument();
      expect(container.textContent?.trim()).toBe('');
      expect(svgOf(container as HTMLElement)).not.toHaveAttribute('aria-labelledby');
    });

    it('gives every Spinner its own text', async () => {
      await render(`<pr-spinner srText="Loading issues" /><pr-spinner srText="Loading pulls" />`, {
        imports: [PrSpinner],
      });

      expect(screen.getByLabelText('Loading issues')).not.toBe(
        screen.getByLabelText('Loading pulls'),
      );
    });
  });

  it('hides the graphic from assistive technology', async () => {
    const { container } = await render(`<pr-spinner />`, { imports: [PrSpinner] });

    expect(svgOf(container as HTMLElement)).toHaveAttribute('aria-hidden', 'true');
  });

  it('marks its host like Primer React', async () => {
    const { container } = await render(`<pr-spinner />`, { imports: [PrSpinner] });

    const host = container.querySelector('pr-spinner');
    expect(host).toHaveAttribute('data-component', 'Spinner');
    expect(host).toHaveClass('pr-Spinner');
  });

  describe('sizes', () => {
    const cases: [PrSpinnerSize | undefined, string][] = [
      [undefined, '32px'],
      ['small', '16px'],
      ['medium', '32px'],
      ['large', '64px'],
    ];
    for (const [size, pixels] of cases) {
      it(`is ${pixels} for size ${size ?? '(default)'}`, async () => {
        const { container } = await render(`<pr-spinner [size]="size" />`, {
          imports: [PrSpinner],
          componentProperties: { size: size ?? 'medium' },
        });

        const svg = svgOf(container as HTMLElement);
        expect(svg).toHaveAttribute('width', pixels);
        expect(svg).toHaveAttribute('height', pixels);
        expect(container.querySelector('pr-spinner')).toHaveAttribute(
          'data-size',
          size ?? 'medium',
        );
      });
    }

    it('is medium without a size', async () => {
      const { container } = await render(`<pr-spinner />`, { imports: [PrSpinner] });

      expect(svgOf(container as HTMLElement)).toHaveAttribute('width', '32px');
    });
  });

  describe('delay', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    const cases: [string, string, number][] = [
      ['true', 'true', 1000],
      ['"long"', `'long'`, 1000],
      ['"short"', `'short'`, 300],
      ['a number of milliseconds', '500', 500],
    ];
    for (const [label, binding, milliseconds] of cases) {
      it(`shows the Spinner after ${milliseconds} ms with ${label}`, async () => {
        const { fixture } = await render(`<pr-spinner [delay]="${binding}" />`, {
          imports: [PrSpinner],
        });
        expect(screen.queryByLabelText('Loading')).not.toBeInTheDocument();

        await vi.advanceTimersByTimeAsync(milliseconds - 1);
        fixture.detectChanges();
        expect(screen.queryByLabelText('Loading')).not.toBeInTheDocument();

        await vi.advanceTimersByTimeAsync(1);
        fixture.detectChanges();
        expect(screen.getByLabelText('Loading')).toBeInTheDocument();
      });
    }

    it('shows the Spinner right away with `false`', async () => {
      await render(`<pr-spinner [delay]="false" />`, { imports: [PrSpinner] });

      expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    });

    it('stops waiting when it is destroyed', async () => {
      const { fixture } = await render(`<pr-spinner [delay]="true" />`, { imports: [PrSpinner] });

      fixture.destroy();

      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
