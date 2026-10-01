import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PrButton, type PrButtonVariant } from 'ngx-primer/button';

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
});
