import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PrLink } from 'ngx-primer/link';

describe('PrLink', () => {
  it('keeps the native link role, its href, and its content as the accessible name', async () => {
    await render(`<a prLink href="https://github.com">GitHub</a>`, { imports: [PrLink] });

    const link = screen.getByRole('link', { name: 'GitHub' });
    expect(link).toHaveAttribute('href', 'https://github.com');
    expect(link).toHaveClass('pr-Link');
    expect(link).toHaveAttribute('data-component', 'Link');
  });

  it('is neither muted nor inline by default', async () => {
    await render(`<a prLink href="#">Docs</a>`, { imports: [PrLink] });

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).not.toHaveAttribute('data-muted');
    expect(link).not.toHaveAttribute('data-inline');
  });

  it('exposes muted as a data attribute, also when written as a plain attribute', async () => {
    await render(`<a prLink href="#" muted>Docs</a>`, { imports: [PrLink] });

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('data-muted', 'true');
  });

  it('exposes inline as a data attribute, also when written as a plain attribute', async () => {
    await render(`<p>Read the <a prLink href="#" inline>contributing guide</a> first.</p>`, {
      imports: [PrLink],
    });

    expect(screen.getByRole('link', { name: 'contributing guide' })).toHaveAttribute(
      'data-inline',
      'true',
    );
  });

  it('removes the data attributes again when muted and inline are turned off', async () => {
    const { rerender } = await render(
      `<a prLink href="#" [muted]="muted" [inline]="inline">Docs</a>`,
      { imports: [PrLink], componentProperties: { muted: true, inline: true } },
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('data-muted', 'true');
    expect(link).toHaveAttribute('data-inline', 'true');

    await rerender({ componentProperties: { muted: false, inline: false } });

    expect(link).not.toHaveAttribute('data-muted');
    expect(link).not.toHaveAttribute('data-inline');
  });

  it('can style a native button that looks like a link and keeps its button role', async () => {
    const onClick = vi.fn();
    await render(`<button prLink type="button" (click)="onClick()">Show more</button>`, {
      imports: [PrLink],
      componentProperties: { onClick },
    });

    const button = screen.getByRole('button', { name: 'Show more' });
    expect(button).toHaveClass('pr-Link');
    expect(button).toHaveAttribute('data-component', 'Link');

    await userEvent.setup().click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
