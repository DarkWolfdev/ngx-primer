import { PLATFORM_ID } from '@angular/core';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import {
  PrBanner,
  PrBannerDescription,
  PrBannerPrimaryAction,
  PrBannerSecondaryAction,
  PrBannerTitle,
  type PrBannerVariant,
} from 'ngx-primer/banner';
import { PrButton } from 'ngx-primer/button';
import { providePrimerI18n } from 'ngx-primer/i18n';
import { PR_LIVE_REGION_DELAY_MS } from 'ngx-primer/internal';
import { CopilotIcon, GitPullRequestIcon } from 'ngx-primer/octicons';

const PARTS = [
  PrBanner,
  PrBannerTitle,
  PrBannerDescription,
  PrBannerPrimaryAction,
  PrBannerSecondaryAction,
  PrButton,
];

/** The names of the Octicons rendered in `element`, in DOM order. */
function octicons(element: Element): string[] {
  return Array.from(element.querySelectorAll('svg.octicon')).map((svg) => {
    const name = Array.from(svg.classList).find((c) => c.startsWith('octicon-')) ?? '';
    return name.replace('octicon-', '');
  });
}

/** The Octicon in the Banner's icon box. */
function variantIcon(region: Element): string[] {
  const box = region.querySelector('[data-component="Banner.Icon"]');
  if (!box) throw new Error('no Banner.Icon');
  return octicons(box);
}

describe('PrBanner', () => {
  describe('region and title', () => {
    it('is a region landmark named by its title, which is an h2', async () => {
      await render(`<pr-banner title="Maintenance tonight" />`, { imports: PARTS });

      const region = screen.getByRole('region', { name: 'Maintenance tonight' });
      const heading = screen.getByRole('heading', { level: 2, name: 'Maintenance tonight' });
      expect(region).toContainElement(heading);
      expect(region).toHaveAttribute('aria-labelledby', heading.id);
      expect(region).not.toHaveAttribute('aria-label');
      expect(heading.id).toMatch(/^pr-banner-\d+-title$/);
    });

    it('gives every Banner its own title id', async () => {
      await render(`<pr-banner title="One" /><pr-banner title="Two" />`, { imports: PARTS });

      const one = screen.getByRole('heading', { name: 'One' });
      const two = screen.getByRole('heading', { name: 'Two' });
      expect(one.id).not.toBe(two.id);
      expect(screen.getByRole('region', { name: 'Two' })).toHaveAttribute(
        'aria-labelledby',
        two.id,
      );
    });

    it('does not keep the title as a native tooltip on the region', async () => {
      await render(`<pr-banner title="Maintenance tonight" />`, { imports: PARTS });

      expect(screen.getByRole('region')).not.toHaveAttribute('title');
    });

    it('can be focused by the app, but is not in the tab order', async () => {
      await render(`<pr-banner title="Saved" />`, { imports: PARTS });

      const region = screen.getByRole('region', { name: 'Saved' });
      expect(region).toHaveAttribute('tabindex', '-1');
      region.focus();
      expect(region).toHaveFocus();
    });

    it('updates its name when the bound title changes', async () => {
      const { rerender } = await render(`<pr-banner [title]="title" />`, {
        imports: PARTS,
        componentProperties: { title: 'Saving' },
      });

      await rerender({ componentProperties: { title: 'Saved' }, partialUpdate: true });

      expect(screen.getByRole('region', { name: 'Saved' })).toBeInTheDocument();
    });

    it('lets aria-label replace the title as the name', async () => {
      await render(`<pr-banner title="Info" aria-label="Pane level banner" />`, {
        imports: PARTS,
      });

      const region = screen.getByRole('region', { name: 'Pane level banner' });
      expect(region).toHaveAttribute('aria-label', 'Pane level banner');
      expect(region).not.toHaveAttribute('aria-labelledby');
    });

    it('prefers aria-labelledby over aria-label and never sets both', async () => {
      await render(
        `<p id="outside">Outside name</p>
         <pr-banner title="Info" aria-label="Ignored" aria-labelledby="outside" />`,
        { imports: PARTS },
      );

      const region = screen.getByRole('region', { name: 'Outside name' });
      expect(region).toHaveAttribute('aria-labelledby', 'outside');
      expect(region).not.toHaveAttribute('aria-label');
    });

    it('keeps a hidden title in the accessibility tree', async () => {
      await render(`<pr-banner title="Warning" hideTitle description="Check your settings." />`, {
        imports: PARTS,
      });

      const heading = screen.getByRole('heading', { level: 2, name: 'Warning' });
      expect(heading).toHaveClass('pr-VisuallyHidden');
      const region = screen.getByRole('region', { name: 'Warning' });
      expect(region).toHaveAttribute('data-title-hidden', '');
    });

    it('takes a projected prBannerTitle at any heading level as its name', async () => {
      await render(
        `<pr-banner><h3 prBannerTitle>Billing</h3></pr-banner>
         <pr-banner><h6 prBannerTitle id="own-id">Usage</h6></pr-banner>`,
        { imports: PARTS },
      );

      const billing = screen.getByRole('heading', { level: 3, name: 'Billing' });
      expect(billing.id).toMatch(/^pr-banner-\d+-title$/);
      expect(screen.getByRole('region', { name: 'Billing' })).toHaveAttribute(
        'aria-labelledby',
        billing.id,
      );
      expect(billing).toHaveAttribute('data-component', 'Banner.Title');

      const usage = screen.getByRole('heading', { level: 6, name: 'Usage' });
      expect(usage).toHaveAttribute('id', 'own-id');
      expect(screen.getByRole('region', { name: 'Usage' })).toHaveAttribute(
        'aria-labelledby',
        'own-id',
      );
    });

    it('fails in development without a title', async () => {
      await expect(
        render(`<pr-banner description="No title" />`, { imports: PARTS }),
      ).rejects.toThrow(/title/);
    });
  });

  describe('description', () => {
    it('shows the description inside the region, after the title', async () => {
      await render(
        `<pr-banner title="Info" description="Two-factor authentication is now required." />`,
        { imports: PARTS },
      );

      const region = screen.getByRole('region', { name: 'Info' });
      const description = screen.getByText('Two-factor authentication is now required.');
      expect(region).toContainElement(description);
      expect(description).toHaveAttribute('data-component', 'Banner.Description');
      const heading = screen.getByRole('heading', { name: 'Info' });
      expect(
        heading.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('renders no description element without a description', async () => {
      const { container } = await render(`<pr-banner title="Info" />`, { imports: PARTS });

      expect(container.querySelector('[data-component="Banner.Description"]')).toBeNull();
    });

    it('takes rich content in pr-banner-description', async () => {
      await render(
        `<pr-banner title="Info">
           <pr-banner-description>Users are <a href="/docs">now required</a> to use 2FA.</pr-banner-description>
         </pr-banner>`,
        { imports: PARTS },
      );

      const region = screen.getByRole('region', { name: 'Info' });
      const link = screen.getByRole('link', { name: 'now required' });
      expect(region).toContainElement(link);
      expect(link.closest('pr-banner-description')).toHaveAttribute(
        'data-component',
        'Banner.Description',
      );
    });
  });

  describe('variants', () => {
    const icons: Record<PrBannerVariant, string> = {
      critical: 'stop',
      info: 'info',
      success: 'check-circle',
      upsell: 'info',
      warning: 'alert',
    };

    it('is the info Variant with the default layouts when nothing is set', async () => {
      await render(`<pr-banner title="Info" />`, { imports: PARTS });

      const region = screen.getByRole('region', { name: 'Info' });
      expect(region).toHaveAttribute('data-component', 'Banner');
      expect(region).toHaveClass('pr-Banner');
      expect(region).toHaveAttribute('data-variant', 'info');
      expect(region).toHaveAttribute('data-layout', 'default');
      expect(region).toHaveAttribute('data-actions-layout', 'default');
      for (const attribute of [
        'data-dismissible',
        'data-has-actions',
        'data-title-hidden',
        'data-flush',
      ]) {
        expect(region).not.toHaveAttribute(attribute);
      }
    });

    for (const [variant, icon] of Object.entries(icons)) {
      it(`shows the ${icon} Octicon for ${variant}, hidden from screen readers`, async () => {
        await render(`<pr-banner [variant]="variant" title="Title" />`, {
          imports: PARTS,
          componentProperties: { variant },
        });

        const region = screen.getByRole('region', { name: 'Title' });
        expect(region).toHaveAttribute('data-variant', variant);
        expect(variantIcon(region)).toEqual([icon]);
        expect(region.querySelector('[data-component="Banner.Icon"] svg')).toHaveAttribute(
          'aria-hidden',
          'true',
        );
      });
    }

    it('uses leadingVisual only for info and upsell', async () => {
      await render(
        `<pr-banner variant="info" title="Info" [leadingVisual]="CopilotIcon" />
         <pr-banner variant="upsell" title="Upsell" [leadingVisual]="CopilotIcon" />
         <pr-banner variant="warning" title="Warning" [leadingVisual]="CopilotIcon" />
         <pr-banner variant="critical" title="Critical" [leadingVisual]="CopilotIcon" />
         <pr-banner variant="success" title="Success" [leadingVisual]="CopilotIcon" />`,
        { imports: PARTS, componentProperties: { CopilotIcon } },
      );

      const iconOf = (name: string) => variantIcon(screen.getByRole('region', { name }));
      expect(iconOf('Info')).toEqual(['copilot']);
      expect(iconOf('Upsell')).toEqual(['copilot']);
      expect(iconOf('Warning')).toEqual(['alert']);
      expect(iconOf('Critical')).toEqual(['stop']);
      expect(iconOf('Success')).toEqual(['check-circle']);
    });

    it('reflects layout, actionsLayout, and flush as data attributes', async () => {
      await render(
        `<pr-banner title="Compact" layout="compact" actionsLayout="inline" flush />
         <pr-banner title="Stacked" actionsLayout="stacked" [flush]="false" />`,
        { imports: PARTS },
      );

      const compact = screen.getByRole('region', { name: 'Compact' });
      expect(compact).toHaveAttribute('data-layout', 'compact');
      expect(compact).toHaveAttribute('data-actions-layout', 'inline');
      expect(compact).toHaveAttribute('data-flush', '');
      const stacked = screen.getByRole('region', { name: 'Stacked' });
      expect(stacked).toHaveAttribute('data-actions-layout', 'stacked');
      expect(stacked).not.toHaveAttribute('data-flush');
    });
  });

  describe('actions', () => {
    it('renders the primary and secondary action once each, primary first', async () => {
      const primary = vi.fn();
      const secondary = vi.fn();
      await render(
        `<pr-banner title="Info">
           <button prButton prBannerSecondaryAction variant="invisible" (click)="secondary()">Later</button>
           <button prButton prBannerPrimaryAction (click)="primary()">Update now</button>
         </pr-banner>`,
        { imports: PARTS, componentProperties: { primary, secondary } },
      );

      const region = screen.getByRole('region', { name: 'Info' });
      expect(region).toHaveAttribute('data-has-actions', '');
      const buttons = screen.getAllByRole('button', { hidden: true });
      expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Update now', 'Later']);
      const actions = region.querySelector('[data-component="Banner.Actions"]');
      expect(actions).toContainElement(buttons[0]);
      expect(actions).toContainElement(buttons[1]);

      const user = userEvent.setup();
      await user.click(screen.getByRole('button', { name: 'Update now' }));
      await user.click(screen.getByRole('button', { name: 'Later' }));
      expect(primary).toHaveBeenCalledTimes(1);
      expect(secondary).toHaveBeenCalledTimes(1);
    });

    it('has actions with only a primary or only a secondary action', async () => {
      await render(
        `<pr-banner title="Primary only"><button prButton prBannerPrimaryAction>Retry</button></pr-banner>
         <pr-banner title="Secondary only">
           <a prButton prBannerSecondaryAction variant="invisible" href="/docs">Learn more</a>
         </pr-banner>`,
        { imports: PARTS },
      );

      expect(screen.getByRole('region', { name: 'Primary only' })).toHaveAttribute(
        'data-has-actions',
        '',
      );
      expect(screen.getByRole('region', { name: 'Secondary only' })).toContainElement(
        screen.getByRole('link', { name: 'Learn more' }),
      );
      expect(screen.getByRole('region', { name: 'Secondary only' })).toHaveAttribute(
        'data-has-actions',
        '',
      );
    });

    it('renders no actions element without actions', async () => {
      const { container } = await render(`<pr-banner title="Info" />`, { imports: PARTS });

      expect(container.querySelector('[data-component="Banner.Actions"]')).toBeNull();
    });
  });

  describe('dismiss', () => {
    it('has no dismiss button unless dismissible', async () => {
      await render(`<pr-banner title="Info" />`, { imports: PARTS });

      expect(screen.queryByRole('button')).toBeNull();
    });

    it('shows a dismiss IconButton named "Dismiss banner" when dismissible', async () => {
      await render(`<pr-banner title="Info" dismissible />`, { imports: PARTS });

      const region = screen.getByRole('region', { name: 'Info' });
      const button = screen.getByRole('button', { name: 'Dismiss banner' });
      expect(region).toContainElement(button);
      expect(region).toHaveAttribute('data-dismissible', '');
      expect(button).toHaveAttribute('data-component', 'IconButton');
      expect(button).toHaveAttribute('data-variant', 'invisible');
      expect(button).toHaveAttribute('type', 'button');
      expect(octicons(button)).toEqual(['x']);
      expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    });

    it('emits dismiss on click, Enter, and Space, keeps focus, and stays visible', async () => {
      const dismissed = vi.fn();
      await render(`<pr-banner title="Info" dismissible (dismiss)="dismissed()" />`, {
        imports: PARTS,
        componentProperties: { dismissed },
      });
      const user = userEvent.setup();
      const button = screen.getByRole('button', { name: 'Dismiss banner' });

      await user.click(button);
      expect(dismissed).toHaveBeenCalledTimes(1);
      expect(button).toHaveFocus();

      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      expect(dismissed).toHaveBeenCalledTimes(3);
      expect(screen.getByRole('region', { name: 'Info' })).toBeInTheDocument();
    });

    it('reaches the dismiss button with Tab after the actions', async () => {
      await render(
        `<pr-banner title="Info" dismissible>
           <button prButton prBannerPrimaryAction>Update now</button>
         </pr-banner>`,
        { imports: PARTS },
      );
      const user = userEvent.setup();

      await user.tab();
      expect(screen.getByRole('button', { name: 'Update now' })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('button', { name: 'Dismiss banner' })).toHaveFocus();
    });

    it('does not submit a surrounding form', async () => {
      const submitted = vi.fn((event: Event) => event.preventDefault());
      await render(
        `<form (submit)="submitted($event)"><pr-banner title="Info" dismissible /></form>`,
        { imports: PARTS, componentProperties: { submitted } },
      );

      await userEvent.setup().click(screen.getByRole('button', { name: 'Dismiss banner' }));

      expect(submitted).not.toHaveBeenCalled();
    });

    it('takes the dismiss label from providePrimerI18n', async () => {
      await render(`<pr-banner title="Info" dismissible />`, {
        imports: PARTS,
        providers: [providePrimerI18n({ banner: { dismissLabel: 'Banner schließen' } })],
      });

      expect(screen.getByRole('button', { name: 'Banner schließen' })).toBeInTheDocument();
    });

    it('prefers the dismissLabel input over providePrimerI18n', async () => {
      await render(`<pr-banner title="Info" dismissible dismissLabel="Hinweis ausblenden" />`, {
        imports: PARTS,
        providers: [providePrimerI18n({ banner: { dismissLabel: 'Banner schließen' } })],
      });

      expect(screen.getByRole('button', { name: 'Hinweis ausblenden' })).toBeInTheDocument();
    });
  });

  describe('announce', () => {
    it('announces its title and description politely when it appears', async () => {
      await render(
        `<pr-banner announce title="Profile saved" description="Your changes are live." />`,
        { imports: PARTS },
      );

      const status = screen.getByRole('status');
      expect(status).toHaveAttribute('aria-live', 'polite');
      await vi.waitFor(() =>
        expect(status).toHaveTextContent('Profile saved. Your changes are live.'),
      );
    });

    it('announces projected title and description content', async () => {
      await render(
        `<pr-banner announce>
           <h3 prBannerTitle>Update failed!</h3>
           <pr-banner-description>Please <a href="/retry">try again</a>.</pr-banner-description>
           <button prButton prBannerPrimaryAction>Retry</button>
         </pr-banner>`,
        { imports: PARTS },
      );

      await vi.waitFor(() =>
        expect(screen.getByRole('status')).toHaveTextContent(/^Update failed! Please try again\.$/),
      );
    });

    it('stops announcing when it is removed before the message was read out', async () => {
      const { rerender } = await render(
        `@if (shown) { <pr-banner announce title="Profile saved" /> }`,
        { imports: PARTS, componentProperties: { shown: true } },
      );
      const status = screen.getByRole('status');

      await rerender({ componentProperties: { shown: false }, partialUpdate: true });
      await new Promise((resolve) => setTimeout(resolve, PR_LIVE_REGION_DELAY_MS * 2));

      expect(status).toHaveTextContent('');
    });

    it('announces nothing without announce', async () => {
      await render(`<pr-banner title="Profile saved" />`, { imports: PARTS });

      await new Promise((resolve) => setTimeout(resolve, PR_LIVE_REGION_DELAY_MS * 2));
      const status = screen.queryByRole('status');
      expect(status?.textContent ?? '').not.toContain('Profile saved');
    });

    it('announces nothing on the server', async () => {
      await render(`<pr-banner announce title="Profile saved" />`, {
        imports: PARTS,
        providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
      });

      expect(screen.queryByRole('status')).toBeNull();
    });
  });

  it('shows the Octicon of a non-default leadingVisual for upsell', async () => {
    await render(`<pr-banner variant="upsell" title="Upsell" [leadingVisual]="icon" />`, {
      imports: PARTS,
      componentProperties: { icon: GitPullRequestIcon },
    });

    expect(variantIcon(screen.getByRole('region', { name: 'Upsell' }))).toEqual([
      'git-pull-request',
    ]);
  });
});
