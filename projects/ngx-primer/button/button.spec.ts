import { PLATFORM_ID } from '@angular/core';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PrButton, type PrButtonVariant } from 'ngx-primer/button';
import { providePrimerI18n } from 'ngx-primer/i18n';
import { CheckIcon, SearchIcon, TriangleDownIcon } from 'ngx-primer/octicons';

const icons = { CheckIcon, SearchIcon, TriangleDownIcon };

/** The names of the Octicons rendered in `element`, in DOM order. */
function octicons(element: Element): string[] {
  return Array.from(element.querySelectorAll('svg.octicon')).map((svg) => {
    const name = Array.from(svg.classList).find((c) => c.startsWith('octicon-')) ?? '';
    return name.replace('octicon-', '');
  });
}

/** The `data-component` of every slot of `button` that holds a Spinner, in DOM order. */
function spinnerSlots(button: Element): (string | null | undefined)[] {
  return Array.from(button.querySelectorAll('pr-spinner')).map((spinner) =>
    spinner.parentElement?.getAttribute('data-component'),
  );
}

/** The shared polite live region (created by the first Button in the browser). */
function liveRegion(): HTMLElement {
  return screen.getByRole('status');
}

describe('PrButton', () => {
  it('keeps the native button role and uses its content as the accessible name', async () => {
    await render(`<button prButton>Save changes</button>`, { imports: [PrButton] });

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  });

  it('renders the default Variant and medium Size when none are set', async () => {
    await render(`<button prButton>Save</button>`, { imports: [PrButton] });

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-variant', 'default');
    expect(button).toHaveAttribute('data-size', 'medium');
  });

  it.each<PrButtonVariant>(['default', 'primary', 'danger', 'invisible', 'link'])(
    'exposes the %s Variant as a data attribute',
    async (variant) => {
      await render(`<button prButton [variant]="variant">Save</button>`, {
        imports: [PrButton],
        componentProperties: { variant },
      });

      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-variant', variant);
    },
  );

  it.each(['small', 'medium', 'large'])('exposes the %s Size as a data attribute', async (size) => {
    await render(`<button prButton [size]="size">Save</button>`, {
      imports: [PrButton],
      componentProperties: { size },
    });

    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-size', size);
  });

  it('accepts Variant and Size as static attributes', async () => {
    await render(`<button prButton variant="primary" size="small">Save</button>`, {
      imports: [PrButton],
    });

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveAttribute('data-size', 'small');
  });

  it('updates the data attributes when the bound Variant changes', async () => {
    const { rerender } = await render(`<button prButton [variant]="variant">Save</button>`, {
      imports: [PrButton],
      componentProperties: { variant: 'default' as PrButtonVariant },
    });

    await rerender({ componentProperties: { variant: 'danger' } });

    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-variant', 'danger');
  });

  it('keeps native attributes such as type and aria-describedby', async () => {
    await render(
      `<button prButton type="button" aria-describedby="hint">Save</button><p id="hint">Saves the draft</p>`,
      { imports: [PrButton] },
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAccessibleDescription('Saves the draft');
  });

  describe('in a form', () => {
    const template = `
      <form (submit)="onSubmit($event)">
        <button prButton variant="primary">Submit</button>
        <button prButton type="button">Cancel</button>
        <button prButton disabled>Disabled submit</button>
      </form>
    `;

    async function renderForm() {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      await render(template, { imports: [PrButton], componentProperties: { onSubmit } });
      return { onSubmit, user: userEvent.setup() };
    }

    it('submits the form like a native submit button', async () => {
      const { onSubmit, user } = await renderForm();

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('submits the form on Enter in the keyboard', async () => {
      const { onSubmit, user } = await renderForm();

      screen.getByRole('button', { name: 'Submit' }).focus();
      await user.keyboard('{Enter}');

      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('does not submit the form with type="button"', async () => {
      const { onSubmit, user } = await renderForm();

      await user.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('stays natively disabled and does not submit', async () => {
      const { onSubmit, user } = await renderForm();

      const button = screen.getByRole('button', { name: 'Disabled submit' });
      expect(button).toBeDisabled();
      await user.click(button);

      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('visuals', () => {
    it('renders the Leading Visual before and the Trailing Visual after the label, hidden from screen readers', async () => {
      await render(
        `<button prButton [leadingVisual]="SearchIcon" [trailingVisual]="CheckIcon">Search</button>`,
        { imports: [PrButton], componentProperties: icons },
      );

      const button = screen.getByRole('button', { name: 'Search' });
      expect(octicons(button)).toEqual(['search', 'check']);
      const [leading, trailing] = Array.from(button.querySelectorAll('svg'));
      expect(leading).toHaveAttribute('aria-hidden', 'true');
      expect(trailing).toHaveAttribute('aria-hidden', 'true');
      const label = screen.getByText('Search');
      expect(leading.compareDocumentPosition(label)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      expect(trailing.compareDocumentPosition(label)).toBe(Node.DOCUMENT_POSITION_PRECEDING);
    });

    it('renders the Trailing Action last, after the Trailing Visual', async () => {
      await render(
        `<button prButton [trailingVisual]="CheckIcon" [trailingAction]="TriangleDownIcon" aria-haspopup="true">Options</button>`,
        { imports: [PrButton], componentProperties: icons },
      );

      const button = screen.getByRole('button', { name: 'Options' });
      expect(octicons(button)).toEqual(['check', 'triangle-down']);
      expect(button.lastElementChild).toHaveAttribute('data-component', 'trailingAction');
    });

    it('marks a Button without visuals with data-no-visuals', async () => {
      const { rerender } = await render(
        `<button prButton [leadingVisual]="leadingVisual">Save</button>`,
        { imports: [PrButton], componentProperties: { leadingVisual: undefined as unknown } },
      );
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('data-no-visuals', 'true');

      await rerender({ componentProperties: { leadingVisual: CheckIcon } });

      expect(button).not.toHaveAttribute('data-no-visuals');
    });
  });

  describe('Counter', () => {
    it('shows the count after the label, read in parentheses', async () => {
      await render(`<button prButton [count]="12">Issues</button>`, { imports: [PrButton] });

      const button = screen.getByRole('button', { name: 'Issues (12)' });
      expect(button).toHaveAttribute('data-has-count', 'true');
      expect(button.querySelector('[data-component="ButtonCounter"]')).toHaveTextContent('12');
    });

    it('is not a visual: the Button keeps data-no-visuals', async () => {
      await render(`<button prButton count="5k">Stars</button>`, { imports: [PrButton] });

      expect(screen.getByRole('button', { name: 'Stars (5k)' })).toHaveAttribute(
        'data-no-visuals',
        'true',
      );
    });

    it('gives way to a Trailing Visual', async () => {
      await render(`<button prButton [count]="3" [trailingVisual]="CheckIcon">Checks</button>`, {
        imports: [PrButton],
        componentProperties: icons,
      });

      const button = screen.getByRole('button', { name: 'Checks' });
      expect(button.querySelector('[data-component="ButtonCounter"]')).toBeNull();
      expect(octicons(button)).toEqual(['check']);
    });
  });

  describe('layout options', () => {
    it('exposes block, inactive, labelWrap, alignContent, and the notification indicator', async () => {
      await render(
        `<button prButton block inactive labelWrap alignContent="start" notificationIndicator="button">New</button>`,
        { imports: [PrButton] },
      );

      const button = screen.getByRole('button', { name: 'New' });
      expect(button).toHaveAttribute('data-block', 'block');
      expect(button).toHaveAttribute('data-inactive', 'true');
      expect(button).toHaveAttribute('data-label-wrap', 'true');
      expect(button).toHaveAttribute('data-notification-indicator', 'button');
      expect(button.querySelector('[data-component="buttonContent"]')).toHaveAttribute(
        'data-align',
        'start',
      );
    });

    it('leaves the options off by default', async () => {
      await render(`<button prButton>New</button>`, { imports: [PrButton] });

      const button = screen.getByRole('button', { name: 'New' });
      for (const attribute of [
        'data-block',
        'data-inactive',
        'data-label-wrap',
        'data-notification-indicator',
        'data-has-count',
        'aria-disabled',
        'aria-describedby',
        'aria-labelledby',
      ]) {
        expect(button).not.toHaveAttribute(attribute);
      }
      expect(button).toHaveAttribute('data-loading', 'false');
      expect(button.querySelector('[data-component="buttonContent"]')).toHaveAttribute(
        'data-align',
        'center',
      );
    });

    it('stays interactive while inactive', async () => {
      const onClick = vi.fn();
      await render(`<button prButton inactive (click)="onClick()">Merge</button>`, {
        imports: [PrButton],
        componentProperties: { onClick },
      });

      await userEvent.setup().click(screen.getByRole('button', { name: 'Merge' }));

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('tells screen readers that an inactive Button is unavailable, and keeps it focusable', async () => {
      const { rerender } = await render(`<button prButton [inactive]="inactive">Merge</button>`, {
        imports: [PrButton],
        componentProperties: { inactive: true },
      });
      const button = screen.getByRole('button', { name: 'Merge' });

      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).not.toBeDisabled();
      await userEvent.setup().tab();
      expect(button).toHaveFocus();

      await rerender({ componentProperties: { inactive: false } });
      expect(button).not.toHaveAttribute('aria-disabled');
    });
  });

  describe('on a link', () => {
    it('keeps the link role, href, and name', async () => {
      await render(
        `<a prButton href="/issues/new" variant="primary" [leadingVisual]="CheckIcon">New issue</a>`,
        { imports: [PrButton], componentProperties: icons },
      );

      const link = screen.getByRole('link', { name: 'New issue' });
      expect(link).toHaveAttribute('href', '/issues/new');
      expect(link).toHaveClass('pr-Button');
      expect(link).toHaveAttribute('data-component', 'LinkButton');
      expect(link).toHaveAttribute('data-variant', 'primary');
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('marks a native button as Button', async () => {
      await render(`<button prButton>Save</button>`, { imports: [PrButton] });

      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
        'data-component',
        'Button',
      );
    });
  });

  describe('loading', () => {
    async function renderLoading(template: string, properties: Record<string, unknown> = {}) {
      const onClick = vi.fn();
      const result = await render(template, {
        imports: [PrButton],
        componentProperties: { loading: false, onClick, ...icons, ...properties },
      });
      const setLoading = (loading: boolean) =>
        result.rerender({ componentProperties: { loading }, partialUpdate: true });
      return { onClick, setLoading, user: userEvent.setup() };
    }

    it('stays focusable: aria-disabled instead of disabled, and focus stays on it', async () => {
      const { setLoading } = await renderLoading(
        `<button prButton [loading]="loading">Save</button>`,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      button.focus();

      await setLoading(true);

      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveAttribute('data-loading', 'true');
      expect(button).toBeEnabled();
      expect(button).toHaveFocus();

      await setLoading(false);

      expect(button).not.toHaveAttribute('aria-disabled');
      expect(button).toHaveAttribute('data-loading', 'false');
      expect(button).toHaveFocus();
    });

    it('keeps an aria-disabled from the template while not loading', async () => {
      await renderLoading(
        `<button prButton aria-disabled="true" [loading]="loading">Save</button>`,
      );

      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true');
    });

    it('ignores clicks and keyboard activation while loading', async () => {
      const { onClick, setLoading, user } = await renderLoading(
        `<button prButton [loading]="loading" (click)="onClick()">Save</button>`,
      );
      const button = screen.getByRole('button', { name: 'Save' });

      await setLoading(true);
      await user.click(button);
      await user.click(screen.getByText('Save'));
      button.focus();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      expect(onClick).not.toHaveBeenCalled();

      await setLoading(false);
      await user.click(button);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not submit its form while loading', async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      const { setLoading, user } = await renderLoading(
        `<form (submit)="onSubmit($event)"><button prButton [loading]="loading">Submit</button></form>`,
        { onSubmit },
      );
      const button = screen.getByRole('button', { name: 'Submit' });

      await setLoading(true);
      await user.click(button);
      expect(onSubmit).not.toHaveBeenCalled();

      await setLoading(false);
      await user.click(button);
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('does not follow its link while loading', async () => {
      const { setLoading, user } = await renderLoading(
        `<a prButton href="#next" [loading]="loading">Next</a>`,
      );
      const link = screen.getByRole('link', { name: 'Next' });
      const seen: boolean[] = [];
      const record = (event: Event) => {
        seen.push(event.defaultPrevented);
        event.preventDefault();
      };
      document.addEventListener('click', record);

      await setLoading(true);
      await user.click(link);
      await setLoading(false);
      await user.click(link);
      document.removeEventListener('click', record);

      // The click while loading is stopped (and its navigation prevented) before it bubbles to
      // the document; the click after loading arrives untouched.
      expect(seen).toEqual([false]);
    });

    it('keeps its accessible name and is described by the loading announcement', async () => {
      const { setLoading } = await renderLoading(
        `<button prButton [loading]="loading" [leadingVisual]="CheckIcon" aria-describedby="hint">Save</button>
         <p id="hint">Saves the draft</p>`,
      );
      const button = screen.getByRole('button', { name: 'Save' });

      await setLoading(true);

      expect(button).toHaveAccessibleName('Save');
      expect(button).toHaveAccessibleDescription('Loading Saves the draft');

      await setLoading(false);

      expect(button).toHaveAccessibleName('Save');
      expect(button).toHaveAccessibleDescription('Saves the draft');
      expect(button).not.toHaveAttribute('aria-labelledby');
    });

    it('bases the ids on the id attribute', async () => {
      await renderLoading(`<button prButton id="save" loading>Save</button>`);

      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('aria-describedby', 'save-loading-announcement');
      expect(button).toHaveAttribute('aria-labelledby', 'save-label');
    });

    it.each([
      ['no visuals', '', ['loadingSpinner'], []],
      [
        'a Leading Visual',
        '[leadingVisual]="SearchIcon" [trailingVisual]="CheckIcon"',
        ['leadingVisual'],
        ['check'],
      ],
      [
        'a Trailing Visual',
        '[trailingVisual]="CheckIcon" [trailingAction]="TriangleDownIcon"',
        ['trailingVisual'],
        ['triangle-down'],
      ],
      ['a Counter', '[count]="4"', ['trailingVisual'], []],
      ['a Trailing Action', '[trailingAction]="TriangleDownIcon"', ['trailingAction'], []],
      [
        'a Counter and a Trailing Action',
        '[count]="4" [trailingAction]="TriangleDownIcon"',
        ['trailingVisual', 'trailingAction'],
        [],
      ],
    ])('with %s, shows the Spinner where Primer React does', async (_, bindings, slots, rest) => {
      await renderLoading(`<button prButton loading ${bindings}>Save</button>`);

      const button = screen.getByRole('button', { name: 'Save' });
      expect(spinnerSlots(button)).toEqual(slots);
      expect(octicons(button)).toEqual(rest);
    });

    it('shows no Spinner when not loading', async () => {
      await renderLoading(
        `<button prButton [loading]="loading" [leadingVisual]="SearchIcon">Find</button>`,
      );

      expect(spinnerSlots(screen.getByRole('button', { name: 'Find' }))).toEqual([]);
    });

    it('announces the loading state in a polite live region, and empties it when done', async () => {
      const { setLoading } = await renderLoading(
        `<button prButton [loading]="loading">Save</button>`,
      );
      await vi.waitFor(() => expect(liveRegion()).toHaveAttribute('aria-live', 'polite'));
      expect(liveRegion()).toBeEmptyDOMElement();

      await setLoading(true);

      await vi.waitFor(() => expect(liveRegion()).toHaveTextContent('Loading'));

      await setLoading(false);

      // The region is touched after rendering (browser-only render hook), not during it.
      await vi.waitFor(() => expect(liveRegion()).toBeEmptyDOMElement());
    });

    it('does not announce a Button that is already loading when it appears', async () => {
      await renderLoading(`<button prButton loading>Save</button>`);

      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(liveRegion()).toBeEmptyDOMElement();
    });

    it('uses the announcement of providePrimerI18n', async () => {
      const { rerender } = await render(`<button prButton [loading]="loading">Save</button>`, {
        imports: [PrButton],
        componentProperties: { loading: false },
        providers: [providePrimerI18n({ button: { loadingAnnouncement: 'Wird gespeichert' } })],
      });

      await rerender({ componentProperties: { loading: true }, partialUpdate: true });

      expect(screen.getByRole('button', { name: 'Save' })).toHaveAccessibleDescription(
        'Wird gespeichert',
      );
      await vi.waitFor(() => expect(liveRegion()).toHaveTextContent('Wird gespeichert'));
    });

    it('prefers its own loadingAnnouncement', async () => {
      const { setLoading } = await renderLoading(
        `<button prButton [loading]="loading" loadingAnnouncement="Saving profile">Save</button>`,
      );

      await setLoading(true);

      expect(screen.getByRole('button', { name: 'Save' })).toHaveAccessibleDescription(
        'Saving profile',
      );
      await vi.waitFor(() => expect(liveRegion()).toHaveTextContent('Saving profile'));
    });

    it('adds no live region during server rendering', async () => {
      await render(`<button prButton loading>Save</button>`, {
        imports: [PrButton],
        providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
      });

      expect(screen.queryByRole('status')).toBeNull();
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true');
    });
  });
});
