import { render, screen } from '@testing-library/angular';
import {
  AlertFillIcon,
  CheckIcon,
  LogoGithubIcon,
  NoEntryFillIcon,
  PrOcticon,
  type PrOcticonData,
  type PrOcticonSize,
} from 'ngx-primer/octicons';

/** The rendered `<svg>` of the only Octicon in the test. */
function svg(container: Element): SVGSVGElement {
  const element = container.querySelector('svg');
  if (!element) throw new Error('No <svg> rendered');
  return element;
}

describe('icon constants', () => {
  it('carry the Octicon name and every natural height with width and path data', () => {
    expect(CheckIcon.name).toBe('check');
    expect(Object.keys(CheckIcon.heights)).toEqual(['16', '24']);
    expect(CheckIcon.heights[16].width).toBe(16);
    expect(CheckIcon.heights[16].paths[0].d).toMatch(/^M/);
    expect(LogoGithubIcon.heights[16].width).toBe(49);
  });
});

describe('PrOcticon', () => {
  describe('without a label', () => {
    it('is hidden from assistive technology', async () => {
      const { container } = await render(`<pr-octicon [icon]="icon" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: CheckIcon },
      });

      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(svg(container)).toHaveAttribute('aria-hidden', 'true');
      expect(svg(container)).not.toHaveAttribute('role');
      expect(svg(container)).toHaveAttribute('focusable', 'false');
    });

    it('treats an empty label as no label', async () => {
      const { container } = await render(`<pr-octicon [icon]="icon" aria-label="" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: CheckIcon },
      });

      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(svg(container)).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('with a label', () => {
    it('is an image named by the label', async () => {
      const { container } = await render(`<pr-octicon [icon]="icon" aria-label="Done" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: CheckIcon },
      });

      const image = screen.getByRole('img', { name: 'Done' });
      expect(image).toBe(svg(container));
      expect(image).not.toHaveAttribute('aria-hidden');
      // Only the <svg> carries the name, not the host element around it.
      expect(container.querySelector('pr-octicon')).not.toHaveAttribute('aria-label');
    });

    it('follows label changes', async () => {
      const { rerender } = await render(`<pr-octicon [icon]="icon" [aria-label]="label" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: CheckIcon, label: 'Done' as string | undefined },
      });
      expect(screen.getByRole('img', { name: 'Done' })).toBeInTheDocument();

      await rerender({ componentProperties: { icon: CheckIcon, label: 'Complete' } });
      expect(screen.getByRole('img', { name: 'Complete' })).toBeInTheDocument();

      await rerender({ componentProperties: { icon: CheckIcon, label: undefined } });
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });
  });

  it('paints with the text color', async () => {
    const { container } = await render(`<pr-octicon [icon]="icon" />`, {
      imports: [PrOcticon],
      componentProperties: { icon: CheckIcon },
    });

    expect(svg(container)).toHaveAttribute('fill', 'currentColor');
  });

  it('marks the svg like Primer React does', async () => {
    const { container } = await render(`<pr-octicon [icon]="icon" />`, {
      imports: [PrOcticon],
      componentProperties: { icon: AlertFillIcon },
    });

    expect(svg(container)).toHaveAttribute('data-component', 'Octicon');
    expect(svg(container)).toHaveClass('octicon', 'octicon-alert-fill');
  });

  describe('Size and natural height', () => {
    it('renders 16px from the 16px path data by default', async () => {
      const { container } = await render(`<pr-octicon [icon]="icon" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: CheckIcon },
      });

      expectRendered(svg(container), CheckIcon, { size: 16, natural: 16 });
    });

    it.each<[PrOcticonSize, number, number]>([
      ['small', 16, 16],
      ['medium', 32, 24],
      ['large', 64, 24],
      [20, 20, 16],
      [24, 24, 24],
      [48, 48, 24],
    ])(
      'uses the largest natural height that fits: size %s renders %ipx from %ipx',
      async (size, rendered, natural) => {
        const { container } = await render(`<pr-octicon [icon]="icon" [size]="size" />`, {
          imports: [PrOcticon],
          componentProperties: { icon: CheckIcon, size },
        });

        expectRendered(svg(container), CheckIcon, { size: rendered, natural });
      },
    );

    it('falls back to the smallest natural height when none fits', async () => {
      const { container } = await render(`<pr-octicon [icon]="icon" [size]="12" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: CheckIcon },
      });

      expectRendered(svg(container), CheckIcon, { size: 12, natural: 16 });
    });

    it('uses a 12px natural height where the Octicon has one', async () => {
      const { container } = await render(`<pr-octicon [icon]="icon" [size]="12" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: AlertFillIcon },
      });

      expectRendered(svg(container), AlertFillIcon, { size: 12, natural: 12 });
    });

    it('scales an Octicon that only has one natural height', async () => {
      const { container } = await render(`<pr-octicon [icon]="icon" size="medium" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: NoEntryFillIcon },
      });

      expectRendered(svg(container), NoEntryFillIcon, { size: 32, natural: 12 });
    });

    it('keeps the aspect ratio of a wide Octicon', async () => {
      const { container } = await render(`<pr-octicon [icon]="icon" [size]="32" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: LogoGithubIcon },
      });

      const element = svg(container);
      expect(element).toHaveAttribute('viewBox', '0 0 74 24');
      expect(element).toHaveAttribute('height', '32');
      expect(Number(element.getAttribute('width'))).toBeCloseTo((32 * 74) / 24);
    });

    it('switches path data when the Size changes', async () => {
      const { container, rerender } = await render(`<pr-octicon [icon]="icon" [size]="size" />`, {
        imports: [PrOcticon],
        componentProperties: { icon: CheckIcon, size: 16 as PrOcticonSize },
      });
      await rerender({ componentProperties: { icon: CheckIcon, size: 'large' } });

      expectRendered(svg(container), CheckIcon, { size: 64, natural: 24 });
    });
  });

  it('renders every path with its fill rule', async () => {
    const { container } = await render(`<pr-octicon [icon]="icon" />`, {
      imports: [PrOcticon],
      componentProperties: { icon: LogoGithubIcon },
    });

    const expected = LogoGithubIcon.heights[16].paths;
    const paths = [...svg(container).querySelectorAll('path')];
    expect(paths.map((path) => path.getAttribute('d'))).toEqual(expected.map((path) => path.d));
    expect(paths.map((path) => path.getAttribute('fill-rule'))).toEqual(
      expected.map((path) => path.fillRule ?? null),
    );
  });

  it('switches to another Octicon', async () => {
    const { container, rerender } = await render(`<pr-octicon [icon]="icon" />`, {
      imports: [PrOcticon],
      componentProperties: { icon: CheckIcon as PrOcticonData },
    });
    await rerender({ componentProperties: { icon: AlertFillIcon } });

    expect(svg(container)).toHaveClass('octicon-alert-fill');
    expect(svg(container).querySelector('path')).toHaveAttribute(
      'd',
      AlertFillIcon.heights[16].paths[0].d,
    );
  });

  it('aligns with the bottom of the text by default', async () => {
    const { container } = await render(`<pr-octicon [icon]="icon" />`, {
      imports: [PrOcticon],
      componentProperties: { icon: CheckIcon },
    });

    expect(svg(container).style.verticalAlign).toBe('text-bottom');
  });

  it('takes another vertical alignment', async () => {
    const { container } = await render(`<pr-octicon [icon]="icon" verticalAlign="middle" />`, {
      imports: [PrOcticon],
      componentProperties: { icon: CheckIcon },
    });

    expect(svg(container).style.verticalAlign).toBe('middle');
  });
});

function expectRendered(
  element: SVGSVGElement,
  icon: PrOcticonData,
  { size, natural }: { size: number; natural: number },
): void {
  const shape = icon.heights[natural];
  expect(element).toHaveAttribute('height', String(size));
  expect(element).toHaveAttribute('width', String((size * shape.width) / natural));
  expect(element).toHaveAttribute('viewBox', `0 0 ${shape.width} ${natural}`);
  expect([...element.querySelectorAll('path')].map((path) => path.getAttribute('d'))).toEqual(
    shape.paths.map((path) => path.d),
  );
}
