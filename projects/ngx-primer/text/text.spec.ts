import { render, screen } from '@testing-library/angular';
import { PrText, type PrTextSize, type PrTextWeight, type PrTextWhiteSpace } from 'ngx-primer/text';

describe('PrText', () => {
  it('styles the native element it is applied to and keeps its content', async () => {
    await render(`<p prText>Body copy</p>`, { imports: [PrText] });

    const paragraph = screen.getByRole('paragraph');
    expect(paragraph).toHaveTextContent('Body copy');
    expect(paragraph).toHaveClass('pr-Text');
    expect(paragraph).toHaveAttribute('data-component', 'Text');
  });

  it('works on inline elements such as span', async () => {
    await render(`<span prText>Inline copy</span>`, { imports: [PrText] });

    const span = screen.getByText('Inline copy');
    expect(span.tagName).toBe('SPAN');
    expect(span).toHaveClass('pr-Text');
  });

  it('sets no Size, weight, or white-space when none are given, so the element inherits them', async () => {
    await render(`<span prText>Inherited</span>`, { imports: [PrText] });

    const span = screen.getByText('Inherited');
    expect(span).not.toHaveAttribute('data-size');
    expect(span).not.toHaveAttribute('data-weight');
    expect(span).not.toHaveAttribute('data-white-space');
  });

  it.each<PrTextSize>(['small', 'medium', 'large'])(
    'exposes the %s Size as a data attribute',
    async (size) => {
      await render(`<span prText [size]="size">Sized</span>`, {
        imports: [PrText],
        componentProperties: { size },
      });

      expect(screen.getByText('Sized')).toHaveAttribute('data-size', size);
    },
  );

  it.each<PrTextWeight>(['light', 'normal', 'medium', 'semibold'])(
    'exposes the %s weight as a data attribute',
    async (weight) => {
      await render(`<span prText [weight]="weight">Weighted</span>`, {
        imports: [PrText],
        componentProperties: { weight },
      });

      expect(screen.getByText('Weighted')).toHaveAttribute('data-weight', weight);
    },
  );

  it.each<PrTextWhiteSpace>(['pre', 'normal', 'nowrap', 'pre-wrap', 'pre-line'])(
    'exposes the %s white-space as a data attribute',
    async (whiteSpace) => {
      await render(`<span prText [whiteSpace]="whiteSpace">Spaced</span>`, {
        imports: [PrText],
        componentProperties: { whiteSpace },
      });

      expect(screen.getByText('Spaced')).toHaveAttribute('data-white-space', whiteSpace);
    },
  );

  it('removes the data attribute again when the input is cleared', async () => {
    const { rerender } = await render(`<span prText [size]="size">Sized</span>`, {
      imports: [PrText],
      componentProperties: { size: 'large' as PrTextSize | undefined },
    });
    expect(screen.getByText('Sized')).toHaveAttribute('data-size', 'large');

    await rerender({ componentProperties: { size: undefined } });

    expect(screen.getByText('Sized')).not.toHaveAttribute('data-size');
  });
});
