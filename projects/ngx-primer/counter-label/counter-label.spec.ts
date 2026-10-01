import { render, screen } from '@testing-library/angular';
import { PrCounterLabel, type PrCounterLabelVariant } from 'ngx-primer/counter-label';

/** The `<pr-counter-label>` element: the public styling contract lives on it. */
function counterLabel(container: Element): HTMLElement {
  const element = container.querySelector<HTMLElement>('pr-counter-label');
  if (!element) throw new Error('No <pr-counter-label> rendered');
  return element;
}

describe('PrCounterLabel', () => {
  it('shows the count', async () => {
    await render(`<pr-counter-label>12</pr-counter-label>`, { imports: [PrCounterLabel] });

    expect(screen.getByText('12')).toBeVisible();
  });

  it('marks itself as a CounterLabel', async () => {
    const { container } = await render(`<pr-counter-label>12</pr-counter-label>`, {
      imports: [PrCounterLabel],
    });

    expect(counterLabel(container)).toHaveAttribute('data-component', 'CounterLabel');
  });

  it('renders the secondary Variant when none is set', async () => {
    const { container } = await render(`<pr-counter-label>12</pr-counter-label>`, {
      imports: [PrCounterLabel],
    });

    expect(counterLabel(container)).toHaveAttribute('data-variant', 'secondary');
  });

  it.each<PrCounterLabelVariant>(['primary', 'secondary'])(
    'exposes the %s Variant as a data attribute',
    async (variant) => {
      const { container } = await render(
        `<pr-counter-label [variant]="variant">12</pr-counter-label>`,
        {
          imports: [PrCounterLabel],
          componentProperties: { variant },
        },
      );

      expect(counterLabel(container)).toHaveAttribute('data-variant', variant);
    },
  );

  it('separates the count from the adjacent text for screen readers', async () => {
    await render(`<a href="/issues">Issues <pr-counter-label>12</pr-counter-label></a>`, {
      imports: [PrCounterLabel],
    });

    expect(screen.getByRole('link', { name: 'Issues (12)' })).toBeInTheDocument();
  });

  it('follows a bound count', async () => {
    const { rerender } = await render(
      `<button type="button">Issues <pr-counter-label>{{ count }}</pr-counter-label></button>`,
      { imports: [PrCounterLabel], componentProperties: { count: 3 } },
    );

    await rerender({ componentProperties: { count: 1234 } });

    expect(screen.getByRole('button', { name: 'Issues (1234)' })).toBeInTheDocument();
  });

  // Button embeds the CounterLabel as its Counter and styles it with its own class and
  // data-component, as Primer React's Button does (`data-component="ButtonCounter"`).
  it('lets an embedding Component add a class and replace data-component', async () => {
    const { container } = await render(
      `<pr-counter-label class="pr-Button-CounterLabel" data-component="ButtonCounter">5</pr-counter-label>`,
      { imports: [PrCounterLabel] },
    );

    const element = counterLabel(container);
    expect(element).toHaveClass('pr-CounterLabel');
    expect(element).toHaveClass('pr-Button-CounterLabel');
    expect(element).toHaveAttribute('data-component', 'ButtonCounter');
  });
});
