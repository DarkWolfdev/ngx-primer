import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { providePrimerI18n } from 'ngx-primer/i18n';
import { PrIconButton, type PrButtonSize, type PrButtonVariant } from 'ngx-primer/icon-button';
import { HeartIcon, SearchIcon } from 'ngx-primer/octicons';

const icons = { HeartIcon, SearchIcon };

/** The names of the Octicons rendered in `element`, in DOM order. */
function octicons(element: Element): string[] {
  return Array.from(element.querySelectorAll('svg.octicon')).map((svg) => {
    const name = Array.from(svg.classList).find((c) => c.startsWith('octicon-')) ?? '';
    return name.replace('octicon-', '');
  });
}

describe('PrIconButton', () => {
  it('takes its accessible name from aria-label', async () => {
    await render(`<button prIconButton [icon]="SearchIcon" aria-label="Search"></button>`, {
      imports: [PrIconButton],
      componentProperties: icons,
    });

    const button = screen.getByRole('button', { name: 'Search' });
    expect(button).toHaveAttribute('aria-label', 'Search');
    expect(screen.getByLabelText('Search')).toBe(button);
  });

  it('updates the accessible name when a bound aria-label changes', async () => {
    const { rerender } = await render(
      `<button prIconButton [icon]="HeartIcon" [aria-label]="label"></button>`,
      { imports: [PrIconButton], componentProperties: { ...icons, label: 'Favorite' } },
    );

    await rerender({ componentProperties: { label: 'Unfavorite' }, partialUpdate: true });

    expect(screen.getByRole('button', { name: 'Unfavorite' })).toHaveAttribute(
      'aria-label',
      'Unfavorite',
    );
  });

  it('renders the Octicon as its only content, hidden from screen readers', async () => {
    await render(`<button prIconButton [icon]="SearchIcon" aria-label="Search"></button>`, {
      imports: [PrIconButton],
      componentProperties: icons,
    });

    const button = screen.getByRole('button', { name: 'Search' });
    expect(octicons(button)).toEqual(['search']);
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(button.querySelector('svg')).not.toHaveAttribute('aria-label');
    expect(button).toHaveTextContent('');
  });

  it('shows another Octicon when the bound icon changes', async () => {
    const { rerender } = await render(
      `<button prIconButton [icon]="icon" aria-label="Search"></button>`,
      { imports: [PrIconButton], componentProperties: { icon: SearchIcon } },
    );

    await rerender({ componentProperties: { icon: HeartIcon }, partialUpdate: true });

    expect(octicons(screen.getByRole('button', { name: 'Search' }))).toEqual(['heart']);
  });

  it('is marked as IconButton and shares the Button styles', async () => {
    await render(`<button prIconButton [icon]="SearchIcon" aria-label="Search"></button>`, {
      imports: [PrIconButton],
      componentProperties: icons,
    });

    const button = screen.getByRole('button', { name: 'Search' });
    expect(button).toHaveAttribute('data-component', 'IconButton');
    expect(button).toHaveClass('pr-Button', 'pr-Button-IconButton');
    expect(button).toHaveAttribute('data-no-visuals', 'true');
    expect(button).toHaveAttribute('data-loading', 'false');
  });

  it('renders the default Variant and medium Size when none are set', async () => {
    await render(`<button prIconButton [icon]="SearchIcon" aria-label="Search"></button>`, {
      imports: [PrIconButton],
      componentProperties: icons,
    });

    const button = screen.getByRole('button', { name: 'Search' });
    expect(button).toHaveAttribute('data-variant', 'default');
    expect(button).toHaveAttribute('data-size', 'medium');
  });

  it.each<PrButtonVariant>(['default', 'primary', 'danger', 'invisible'])(
    'exposes the %s Variant as a data attribute',
    async (variant) => {
      await render(
        `<button prIconButton [icon]="SearchIcon" aria-label="Search" [variant]="variant"></button>`,
        { imports: [PrIconButton], componentProperties: { ...icons, variant } },
      );

      expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute(
        'data-variant',
        variant,
      );
    },
  );

  it.each<PrButtonSize>(['small', 'medium', 'large'])(
    'exposes the %s Size as a data attribute',
    async (size) => {
      await render(
        `<button prIconButton [icon]="SearchIcon" aria-label="Search" [size]="size"></button>`,
        { imports: [PrIconButton], componentProperties: { ...icons, size } },
      );

      expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute('data-size', size);
    },
  );

  it('accepts Variant and Size as static attributes', async () => {
    await render(
      `<button prIconButton [icon]="SearchIcon" aria-label="Search" variant="danger" size="small"></button>`,
      { imports: [PrIconButton], componentProperties: icons },
    );

    const button = screen.getByRole('button', { name: 'Search' });
    expect(button).toHaveAttribute('data-variant', 'danger');
    expect(button).toHaveAttribute('data-size', 'small');
  });

  it('exposes the notification indicator on the Octicon or the edge', async () => {
    await render(
      `<button prIconButton [icon]="HeartIcon" aria-label="Favorite" notificationIndicator="icon"></button>
       <button prIconButton [icon]="SearchIcon" aria-label="Search"></button>`,
      { imports: [PrIconButton], componentProperties: icons },
    );

    expect(screen.getByRole('button', { name: 'Favorite' })).toHaveAttribute(
      'data-notification-indicator',
      'icon',
    );
    expect(screen.getByRole('button', { name: 'Search' })).not.toHaveAttribute(
      'data-notification-indicator',
    );
  });

  it('keeps native attributes and behavior: type, disabled, click', async () => {
    const onClick = vi.fn();
    await render(
      `<button prIconButton type="button" [icon]="SearchIcon" aria-label="Search" (click)="onClick()"></button>
       <button prIconButton type="button" disabled [icon]="HeartIcon" aria-label="Favorite" (click)="onClick()"></button>`,
      { imports: [PrIconButton], componentProperties: { ...icons, onClick } },
    );
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(screen.getByRole('button', { name: 'Favorite' }));

    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: 'Favorite' })).toBeDisabled();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('marks an inactive IconButton aria-disabled and keeps it focusable and clickable', async () => {
    const onClick = vi.fn();
    await render(
      `<button prIconButton inactive [icon]="SearchIcon" aria-label="Search" (click)="onClick()"></button>`,
      { imports: [PrIconButton], componentProperties: { ...icons, onClick } },
    );
    const button = screen.getByRole('button', { name: 'Search' });
    const user = userEvent.setup();

    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.tab();
    expect(button).toHaveFocus();
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('keeps the link role, href, and name on a link', async () => {
    await render(`<a prIconButton href="/search" [icon]="SearchIcon" aria-label="Search"></a>`, {
      imports: [PrIconButton],
      componentProperties: icons,
    });

    const link = screen.getByRole('link', { name: 'Search' });
    expect(link).toHaveAttribute('href', '/search');
    expect(link).toHaveAttribute('data-component', 'IconButton');
    expect(link).toHaveClass('pr-Button', 'pr-Button-IconButton');
    expect(octicons(link)).toEqual(['search']);
  });

  describe('loading', () => {
    async function renderLoading(template: string) {
      const onClick = vi.fn();
      const result = await render(template, {
        imports: [PrIconButton],
        componentProperties: { loading: false, onClick, ...icons },
      });
      const setLoading = (loading: boolean) =>
        result.rerender({ componentProperties: { loading }, partialUpdate: true });
      return { onClick, setLoading, user: userEvent.setup() };
    }

    it('replaces the Octicon with a Spinner and keeps focus, name, and aria-label', async () => {
      const { setLoading } = await renderLoading(
        `<button prIconButton [icon]="SearchIcon" aria-label="Search" [loading]="loading"></button>`,
      );
      const button = screen.getByRole('button', { name: 'Search' });
      button.focus();

      await setLoading(true);

      expect(octicons(button)).toEqual([]);
      expect(button.querySelector('pr-spinner')).not.toBeNull();
      expect(button).toHaveAttribute('data-loading', 'true');
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toBeEnabled();
      expect(button).toHaveFocus();
      expect(button).toHaveAccessibleName('Search');
      expect(button).toHaveAttribute('aria-label', 'Search');
      expect(button).not.toHaveAttribute('aria-labelledby');

      await setLoading(false);

      expect(octicons(button)).toEqual(['search']);
      expect(button.querySelector('pr-spinner')).toBeNull();
      expect(button).not.toHaveAttribute('aria-disabled');
      expect(button).toHaveFocus();
    });

    it('is described by the loading announcement while loading', async () => {
      const { setLoading } = await renderLoading(
        `<button prIconButton id="search" [icon]="SearchIcon" aria-label="Search" [loading]="loading"></button>`,
      );
      const button = screen.getByRole('button', { name: 'Search' });

      await setLoading(true);

      expect(button).toHaveAttribute('aria-describedby', 'search-loading-announcement');
      expect(button).toHaveAccessibleDescription('Loading');

      await setLoading(false);

      expect(button).not.toHaveAttribute('aria-describedby');
    });

    it('ignores clicks while loading', async () => {
      const { onClick, setLoading, user } = await renderLoading(
        `<button prIconButton [icon]="SearchIcon" aria-label="Search" [loading]="loading" (click)="onClick()"></button>`,
      );
      const button = screen.getByRole('button', { name: 'Search' });

      await setLoading(true);
      await user.click(button);

      expect(onClick).not.toHaveBeenCalled();

      await setLoading(false);
      await user.click(button);

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('announces the loading state in the polite live region', async () => {
      const { setLoading } = await renderLoading(
        `<button prIconButton [icon]="SearchIcon" aria-label="Search" [loading]="loading" loadingAnnouncement="Searching"></button>`,
      );

      await setLoading(true);

      await vi.waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Searching'));
    });

    it('uses the announcement of providePrimerI18n', async () => {
      await render(
        `<button prIconButton [icon]="SearchIcon" aria-label="Suchen" loading></button>`,
        {
          imports: [PrIconButton],
          componentProperties: icons,
          providers: [providePrimerI18n({ button: { loadingAnnouncement: 'Wird geladen' } })],
        },
      );

      expect(screen.getByRole('button', { name: 'Suchen' })).toHaveAccessibleDescription(
        'Wird geladen',
      );
    });
  });

  it('warns in dev mode when aria-label is empty', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      await render(`<button prIconButton [icon]="SearchIcon" aria-label=" "></button>`, {
        imports: [PrIconButton],
        componentProperties: icons,
      });

      expect(warn).toHaveBeenCalledWith(
        'PrIconButton: `aria-label` is empty, so the IconButton has no accessible name.',
      );
    } finally {
      warn.mockRestore();
    }
  });
});
