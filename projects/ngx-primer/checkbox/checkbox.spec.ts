import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PrCheckbox } from 'ngx-primer/checkbox';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';

describe('PrCheckbox', () => {
  it('keeps the native checkbox, its label, value, and name', async () => {
    await render(
      `<label><input type="checkbox" prCheckbox name="terms" value="accepted" /> Accept terms</label>`,
      { imports: [PrCheckbox] },
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    expect(checkbox).toHaveAttribute('data-component', 'Checkbox');
    expect(checkbox).toHaveAttribute('name', 'terms');
    expect(checkbox).toHaveAttribute('value', 'accepted');
    expect(checkbox).not.toBeChecked();
    expect(checkbox).not.toHaveAttribute('aria-checked');
  });

  it('toggles with a click and with Space', async () => {
    const user = userEvent.setup();
    await render(`<input type="checkbox" prCheckbox aria-label="Accept" />`, {
      imports: [PrCheckbox],
    });
    const checkbox = screen.getByRole('checkbox', { name: 'Accept' });

    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();

    await user.tab({ shift: true });
    await user.tab();
    expect(checkbox).toHaveFocus();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
  });

  it('cannot be toggled while disabled', async () => {
    const user = userEvent.setup();
    await render(`<input type="checkbox" prCheckbox disabled aria-label="Accept" />`, {
      imports: [PrCheckbox],
    });
    const checkbox = screen.getByRole('checkbox', { name: 'Accept' });

    await user.click(checkbox);

    expect(checkbox).toBeDisabled();
    expect(checkbox).not.toBeChecked();
  });

  it('is required with the required attribute', async () => {
    await render(`<input type="checkbox" prCheckbox required aria-label="Accept" />`, {
      imports: [PrCheckbox],
    });

    const checkbox = screen.getByRole('checkbox', { name: 'Accept' });
    expect(checkbox).toBeRequired();
    expect(checkbox).toHaveAttribute('aria-required', 'true');
  });

  it('sets aria-invalid for the error status only', async () => {
    const { rerender } = await render(
      `<input type="checkbox" prCheckbox [validationStatus]="status" aria-label="Accept" />`,
      {
        imports: [PrCheckbox],
        componentProperties: { status: 'error' as 'error' | 'success' | undefined },
      },
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Accept' });
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');

    await rerender({ componentProperties: { status: 'success' } });
    expect(checkbox).not.toHaveAttribute('aria-invalid');
  });

  describe('indeterminate', () => {
    it('sets the native state and aria-checked="mixed"', async () => {
      await render(`<input type="checkbox" prCheckbox indeterminate aria-label="Select all" />`, {
        imports: [PrCheckbox],
      });

      const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all' });
      expect(checkbox.indeterminate).toBe(true);
      expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
      expect(checkbox).toBePartiallyChecked();
    });

    it('follows the bound value', async () => {
      const { rerender } = await render(
        `<input type="checkbox" prCheckbox [indeterminate]="some" aria-label="Select all" />`,
        { imports: [PrCheckbox], componentProperties: { some: false } },
      );
      const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all' });
      expect(checkbox).not.toBePartiallyChecked();
      expect(checkbox).not.toHaveAttribute('aria-checked');

      await rerender({ componentProperties: { some: true } });
      expect(checkbox.indeterminate).toBe(true);
      expect(checkbox).toHaveAttribute('aria-checked', 'mixed');

      await rerender({ componentProperties: { some: false } });
      expect(checkbox.indeterminate).toBe(false);
      expect(checkbox).not.toHaveAttribute('aria-checked');
    });

    it('keeps the checked state of the form binding', async () => {
      const accepted = new FormControl(true);
      await render(
        `<input type="checkbox" prCheckbox indeterminate [formControl]="accepted" aria-label="All" />`,
        { imports: [PrCheckbox, ReactiveFormsModule], componentProperties: { accepted } },
      );

      const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'All' });
      expect(checkbox.checked).toBe(true);
      expect(checkbox.indeterminate).toBe(true);
    });

    it.each([
      ['a click', (user: ReturnType<typeof userEvent.setup>, el: HTMLElement) => user.click(el)],
      [
        'Space',
        async (user: ReturnType<typeof userEvent.setup>, el: HTMLElement) => {
          el.focus();
          await user.keyboard(' ');
        },
      ],
    ])('ends with %s, which toggles the Checkbox as usual', async (_, toggle) => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      await render(
        `<input type="checkbox" prCheckbox indeterminate (indeterminateChange)="onChange($event)"
                aria-label="Select all" />`,
        { imports: [PrCheckbox], componentProperties: { onChange } },
      );
      const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all' });

      await toggle(user, checkbox);

      expect(checkbox).toBeChecked();
      expect(checkbox.indeterminate).toBe(false);
      expect(checkbox).not.toHaveAttribute('aria-checked');
      expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('binds two-way and can be set again after a toggle', async () => {
      const user = userEvent.setup();
      @Component({
        imports: [PrCheckbox],
        template: `
          <input type="checkbox" prCheckbox [(indeterminate)]="some" aria-label="Select all" />
          <p>Some: {{ some() }}</p>
        `,
        changeDetection: ChangeDetectionStrategy.OnPush,
      })
      class Host {
        readonly some = signal(true);
      }
      const { fixture } = await render(Host);
      const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all' });

      await user.click(checkbox);
      expect(await screen.findByText('Some: false')).toBeInTheDocument();

      fixture.componentInstance.some.set(true);
      await fixture.whenStable();
      expect(checkbox.indeterminate).toBe(true);
      expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    });
  });

  it('adds its styles and the shared box styles to the document exactly once', async () => {
    await render(
      `<input type="checkbox" prCheckbox aria-label="A" /><input type="checkbox" prCheckbox aria-label="B" />`,
      { imports: [PrCheckbox] },
    );

    const styles = Array.from(document.querySelectorAll('style'));
    const count = (rule: string) =>
      styles.filter((style) => style.textContent?.includes(rule)).length;
    expect(count('.pr-Checkbox-Input')).toBe(1);
    expect(count('.pr-Checkbox:')).toBe(1);
    // The Checkbox's own rules come after the shared box, so they win at equal specificity.
    const shared = styles.findIndex((style) => style.textContent?.includes('.pr-Checkbox-Input'));
    const own = styles.findIndex((style) => style.textContent?.includes('.pr-Checkbox:'));
    expect(own).toBeGreaterThan(shared);
  });

  // The three kinds of Angular forms bind the native checkbox through Angular's own value
  // accessors / field binding, with a boolean value. PrCheckbox adds none and must not get in
  // the way.
  describe('with Reactive Forms', () => {
    it('binds the checked state both ways through [formControl]', async () => {
      const user = userEvent.setup();
      const accepted = new FormControl(false);
      await render(`<input type="checkbox" prCheckbox [formControl]="accepted" aria-label="A" />`, {
        imports: [PrCheckbox, ReactiveFormsModule],
        componentProperties: { accepted },
      });
      const checkbox = screen.getByRole('checkbox', { name: 'A' });
      expect(checkbox).not.toBeChecked();

      await user.click(checkbox);
      expect(accepted.value).toBe(true);

      await user.keyboard(' ');
      expect(accepted.value).toBe(false);

      accepted.setValue(true);
      expect(checkbox).toBeChecked();
    });

    it('binds the checked state through formControlName', async () => {
      const user = userEvent.setup();
      const settings = new FormGroup({ notify: new FormControl(true) });
      await render(
        `<form [formGroup]="settings">
           <input type="checkbox" prCheckbox formControlName="notify" aria-label="Notify" />
         </form>`,
        { imports: [PrCheckbox, ReactiveFormsModule], componentProperties: { settings } },
      );
      const checkbox = screen.getByRole('checkbox', { name: 'Notify' });
      expect(checkbox).toBeChecked();

      await user.click(checkbox);
      expect(settings.value).toEqual({ notify: false });
    });

    it('is disabled while the control is disabled', async () => {
      const accepted = new FormControl({ value: false, disabled: true });
      await render(`<input type="checkbox" prCheckbox [formControl]="accepted" aria-label="A" />`, {
        imports: [PrCheckbox, ReactiveFormsModule],
        componentProperties: { accepted },
      });
      const checkbox = screen.getByRole('checkbox', { name: 'A' });
      expect(checkbox).toBeDisabled();

      accepted.enable();
      expect(checkbox).toBeEnabled();
    });

    it('sets aria-required for Validators.requiredTrue', async () => {
      const accepted = new FormControl(false, Validators.requiredTrue);
      await render(`<input type="checkbox" prCheckbox [formControl]="accepted" aria-label="A" />`, {
        imports: [PrCheckbox, ReactiveFormsModule],
        componentProperties: { accepted },
      });

      const checkbox = screen.getByRole<HTMLInputElement>('checkbox', { name: 'A' });
      expect(checkbox).toHaveAttribute('aria-required', 'true');
      // The validator does not turn on native constraint validation.
      expect(checkbox.required).toBe(false);
    });

    it('marks the control as touched when the checkbox loses focus', async () => {
      const user = userEvent.setup();
      const accepted = new FormControl(false);
      await render(`<input type="checkbox" prCheckbox [formControl]="accepted" aria-label="A" />`, {
        imports: [PrCheckbox, ReactiveFormsModule],
        componentProperties: { accepted },
      });

      await user.click(screen.getByRole('checkbox', { name: 'A' }));
      expect(accepted.touched).toBe(false);
      await user.tab();

      expect(accepted.touched).toBe(true);
    });
  });

  describe('with Template-driven Forms (ngModel)', () => {
    const template = `
      <input type="checkbox" prCheckbox [(ngModel)]="accepted" [disabled]="locked" aria-label="A" />
      <p>Value: {{ accepted }}</p>
    `;

    it('binds the checked state both ways', async () => {
      const user = userEvent.setup();
      const { rerender } = await render(template, {
        imports: [PrCheckbox, FormsModule],
        componentProperties: { accepted: true, locked: false },
      });
      const checkbox = screen.getByRole('checkbox', { name: 'A' });
      await vi.waitFor(() => expect(checkbox).toBeChecked());

      await user.click(checkbox);
      expect(await screen.findByText('Value: false')).toBeInTheDocument();

      await rerender({ componentProperties: { accepted: true }, partialUpdate: true });
      await vi.waitFor(() => expect(checkbox).toBeChecked());
    });

    it('is disabled while the binding is disabled', async () => {
      const { rerender } = await render(template, {
        imports: [PrCheckbox, FormsModule],
        componentProperties: { accepted: false, locked: true },
      });
      const checkbox = screen.getByRole('checkbox', { name: 'A' });
      await vi.waitFor(() => expect(checkbox).toBeDisabled());

      await rerender({ componentProperties: { locked: false }, partialUpdate: true });
      await vi.waitFor(() => expect(checkbox).toBeEnabled());
    });
  });

  describe('with Signal Forms ([formField])', () => {
    @Component({
      imports: [PrCheckbox, FormField],
      template: `
        <input type="checkbox" prCheckbox [formField]="settings.notify" aria-label="Notify" />
        <p>Touched: {{ settings.notify().touched() }}</p>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class SignalFormsHost {
      readonly model = signal({ notify: false });
      readonly locked = signal(false);
      readonly settings = form(this.model, (path) => {
        disabled(path.notify, { when: () => this.locked() });
        required(path.notify);
      });
    }

    it('binds the boolean field to the checked state both ways', async () => {
      const user = userEvent.setup();
      const { fixture } = await render(SignalFormsHost);
      const checkbox = screen.getByRole('checkbox', { name: 'Notify' });
      expect(checkbox).not.toBeChecked();

      await user.click(checkbox);
      expect(fixture.componentInstance.model()).toEqual({ notify: true });

      await user.keyboard(' ');
      expect(fixture.componentInstance.model()).toEqual({ notify: false });

      fixture.componentInstance.model.set({ notify: true });
      await fixture.whenStable();
      expect(checkbox).toBeChecked();
    });

    it('is disabled while the field is disabled', async () => {
      const { fixture } = await render(SignalFormsHost);
      const checkbox = screen.getByRole('checkbox', { name: 'Notify' });

      fixture.componentInstance.locked.set(true);
      await fixture.whenStable();
      expect(checkbox).toBeDisabled();

      fixture.componentInstance.locked.set(false);
      await fixture.whenStable();
      expect(checkbox).toBeEnabled();
    });

    it('is required while the field is required', async () => {
      await render(SignalFormsHost);

      const checkbox = screen.getByRole('checkbox', { name: 'Notify' });
      expect(checkbox).toBeRequired();
      expect(checkbox).toHaveAttribute('aria-required', 'true');
    });

    it('marks the field as touched when the checkbox loses focus', async () => {
      const user = userEvent.setup();
      await render(SignalFormsHost);

      await user.click(screen.getByRole('checkbox', { name: 'Notify' }));
      expect(screen.getByText('Touched: false')).toBeInTheDocument();
      await user.tab();

      expect(await screen.findByText('Touched: true')).toBeInTheDocument();
    });
  });

  describe('in a Form Control', () => {
    const PARTS = [
      PrCheckbox,
      PrFormControl,
      PrFormControlLabel,
      PrFormControlCaption,
      PrFormControlValidation,
    ];

    it('gets the horizontal layout: Checkbox before label and Caption', async () => {
      const { container } = await render(
        `<pr-form-control>
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Subscribe</label>
           <input type="checkbox" prCheckbox />
           <pr-form-control-caption>Weekly, no spam</pr-form-control-caption>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const host = container.querySelector('pr-form-control');
      expect(host).toHaveClass('pr-FormControl-ControlHorizontalLayout');
      expect(host).not.toHaveClass('pr-FormControl-ControlVerticalLayout');
      const checkbox = screen.getByRole('checkbox', { name: 'Subscribe' });
      const label = screen.getByText('Subscribe').closest('label');
      expect(
        checkbox.compareDocumentPosition(label as Node) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(checkbox.parentElement).toHaveClass('pr-FormControl-ControlChoiceInputs');
      expect(checkbox).toHaveAccessibleDescription('Weekly, no spam');
    });

    it('toggles when its label is clicked', async () => {
      const user = userEvent.setup();
      await render(
        `<pr-form-control>
           <input type="checkbox" prCheckbox />
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Subscribe</label>
         </pr-form-control>`,
        { imports: PARTS },
      );

      await user.click(screen.getByText('Subscribe'));

      expect(screen.getByRole('checkbox', { name: 'Subscribe' })).toBeChecked();
    });

    it('shows the required marker for Validators.requiredTrue', async () => {
      const accepted = new FormControl(false, Validators.requiredTrue);
      await render(
        `<pr-form-control>
           <input type="checkbox" prCheckbox [formControl]="accepted" />
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Accept terms</label>
         </pr-form-control>`,
        { imports: [...PARTS, ReactiveFormsModule], componentProperties: { accepted } },
      );

      const checkbox = screen.getByRole('checkbox', { name: /^Accept terms\s*\*$/ });
      expect(checkbox).toHaveAttribute('aria-required', 'true');
    });

    it('shows the disabled look of its label while the control is disabled', async () => {
      const accepted = new FormControl({ value: false, disabled: true });
      await render(
        `<pr-form-control>
           <input type="checkbox" prCheckbox [formControl]="accepted" />
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Accept terms</label>
         </pr-form-control>`,
        { imports: [...PARTS, ReactiveFormsModule], componentProperties: { accepted } },
      );

      expect(screen.getByText('Accept terms').closest('label')).toHaveAttribute(
        'data-control-disabled',
      );
    });

    it('shows no Validation Message and stays valid, as in Primer React', async () => {
      await render(
        `<pr-form-control>
           <input type="checkbox" prCheckbox />
           <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
           <label prFormControlLabel>Accept terms</label>
           <pr-form-control-validation variant="error">Accept the terms</pr-form-control-validation>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
      expect(screen.queryByText('Accept the terms')).not.toBeInTheDocument();
      expect(checkbox).not.toHaveAttribute('aria-invalid');
      expect(checkbox).not.toHaveAttribute('aria-describedby');
    });
  });
});
