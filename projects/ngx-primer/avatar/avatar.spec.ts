import { render, screen } from '@testing-library/angular';
import { PrAvatar } from 'ngx-primer/avatar';

/** The `<pr-avatar>` element: the public styling contract lives on it. */
function avatar(container: Element): HTMLElement {
  const element = container.querySelector<HTMLElement>('pr-avatar');
  if (!element) throw new Error('No <pr-avatar> rendered');
  return element;
}

describe('PrAvatar', () => {
  it('wraps a native image that is named by its alternative text', async () => {
    await render(`<pr-avatar><img src="mona.png" alt="Mona Lisa" /></pr-avatar>`, {
      imports: [PrAvatar],
    });

    const image = screen.getByRole('img', { name: 'Mona Lisa' });
    expect(image).toHaveAttribute('src', 'mona.png');
    expect(image.closest('pr-avatar')).toHaveAttribute('data-component', 'Avatar');
  });

  it('treats an image without alternative text as decorative', async () => {
    await render(`<p><pr-avatar><img src="mona.png" /></pr-avatar> Mona Lisa</p>`, {
      imports: [PrAvatar],
    });

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('presentation')).toHaveAttribute('alt', '');
  });

  it('keeps an empty alternative text', async () => {
    await render(`<pr-avatar><img src="mona.png" alt="" /></pr-avatar>`, { imports: [PrAvatar] });

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('keeps a bound alternative text', async () => {
    const { rerender } = await render(
      `<pr-avatar><img src="mona.png" [alt]="name" /></pr-avatar>`,
      {
        imports: [PrAvatar],
        componentProperties: { name: 'Mona Lisa' },
      },
    );
    expect(screen.getByRole('img', { name: 'Mona Lisa' })).toBeInTheDocument();

    await rerender({ componentProperties: { name: 'Hubot' } });

    expect(screen.getByRole('img', { name: 'Hubot' })).toBeInTheDocument();
  });

  it('is 20 pixels and round by default', async () => {
    const { container } = await render(`<pr-avatar><img src="mona.png" alt="Mona" /></pr-avatar>`, {
      imports: [PrAvatar],
    });

    const element = avatar(container);
    expect(element.style.getPropertyValue('--avatarSize-regular')).toBe('20px');
    expect(element).not.toHaveAttribute('data-square');
    expect(element).not.toHaveAttribute('data-responsive');
  });

  it.each([
    ['a number', `[size]="40"`],
    ['a static attribute', `size="40"`],
  ])('takes the size in pixels as %s', async (_, binding) => {
    const { container } = await render(
      `<pr-avatar ${binding}><img src="mona.png" alt="Mona" /></pr-avatar>`,
      {
        imports: [PrAvatar],
      },
    );

    expect(avatar(container).style.getPropertyValue('--avatarSize-regular')).toBe('40px');
  });

  it('takes a size per viewport range', async () => {
    const { container } = await render(
      `<pr-avatar [size]="{ narrow: 16, regular: 32, wide: 64 }"><img src="mona.png" alt="Mona" /></pr-avatar>`,
      { imports: [PrAvatar] },
    );

    const element = avatar(container);
    expect(element).toHaveAttribute('data-responsive', '');
    expect(element.style.getPropertyValue('--avatarSize-narrow')).toBe('16px');
    expect(element.style.getPropertyValue('--avatarSize-regular')).toBe('32px');
    expect(element.style.getPropertyValue('--avatarSize-wide')).toBe('64px');
  });

  it('updates the size when the bound value changes', async () => {
    const { container, rerender } = await render(
      `<pr-avatar [size]="size"><img src="mona.png" alt="Mona" /></pr-avatar>`,
      { imports: [PrAvatar], componentProperties: { size: 20 } },
    );

    await rerender({ componentProperties: { size: 48 } });

    expect(avatar(container).style.getPropertyValue('--avatarSize-regular')).toBe('48px');
  });

  it.each([
    ['a static attribute', `square`],
    ['a binding', `[square]="true"`],
  ])('becomes square with %s', async (_, binding) => {
    const { container } = await render(
      `<pr-avatar ${binding}><img src="org.png" alt="Primer" /></pr-avatar>`,
      {
        imports: [PrAvatar],
      },
    );

    expect(avatar(container)).toHaveAttribute('data-square', '');
  });

  it('keeps styles the app sets on the element', async () => {
    const { container } = await render(
      `<pr-avatar style="margin-right: 4px"><img src="mona.png" alt="Mona" /></pr-avatar>`,
      { imports: [PrAvatar] },
    );

    const element = avatar(container);
    expect(element.style.getPropertyValue('margin-right')).toBe('4px');
    expect(element.style.getPropertyValue('--avatarSize-regular')).toBe('20px');
  });
});
