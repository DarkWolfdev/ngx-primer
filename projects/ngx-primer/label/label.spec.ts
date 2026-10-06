import { render, screen } from '@testing-library/angular';
import { PrLabel, type PrLabelSize, type PrLabelVariant } from 'ngx-primer/label';

describe('PrLabel', () => {
  it('renders its content as text', async () => {
    await render(`<pr-label>Bug</pr-label>`, { imports: [PrLabel] });

    expect(screen.getByText('Bug')).toBeInTheDocument();
  });

  it('marks itself as a Label', async () => {
    await render(`<pr-label>Bug</pr-label>`, { imports: [PrLabel] });

    expect(screen.getByText('Bug')).toHaveAttribute('data-component', 'Label');
  });

  it('renders the default Variant and small Size when none are set', async () => {
    await render(`<pr-label>Bug</pr-label>`, { imports: [PrLabel] });

    const label = screen.getByText('Bug');
    expect(label).toHaveAttribute('data-variant', 'default');
    expect(label).toHaveAttribute('data-size', 'small');
  });

  it.each<PrLabelVariant>([
    'default',
    'primary',
    'secondary',
    'accent',
    'success',
    'attention',
    'severe',
    'danger',
    'done',
    'sponsors',
  ])('exposes the %s Variant as a data attribute', async (variant) => {
    await render(`<pr-label [variant]="variant">Bug</pr-label>`, {
      imports: [PrLabel],
      componentProperties: { variant },
    });

    expect(screen.getByText('Bug')).toHaveAttribute('data-variant', variant);
  });

  it.each<PrLabelSize>(['small', 'large'])(
    'exposes the %s Size as a data attribute',
    async (size) => {
      await render(`<pr-label [size]="size">Bug</pr-label>`, {
        imports: [PrLabel],
        componentProperties: { size },
      });

      expect(screen.getByText('Bug')).toHaveAttribute('data-size', size);
    },
  );

  it('accepts Variant and Size as static attributes', async () => {
    await render(`<pr-label variant="success" size="large">Done</pr-label>`, {
      imports: [PrLabel],
    });

    const label = screen.getByText('Done');
    expect(label).toHaveAttribute('data-variant', 'success');
    expect(label).toHaveAttribute('data-size', 'large');
  });

  it('updates the data attributes when the bound Variant changes', async () => {
    const { rerender } = await render(`<pr-label [variant]="variant">Bug</pr-label>`, {
      imports: [PrLabel],
      componentProperties: { variant: 'default' as PrLabelVariant },
    });

    await rerender({ componentProperties: { variant: 'danger' } });

    expect(screen.getByText('Bug')).toHaveAttribute('data-variant', 'danger');
  });

  it('adds no role, so the text is read as part of its surroundings', async () => {
    await render(`<p>Status: <pr-label variant="success">Pass</pr-label></p>`, {
      imports: [PrLabel],
    });

    expect(screen.getByText('Pass')).not.toHaveAttribute('role');
  });
});
