import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PrFormControl, PrFormControlLabel } from 'ngx-primer/form-control';
import { providePrimerI18n } from 'ngx-primer/i18n';
import { PrRadio } from 'ngx-primer/radio';
import {
  PrRadioGroup,
  PrRadioGroupCaption,
  PrRadioGroupLabel,
  PrRadioGroupValidation,
} from 'ngx-primer/radio-group';

const PARTS = [
  PrRadioGroup,
  PrRadioGroupLabel,
  PrRadioGroupCaption,
  PrRadioGroupValidation,
  PrFormControl,
  PrFormControlLabel,
  PrRadio,
];

// Three Form Controls with a Radio each, as in Primer React's stories.
const choices = `
  <pr-form-control>
    <input type="radio" prRadio value="one" />
    <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
    <label prFormControlLabel>Choice one</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="two" />
    <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
    <label prFormControlLabel>Choice two</label>
  </pr-form-control>
  <pr-form-control>
    <input type="radio" prRadio value="three" />
    <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
    <label prFormControlLabel>Choice three</label>
  </pr-form-control>
`;

function radio(name: string): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('radio', { name });
}

describe('PrRadioGroup', () => {
  describe('as a group', () => {
    it('is announced as a radio group named by its label and described by its Caption', async () => {
      const { container } = await render(
        `<pr-radio-group>
           <pr-radio-group-label>Choices</pr-radio-group-label>
           <pr-radio-group-caption>Pick one</pr-radio-group-caption>
           ${choices}
         </pr-radio-group>`,
        { imports: PARTS },
      );

      const group = screen.getByRole('radiogroup', { name: 'Choices' });
      expect(group.tagName).toBe('FIELDSET');
      expect(group).toHaveAccessibleDescription('Pick one');
      expect(within(group).getAllByRole('radio')).toHaveLength(3);
      expect(container.querySelector('pr-radio-group')).toHaveAttribute(
        'data-component',
        'RadioGroup',
      );
      expect(screen.getByText('Choices').closest('pr-radio-group-label')).toHaveAttribute(
        'data-component',
        'RadioGroup.Label',
      );
      expect(screen.getByText('Pick one')).toHaveAttribute('data-component', 'RadioGroup.Caption');
    });

    it('is described by its Validation Message, and an error marks it invalid', async () => {
      const { rerender } = await render(
        `<pr-radio-group>
           <pr-radio-group-label>Choices</pr-radio-group-label>
           <pr-radio-group-caption>Pick one</pr-radio-group-caption>
           ${choices}
           @if (variant) {
             <pr-radio-group-validation [variant]="variant">{{ message }}</pr-radio-group-validation>
           }
         </pr-radio-group>`,
        {
          imports: PARTS,
          componentProperties: { variant: 'error', message: 'Something went wrong' } as {
            variant: 'error' | 'success' | null;
            message: string;
          },
        },
      );
      const group = screen.getByRole('radiogroup', { name: 'Choices' });

      // Validation Message first, then Caption, as in a Form Control.
      expect(group).toHaveAccessibleDescription('Something went wrong Pick one');
      expect(group).toHaveAttribute('aria-invalid', 'true');
      expect(document.querySelector('[data-component="RadioGroup.Validation"]')).toHaveAttribute(
        'data-validation-status',
        'error',
      );
      // The radios themselves get no aria-invalid: ARIA supports it on the group, not on a radio.
      for (const input of within(group).getAllByRole('radio')) {
        expect(input).not.toHaveAttribute('aria-invalid');
      }

      await rerender({
        componentProperties: { variant: 'success', message: 'Great job!' },
        partialUpdate: true,
      });
      expect(group).toHaveAccessibleDescription('Great job! Pick one');
      expect(group).not.toHaveAttribute('aria-invalid');

      await rerender({ componentProperties: { variant: null }, partialUpdate: true });
      expect(group).toHaveAccessibleDescription('Pick one');
      expect(group).not.toHaveAttribute('aria-invalid');
    });

    it('can be labelled by another element with aria-labelledby', async () => {
      const { container } = await render(
        `<h2 id="choice-heading">External label</h2>
         <pr-radio-group aria-labelledby="choice-heading">
           <pr-radio-group-caption>Pick one</pr-radio-group-caption>
           ${choices}
         </pr-radio-group>`,
        { imports: PARTS },
      );

      const group = screen.getByRole('radiogroup', { name: 'External label' });
      expect(group).toHaveAccessibleDescription('Pick one');
      // Only on the fieldset: the host element is generic.
      expect(container.querySelector('pr-radio-group')).not.toHaveAttribute('aria-labelledby');
      expect(container.querySelector('legend')).toBeNull();
    });

    it('keeps a visually hidden label as its name', async () => {
      await render(
        `<pr-radio-group>
           <pr-radio-group-label visuallyHidden>Choices</pr-radio-group-label>
           ${choices}
         </pr-radio-group>`,
        { imports: PARTS },
      );

      screen.getByRole('radiogroup', { name: 'Choices' });
      expect(screen.getByText('Choices').closest('pr-radio-group-label')).toHaveClass(
        'pr-VisuallyHidden',
      );
    });

    it('shows a required marker and tells screen readers that a choice is required', async () => {
      await render(
        `<pr-radio-group required>
           <pr-radio-group-label>Choices</pr-radio-group-label>
           ${choices}
         </pr-radio-group>`,
        { imports: PARTS },
      );

      expect(screen.getByText('*')).toBeVisible();
      expect(screen.getByRole('radiogroup')).toHaveAccessibleName(/^Choices\s*\*\s*, required$/);
    });

    it('translates the required text through providePrimerI18n and per instance', async () => {
      await render(
        `<pr-radio-group required>
           <pr-radio-group-label>Global</pr-radio-group-label>
           ${choices}
         </pr-radio-group>
         <pr-radio-group required requiredSrText=", obligatoire">
           <pr-radio-group-label>Instance</pr-radio-group-label>
           <pr-form-control>
             <input type="radio" prRadio value="x" />
             <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
             <label prFormControlLabel>X</label>
           </pr-form-control>
         </pr-radio-group>`,
        {
          imports: PARTS,
          providers: [providePrimerI18n({ radioGroup: { requiredSrText: ', Pflichtfeld' } })],
        },
      );

      expect(screen.getByRole('radiogroup', { name: /^Global/ })).toHaveAccessibleName(
        /, Pflichtfeld$/,
      );
      expect(screen.getByRole('radiogroup', { name: /^Instance/ })).toHaveAccessibleName(
        /, obligatoire$/,
      );
    });

    it('gives its Radios one name, so the browser groups them, and keeps a name of their own', async () => {
      await render(
        `<pr-radio-group>
           <pr-radio-group-label>Generated</pr-radio-group-label>
           ${choices}
         </pr-radio-group>
         <pr-radio-group name="size">
           <pr-radio-group-label>Named</pr-radio-group-label>
           <pr-form-control>
             <input type="radio" prRadio value="s" />
             <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
             <label prFormControlLabel>Small</label>
           </pr-form-control>
           <pr-form-control>
             <input type="radio" prRadio name="own" value="m" />
             <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
             <label prFormControlLabel>Medium</label>
           </pr-form-control>
         </pr-radio-group>`,
        { imports: PARTS },
      );

      const generated = radio('Choice one').name;
      expect(generated).toMatch(/^pr-radio-group-\d+$/);
      expect(radio('Choice two').name).toBe(generated);
      expect(radio('Choice three').name).toBe(generated);
      expect(radio('Small').name).toBe('size');
      expect(radio('Medium').name).toBe('own');
    });

    it('has a single tab stop, and the arrow keys move the selection and the value', async () => {
      const user = userEvent.setup();
      await render(
        `<pr-radio-group [(value)]="choice">
           <pr-radio-group-label>Choices</pr-radio-group-label>
           ${choices}
         </pr-radio-group>
         <p>Value: {{ choice }}</p>
         <button type="button">After</button>`,
        { imports: PARTS, componentProperties: { choice: 'two' as string | null } },
      );
      expect(radio('Choice two')).toBeChecked();

      await user.tab();
      expect(radio('Choice two')).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(radio('Choice three')).toHaveFocus();
      expect(radio('Choice three')).toBeChecked();
      expect(radio('Choice two')).not.toBeChecked();
      expect(await screen.findByText('Value: three')).toBeInTheDocument();

      await user.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    });

    it('disables the fieldset, every Radio, and the look of its label and Form Controls', async () => {
      await render(
        `<pr-radio-group disabled>
           <pr-radio-group-label>Choices</pr-radio-group-label>
           ${choices}
         </pr-radio-group>`,
        { imports: PARTS },
      );

      const group = screen.getByRole<HTMLFieldSetElement>('radiogroup', { name: 'Choices' });
      expect(group.disabled).toBe(true);
      for (const input of screen.getAllByRole<HTMLInputElement>('radio')) {
        expect(input.disabled).toBe(true);
      }
      expect(screen.getByText('Choices').closest('pr-radio-group-label')).toHaveAttribute(
        'data-label-disabled',
      );
      expect(screen.getByText('Choice one').closest('label')).toHaveAttribute(
        'data-control-disabled',
      );
    });

    it('adds its styles to the document exactly once', async () => {
      await render(
        `<pr-radio-group>
           <pr-radio-group-label>A</pr-radio-group-label>
           ${choices}
         </pr-radio-group>
         <pr-radio-group>
           <pr-radio-group-label>B</pr-radio-group-label>
         </pr-radio-group>`,
        { imports: PARTS },
      );

      const count = Array.from(document.querySelectorAll('style')).filter((style) =>
        style.textContent?.includes('.pr-CheckboxOrRadioGroup-GroupFieldset'),
      ).length;
      expect(count).toBe(1);
    });

    it('warns in dev mode when it has no label', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      await render(`<pr-radio-group>${choices}</pr-radio-group>`, { imports: PARTS });

      await vi.waitFor(() =>
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('has no label')),
      );
      warn.mockRestore();
    });
  });

  // The group's own form value: `value` model (FormValueControl), bound by all three kinds of
  // Angular forms without a ControlValueAccessor.
  describe('with Reactive Forms', () => {
    const template = `
      <pr-radio-group [formControl]="choice">
        <pr-radio-group-label>Choices</pr-radio-group-label>
        ${choices}
      </pr-radio-group>
      <button type="button">After</button>
    `;

    it('sets and reads the selected value through [formControl]', async () => {
      const user = userEvent.setup();
      const choice = new FormControl<string | null>('two');
      await render(template, {
        imports: [...PARTS, ReactiveFormsModule],
        componentProperties: { choice },
      });
      expect(radio('Choice two')).toBeChecked();

      await user.click(radio('Choice three'));
      expect(choice.value).toBe('three');
      expect(choice.dirty).toBe(true);

      choice.setValue('one');
      await vi.waitFor(() => expect(radio('Choice one')).toBeChecked());
      expect(radio('Choice three')).not.toBeChecked();

      choice.setValue(null);
      await vi.waitFor(() => expect(screen.queryByRole('radio', { checked: true })).toBeNull());
    });

    it('reads the value through formControlName', async () => {
      const user = userEvent.setup();
      const settings = new FormGroup({ choice: new FormControl<string | null>(null) });
      await render(
        `<form [formGroup]="settings">
           <pr-radio-group formControlName="choice">
             <pr-radio-group-label>Choices</pr-radio-group-label>
             ${choices}
           </pr-radio-group>
         </form>`,
        { imports: [...PARTS, ReactiveFormsModule], componentProperties: { settings } },
      );

      await user.click(radio('Choice one'));
      expect(settings.value).toEqual({ choice: 'one' });
    });

    it('is disabled while the control is disabled', async () => {
      const choice = new FormControl({ value: 'two', disabled: true });
      await render(template, {
        imports: [...PARTS, ReactiveFormsModule],
        componentProperties: { choice },
      });
      await vi.waitFor(() => expect(radio('Choice one')).toBeDisabled());
      expect(screen.getByRole<HTMLFieldSetElement>('radiogroup').disabled).toBe(true);

      choice.enable();
      await vi.waitFor(() => {
        for (const input of screen.getAllByRole('radio')) expect(input).toBeEnabled();
      });
    });

    it('shows the required marker for Validators.required', async () => {
      const choice = new FormControl<string | null>(null, Validators.required);
      await render(template, {
        imports: [...PARTS, ReactiveFormsModule],
        componentProperties: { choice },
      });

      expect(await screen.findByText('*')).toBeInTheDocument();
    });

    it('marks the control as touched when focus leaves the group', async () => {
      const user = userEvent.setup();
      const choice = new FormControl<string | null>(null);
      await render(template, {
        imports: [...PARTS, ReactiveFormsModule],
        componentProperties: { choice },
      });

      await user.click(radio('Choice one'));
      expect(choice.touched).toBe(false);
      await user.tab();

      expect(choice.touched).toBe(true);
    });
  });

  describe('with Template-driven Forms (ngModel)', () => {
    const template = `
      <pr-radio-group [(ngModel)]="choice" [disabled]="locked">
        <pr-radio-group-label>Choices</pr-radio-group-label>
        ${choices}
      </pr-radio-group>
      <p>Value: {{ choice }}</p>
    `;

    it('sets and reads the selected value', async () => {
      const user = userEvent.setup();
      const { rerender } = await render(template, {
        imports: [...PARTS, FormsModule],
        componentProperties: { choice: 'one', locked: false },
      });
      await vi.waitFor(() => expect(radio('Choice one')).toBeChecked());

      await user.click(radio('Choice two'));
      expect(await screen.findByText('Value: two')).toBeInTheDocument();

      await rerender({ componentProperties: { choice: 'three' }, partialUpdate: true });
      await vi.waitFor(() => expect(radio('Choice three')).toBeChecked());
      expect(radio('Choice two')).not.toBeChecked();
    });

    it('is disabled while the binding is disabled', async () => {
      const { rerender } = await render(template, {
        imports: [...PARTS, FormsModule],
        componentProperties: { choice: 'one', locked: true },
      });
      await vi.waitFor(() => expect(radio('Choice one')).toBeDisabled());

      await rerender({ componentProperties: { locked: false }, partialUpdate: true });
      await vi.waitFor(() => expect(radio('Choice one')).toBeEnabled());
    });
  });

  describe('with Signal Forms ([formField])', () => {
    @Component({
      imports: [
        PrRadioGroup,
        PrRadioGroupLabel,
        PrFormControl,
        PrFormControlLabel,
        PrRadio,
        FormField,
      ],
      template: `
        <pr-radio-group [formField]="settings.choice">
          <pr-radio-group-label>Choices</pr-radio-group-label>
          <pr-form-control>
            <input type="radio" prRadio value="one" />
            <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
            <label prFormControlLabel>Choice one</label>
          </pr-form-control>
          <pr-form-control>
            <input type="radio" prRadio value="two" />
            <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
            <label prFormControlLabel>Choice two</label>
          </pr-form-control>
          <pr-form-control>
            <input type="radio" prRadio value="three" />
            <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
            <label prFormControlLabel>Choice three</label>
          </pr-form-control>
        </pr-radio-group>
        <p>Touched: {{ settings.choice().touched() }}</p>
        <button type="button">After</button>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class SignalFormsHost {
      readonly model = signal({ choice: 'two' as string | null });
      readonly locked = signal(false);
      readonly settings = form(this.model, (path) => {
        required(path.choice);
        disabled(path.choice, { when: () => this.locked() });
      });
    }

    it('sets and reads the selected value, and names the Radios after the field', async () => {
      const user = userEvent.setup();
      const { fixture } = await render(SignalFormsHost);
      expect(radio('Choice two')).toBeChecked();
      const name = radio('Choice one').name;
      expect(name).not.toMatch(/^pr-radio-group-/);
      expect(name).not.toBe('');
      expect(radio('Choice three').name).toBe(name);

      await user.click(radio('Choice one'));
      expect(fixture.componentInstance.model()).toEqual({ choice: 'one' });

      fixture.componentInstance.model.set({ choice: 'three' });
      await fixture.whenStable();
      expect(radio('Choice three')).toBeChecked();
      expect(radio('Choice one')).not.toBeChecked();
    });

    it('is disabled while the field is disabled', async () => {
      const { fixture } = await render(SignalFormsHost);

      fixture.componentInstance.locked.set(true);
      await fixture.whenStable();
      for (const input of screen.getAllByRole('radio')) expect(input).toBeDisabled();

      fixture.componentInstance.locked.set(false);
      await fixture.whenStable();
      for (const input of screen.getAllByRole('radio')) expect(input).toBeEnabled();
    });

    it('shows the required marker for required() and marks the field touched on leaving', async () => {
      const user = userEvent.setup();
      await render(SignalFormsHost);
      expect(screen.getByText('*')).toBeInTheDocument();

      await user.click(radio('Choice one'));
      await user.tab();

      expect(await screen.findByText('Touched: true')).toBeInTheDocument();
    });
  });
});
