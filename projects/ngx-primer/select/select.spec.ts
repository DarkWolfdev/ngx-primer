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
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrSelect, type PrSelectValidationStatus } from 'ngx-primer/select';

const FORM_CONTROL = [
  PrFormControl,
  PrFormControlLabel,
  PrFormControlCaption,
  PrFormControlValidation,
  PrSelect,
];

const OPTIONS = `
  <option value="one">Choice one</option>
  <option value="two">Choice two</option>
  <option value="three">Choice three</option>
`;

/** Accessible name of a label text followed by the required marker. */
const withMarker = (text: string) => new RegExp(`^${text}\\s*\\*$`);

/** The option with the given text. */
function option(text: string): HTMLOptionElement {
  return screen.getByText(text, { selector: 'option' }) as HTMLOptionElement;
}

describe('PrSelect', () => {
  it('keeps the native select, its options, and its label', async () => {
    await render(
      `<label for="choice">Choice</label>
       <select prSelect id="choice">
         <optgroup label="Group one">${OPTIONS}</optgroup>
       </select>`,
      { imports: [PrSelect] },
    );

    const select = screen.getByRole('combobox', { name: 'Choice' });
    expect(select.tagName).toBe('SELECT');
    expect(select).toHaveAttribute('data-component', 'Select');
    expect(select.querySelectorAll('optgroup')).toHaveLength(1);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(select).toHaveValue('one');
    expect(select).toHaveAttribute('data-hasplaceholder', 'false');
  });

  it('fires change events like any native select', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn((event: Event) => (event.target as HTMLSelectElement).value);
    await render(
      `<select prSelect aria-label="Choice" (change)="onChange($event)">${OPTIONS}</select>`,
      {
        imports: [PrSelect],
        componentProperties: { onChange },
      },
    );

    await user.selectOptions(screen.getByRole('combobox', { name: 'Choice' }), 'two');

    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveReturnedWith('two');
  });

  it('sets no Size when none is set, which renders the medium Size', async () => {
    await render(`<select prSelect aria-label="Choice">${OPTIONS}</select>`, {
      imports: [PrSelect],
    });

    const select = screen.getByRole('combobox', { name: 'Choice' });
    expect(select).not.toHaveAttribute('data-size');
    expect(select).not.toHaveAttribute('size');
  });

  it.each(['small', 'medium', 'large'])('exposes the %s Size as a data attribute', async (size) => {
    await render(`<select prSelect [size]="size" aria-label="Choice">${OPTIONS}</select>`, {
      imports: [PrSelect],
      componentProperties: { size },
    });

    const select = screen.getByRole('combobox', { name: 'Choice' });
    expect(select).toHaveAttribute('data-size', size);
    expect(select).not.toHaveAttribute('size');
  });

  it('exposes block as a data attribute when set', async () => {
    await render(
      `<select prSelect block aria-label="On">${OPTIONS}</select>
       <select prSelect aria-label="Off">${OPTIONS}</select>`,
      { imports: [PrSelect] },
    );

    expect(screen.getByRole('combobox', { name: 'On' })).toHaveAttribute('data-block', 'true');
    expect(screen.getByRole('combobox', { name: 'Off' })).not.toHaveAttribute('data-block');
  });

  describe('validation status', () => {
    it('is not invalid by default', async () => {
      await render(`<select prSelect aria-label="Choice">${OPTIONS}</select>`, {
        imports: [PrSelect],
      });

      expect(screen.getByRole('combobox', { name: 'Choice' })).toHaveAttribute(
        'aria-invalid',
        'false',
      );
    });

    it('follows the bound status and marks the field as invalid on error', async () => {
      const { rerender } = await render(
        `<select prSelect [validationStatus]="status" aria-label="Choice">${OPTIONS}</select>`,
        {
          imports: [PrSelect],
          componentProperties: { status: 'error' as PrSelectValidationStatus | undefined },
        },
      );
      const select = screen.getByRole('combobox', { name: 'Choice' });
      expect(select).toHaveAttribute('data-validation', 'error');
      expect(select).toHaveAttribute('aria-invalid', 'true');

      await rerender({ componentProperties: { status: 'success' } });
      expect(select).toHaveAttribute('data-validation', 'success');
      expect(select).toHaveAttribute('aria-invalid', 'false');
    });
  });

  it('follows bound disabled and required attributes', async () => {
    const { rerender } = await render(
      `<select prSelect [disabled]="busy" [required]="mandatory" aria-label="Choice">${OPTIONS}</select>`,
      { imports: [PrSelect], componentProperties: { busy: true, mandatory: true } },
    );
    const select = screen.getByRole('combobox', { name: 'Choice' });
    expect(select).toBeDisabled();
    expect(select).toBeRequired();

    await rerender({ componentProperties: { busy: false, mandatory: false } });
    expect(select).toBeEnabled();
    expect(select).not.toBeRequired();
  });

  it('adds its styles to the document exactly once', async () => {
    await render(
      `<select prSelect aria-label="First">${OPTIONS}</select>
       <select prSelect aria-label="Second">${OPTIONS}</select>`,
      { imports: [PrSelect] },
    );

    const styles = Array.from(document.querySelectorAll('style'));
    expect(styles.filter((style) => style.textContent?.includes('.pr-Select {'))).toHaveLength(1);
    expect(
      styles.filter((style) => style.textContent?.includes('.pr-TextInputWrapper {')),
    ).toHaveLength(1);
  });

  describe('placeholder', () => {
    it('adds a first option with an empty value that is selected', async () => {
      await render(
        `<select prSelect placeholder="Pick a choice" aria-label="Choice">${OPTIONS}</select>`,
        { imports: [PrSelect] },
      );

      const select = screen.getByRole('combobox', { name: 'Choice' }) as HTMLSelectElement;
      const placeholder = option('Pick a choice');
      expect(select.options[0]).toBe(placeholder);
      expect(placeholder.textContent).toBe('Pick a choice');
      expect(placeholder).toHaveAttribute('value', '');
      expect(placeholder).toHaveAttribute('data-component', 'Select.Option');
      expect(placeholder.selected).toBe(true);
      expect(select).toHaveValue('');
      expect(select).toHaveAttribute('data-hasplaceholder', 'true');
      // Not a native select attribute.
      expect(select).not.toHaveAttribute('placeholder');
    });

    it('stays selectable while the select is optional, as in Primer React', async () => {
      const user = userEvent.setup();
      await render(
        `<select prSelect placeholder="Pick a choice" aria-label="Choice">${OPTIONS}</select>`,
        { imports: [PrSelect] },
      );
      const select = screen.getByRole('combobox', { name: 'Choice' });
      expect(option('Pick a choice')).not.toHaveAttribute('disabled');
      expect(option('Pick a choice')).not.toHaveAttribute('hidden');

      await user.selectOptions(select, 'two');
      await user.selectOptions(select, '');

      expect(select).toHaveValue('');
    });

    it('is disabled and hidden while the select is required, as in Primer React', async () => {
      const user = userEvent.setup();
      await render(
        `<select prSelect placeholder="Pick a choice" required aria-label="Choice">${OPTIONS}</select>`,
        { imports: [PrSelect] },
      );
      const select = screen.getByRole('combobox', { name: 'Choice' });
      const placeholder = option('Pick a choice');
      expect(select).toBeRequired();
      expect(placeholder.selected).toBe(true);
      expect(placeholder).toBeDisabled();
      expect(placeholder).toHaveAttribute('hidden');
      expect(select).toBeInvalid();

      await user.selectOptions(select, 'two');
      // A disabled option cannot be chosen.
      await user.selectOptions(select, '');
      expect(select).toHaveValue('two');
      expect(select).toBeValid();
    });

    it('follows a bound required attribute', async () => {
      const { rerender } = await render(
        `<select prSelect placeholder="Pick a choice" [required]="mandatory" aria-label="Choice">
           ${OPTIONS}
         </select>`,
        { imports: [PrSelect], componentProperties: { mandatory: true } },
      );
      expect(option('Pick a choice')).toBeDisabled();

      await rerender({ componentProperties: { mandatory: false } });
      expect(option('Pick a choice')).toBeEnabled();
      expect(option('Pick a choice')).not.toHaveAttribute('hidden');
    });

    it('lets an option the app selects win over the placeholder', async () => {
      await render(
        `<select prSelect placeholder="Pick a choice" aria-label="Choice">
           <option value="one">Choice one</option>
           <option value="two" selected>Choice two</option>
         </select>`,
        { imports: [PrSelect] },
      );

      expect(screen.getByRole('combobox', { name: 'Choice' })).toHaveValue('two');
    });

    it('can be added and removed', async () => {
      const { rerender } = await render(
        `<select prSelect [placeholder]="text" aria-label="Choice">${OPTIONS}</select>`,
        {
          imports: [PrSelect],
          componentProperties: { text: 'Pick a choice' as string | undefined },
        },
      );
      expect(screen.getAllByRole('option')).toHaveLength(4);

      await rerender({ componentProperties: { text: undefined } });
      expect(screen.getAllByRole('option')).toHaveLength(3);
      expect(screen.getByRole('combobox', { name: 'Choice' })).toHaveAttribute(
        'data-hasplaceholder',
        'false',
      );
    });
  });

  describe('in a Form Control', () => {
    it('is named by the label and described by the Caption and Validation Message', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Choice</label>
           <select prSelect>${OPTIONS}</select>
           <pr-form-control-caption>Pick the best one</pr-form-control-caption>
           <pr-form-control-validation variant="error">Choose another one</pr-form-control-validation>
         </pr-form-control>`,
        { imports: FORM_CONTROL },
      );

      const select = screen.getByRole('combobox', { name: 'Choice' });
      expect(select.id).toMatch(/^pr-form-control-\d+$/);
      expect(select).toHaveAccessibleDescription('Choose another one Pick the best one');
      expect(select).toHaveAttribute('data-validation', 'error');
      expect(select).toHaveAttribute('aria-invalid', 'true');
    });

    it('shows the required marker and the disabled look', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Choice</label>
           <select prSelect required disabled>${OPTIONS}</select>
         </pr-form-control>`,
        { imports: FORM_CONTROL },
      );

      const select = screen.getByRole('combobox', { name: withMarker('Choice') });
      expect(select).toBeRequired();
      expect(select).toBeDisabled();
      expect(screen.getByText('Choice').closest('label')).toHaveAttribute('data-control-disabled');
    });
  });

  // The three kinds of Angular forms bind the native select through Angular's own value
  // accessors / field binding. PrSelect adds none and must not get in the way.
  describe('with Reactive Forms', () => {
    it('binds the value both ways through [formControl]', async () => {
      const user = userEvent.setup();
      const choice = new FormControl('two');
      await render(
        `<select prSelect [formControl]="choice" aria-label="Choice">${OPTIONS}</select>`,
        {
          imports: [PrSelect, ReactiveFormsModule],
          componentProperties: { choice },
        },
      );
      const select = screen.getByRole('combobox', { name: 'Choice' });
      expect(select).toHaveValue('two');

      await user.selectOptions(select, 'three');
      expect(choice.value).toBe('three');

      choice.setValue('one');
      expect(select).toHaveValue('one');
    });

    it('binds the value through formControlName', async () => {
      const user = userEvent.setup();
      const settings = new FormGroup({ choice: new FormControl('one') });
      await render(
        `<form [formGroup]="settings">
           <select prSelect formControlName="choice" aria-label="Choice">${OPTIONS}</select>
         </form>`,
        { imports: [PrSelect, ReactiveFormsModule], componentProperties: { settings } },
      );

      await user.selectOptions(screen.getByRole('combobox', { name: 'Choice' }), 'two');
      expect(settings.value).toEqual({ choice: 'two' });
    });

    it('binds options with [ngValue]', async () => {
      const user = userEvent.setup();
      const one = { id: 1 };
      const two = { id: 2 };
      const choice = new FormControl(one);
      await render(
        `<select prSelect [formControl]="choice" aria-label="Choice">
           <option [ngValue]="one">Choice one</option>
           <option [ngValue]="two">Choice two</option>
         </select>`,
        {
          imports: [PrSelect, ReactiveFormsModule],
          componentProperties: { choice, one, two },
        },
      );
      const select = screen.getByRole('combobox', { name: 'Choice' }) as HTMLSelectElement;
      expect(select.selectedOptions[0]).toHaveTextContent('Choice one');

      await user.selectOptions(select, 'Choice two');
      expect(choice.value).toBe(two);
    });

    it('is disabled while the control is disabled, also from the start', async () => {
      const choice = new FormControl({ value: 'one', disabled: true });
      await render(
        `<select prSelect [formControl]="choice" aria-label="Choice">${OPTIONS}</select>`,
        {
          imports: [PrSelect, ReactiveFormsModule],
          componentProperties: { choice },
        },
      );
      const select = screen.getByRole('combobox', { name: 'Choice' });
      expect(select).toBeDisabled();

      choice.enable();
      expect(select).toBeEnabled();
    });

    it('marks the control as touched when the select loses focus', async () => {
      const user = userEvent.setup();
      const choice = new FormControl('one');
      await render(
        `<select prSelect [formControl]="choice" aria-label="Choice">${OPTIONS}</select>`,
        {
          imports: [PrSelect, ReactiveFormsModule],
          componentProperties: { choice },
        },
      );

      await user.click(screen.getByRole('combobox', { name: 'Choice' }));
      await user.tab();

      expect(choice.touched).toBe(true);
    });

    it('shows the placeholder for an empty value and for null', async () => {
      const choice = new FormControl<string | null>('');
      const { fixture } = await render(
        `<select prSelect placeholder="Pick a choice" [formControl]="choice" aria-label="Choice">
           ${OPTIONS}
         </select>`,
        { imports: [PrSelect, ReactiveFormsModule], componentProperties: { choice } },
      );
      const select = screen.getByRole('combobox', { name: 'Choice' });
      expect(option('Pick a choice').selected).toBe(true);

      choice.setValue('two');
      expect(select).toHaveValue('two');

      choice.setValue(null);
      await fixture.whenStable();
      expect(option('Pick a choice').selected).toBe(true);
      expect(choice.value).toBeNull();
    });

    it('locks the placeholder and shows the required marker for a required validator', async () => {
      const user = userEvent.setup();
      const choice = new FormControl('', Validators.required);
      const { fixture } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Choice</label>
           <select prSelect placeholder="Pick a choice" [formControl]="choice">${OPTIONS}</select>
         </pr-form-control>`,
        { imports: [...FORM_CONTROL, ReactiveFormsModule], componentProperties: { choice } },
      );
      const select = screen.getByRole('combobox', { name: withMarker('Choice') });
      expect(select).toHaveAttribute('aria-required', 'true');
      expect(option('Pick a choice').selected).toBe(true);
      expect(option('Pick a choice')).toBeDisabled();
      expect(option('Pick a choice')).toHaveAttribute('hidden');

      await user.selectOptions(select, 'one');
      expect(choice.value).toBe('one');
      await user.selectOptions(select, '');
      expect(choice.value).toBe('one');

      choice.removeValidators(Validators.required);
      choice.updateValueAndValidity();
      await fixture.whenStable();
      expect(select).toHaveAccessibleName('Choice');
      expect(option('Pick a choice')).toBeEnabled();
    });
  });

  describe('with Template-driven Forms (ngModel)', () => {
    const template = `
      <select prSelect placeholder="Pick a choice" [(ngModel)]="choice" [disabled]="locked"
              #model="ngModel" aria-label="Choice">${OPTIONS}</select>
      <p>Value: {{ choice }}</p>
      <p>Touched: {{ model.touched }}</p>
    `;

    it('binds the value both ways', async () => {
      const user = userEvent.setup();
      const { rerender } = await render(template, {
        imports: [PrSelect, FormsModule],
        componentProperties: { choice: 'two', locked: false },
      });
      const select = screen.getByRole('combobox', { name: 'Choice' });
      await vi.waitFor(() => expect(select).toHaveValue('two'));

      await user.selectOptions(select, 'three');
      expect(await screen.findByText('Value: three')).toBeInTheDocument();

      await rerender({ componentProperties: { choice: 'one' }, partialUpdate: true });
      await vi.waitFor(() => expect(select).toHaveValue('one'));
    });

    it('shows the placeholder while the model has no value', async () => {
      await render(template, {
        imports: [PrSelect, FormsModule],
        componentProperties: { choice: undefined, locked: false },
      });

      await vi.waitFor(() => expect(option('Pick a choice').selected).toBe(true));
    });

    it('is disabled while the binding is disabled', async () => {
      const { rerender } = await render(template, {
        imports: [PrSelect, FormsModule],
        componentProperties: { choice: 'one', locked: true },
      });
      const select = screen.getByRole('combobox', { name: 'Choice' });

      await vi.waitFor(() => expect(select).toBeDisabled());

      await rerender({ componentProperties: { locked: false }, partialUpdate: true });
      await vi.waitFor(() => expect(select).toBeEnabled());
    });

    it('marks the model as touched when the select loses focus', async () => {
      const user = userEvent.setup();
      await render(template, {
        imports: [PrSelect, FormsModule],
        componentProperties: { choice: 'one', locked: false },
      });

      await user.click(screen.getByRole('combobox', { name: 'Choice' }));
      await user.tab();

      expect(await screen.findByText('Touched: true')).toBeInTheDocument();
    });
  });

  describe('with Signal Forms ([formField])', () => {
    @Component({
      imports: [PrFormControl, PrFormControlLabel, PrFormControlValidation, PrSelect, FormField],
      template: `
        <pr-form-control>
          <!-- The rule cannot see that the Form Control sets the label's for. -->
          <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
          <label prFormControlLabel>Choice</label>
          <select prSelect placeholder="Pick a choice" [formField]="settings.choice">
            <option value="one">Choice one</option>
            <option value="two">Choice two</option>
          </select>
          @if (settings.choice().touched() && settings.choice().invalid()) {
            <pr-form-control-validation variant="error">Pick a choice</pr-form-control-validation>
          }
        </pr-form-control>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class SignalFormsHost {
      readonly model = signal({ choice: '' });
      readonly mandatory = signal(true);
      readonly locked = signal(false);
      readonly settings = form(this.model, (path) => {
        required(path.choice, { when: () => this.mandatory() });
        disabled(path.choice, { when: () => this.locked() });
      });
    }

    it('binds the value both ways', async () => {
      const user = userEvent.setup();
      const { fixture } = await render(SignalFormsHost);
      const select = screen.getByRole('combobox', { name: withMarker('Choice') });
      expect(select).toHaveValue('');

      await user.selectOptions(select, 'two');
      expect(fixture.componentInstance.model()).toEqual({ choice: 'two' });

      fixture.componentInstance.model.set({ choice: 'one' });
      await fixture.whenStable();
      expect(select).toHaveValue('one');
    });

    it('locks the placeholder while the field is required', async () => {
      const { fixture } = await render(SignalFormsHost);
      const placeholder = screen.getByText('Pick a choice', { selector: 'option' });
      expect(placeholder).toBeDisabled();
      expect(placeholder).toHaveAttribute('hidden');

      fixture.componentInstance.mandatory.set(false);
      await fixture.whenStable();
      expect(placeholder).toBeEnabled();
      expect(placeholder).not.toHaveAttribute('hidden');
    });

    it('is disabled while the field is disabled', async () => {
      const { fixture } = await render(SignalFormsHost);
      const select = screen.getByRole('combobox', { name: withMarker('Choice') });

      fixture.componentInstance.locked.set(true);
      await fixture.whenStable();
      expect(select).toBeDisabled();

      fixture.componentInstance.locked.set(false);
      await fixture.whenStable();
      expect(select).toBeEnabled();
    });

    it('shows the error state once the field is touched without a choice', async () => {
      const user = userEvent.setup();
      await render(SignalFormsHost);
      const select = screen.getByRole('combobox', { name: withMarker('Choice') });
      expect(select).toHaveAttribute('aria-invalid', 'false');

      await user.click(select);
      await user.tab();

      expect(
        await screen.findByText('Pick a choice', { selector: '[id$=validationMessage]' }),
      ).toBeInTheDocument();
      expect(select).toHaveAttribute('aria-invalid', 'true');
      expect(select).toHaveAttribute('data-validation', 'error');
    });
  });
});
