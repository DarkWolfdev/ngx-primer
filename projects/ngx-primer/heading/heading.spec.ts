import { render, screen } from '@testing-library/angular';
import { PrHeading, type PrHeadingVariant } from 'ngx-primer/heading';

describe('PrHeading', () => {
  it.each([1, 2, 3, 4, 5, 6])('keeps the heading role and level of a native h%i', async (level) => {
    await render(`<h${level} prHeading>Repository settings</h${level}>`, { imports: [PrHeading] });

    const heading = screen.getByRole('heading', { level, name: 'Repository settings' });
    expect(heading).toHaveClass('pr-Heading');
    expect(heading).toHaveAttribute('data-component', 'Heading');
  });

  it('sets no Variant when none is given', async () => {
    await render(`<h2 prHeading>Overview</h2>`, { imports: [PrHeading] });

    expect(screen.getByRole('heading', { name: 'Overview' })).not.toHaveAttribute('data-variant');
  });

  it.each<PrHeadingVariant>(['large', 'medium', 'small'])(
    'changes only the look with the %s Variant, not the heading level',
    async (variant) => {
      await render(`<h4 prHeading [variant]="variant">Danger zone</h4>`, {
        imports: [PrHeading],
        componentProperties: { variant },
      });

      const heading = screen.getByRole('heading', { level: 4, name: 'Danger zone' });
      expect(heading).toHaveAttribute('data-variant', variant);
    },
  );

  it('removes the Variant again when the input is cleared', async () => {
    const { rerender } = await render(`<h3 prHeading [variant]="variant">Members</h3>`, {
      imports: [PrHeading],
      componentProperties: { variant: 'small' as PrHeadingVariant | undefined },
    });
    expect(screen.getByRole('heading', { name: 'Members' })).toHaveAttribute(
      'data-variant',
      'small',
    );

    await rerender({ componentProperties: { variant: undefined } });

    expect(screen.getByRole('heading', { name: 'Members' })).not.toHaveAttribute('data-variant');
  });
});
