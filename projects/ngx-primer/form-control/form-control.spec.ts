import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { disabled, FormField, form, required } from '@angular/forms/signals';
import { render, screen } from '@testing-library/angular';
import { PrCheckbox } from 'ngx-primer/checkbox';
import {
  PrFormControl,
  PrFormControlCaption,
  PrFormControlLabel,
  PrFormControlLeadingVisual,
  PrFormControlValidation,
} from 'ngx-primer/form-control';
import { PrRadio } from 'ngx-primer/radio';
import { PrSelect } from 'ngx-primer/select';
import { PrTextInput } from 'ngx-primer/text-input';
import { PrTextarea } from 'ngx-primer/textarea';

const PARTS = [
  PrFormControl,
  PrFormControlLabel,
  PrFormControlCaption,
  PrFormControlValidation,
  PrFormControlLeadingVisual,
  PrTextInput,
];

/** The `<label>` whose text contains `text`. */
function labelOf(text: string): HTMLLabelElement {
  const label = screen.getByText(text).closest('label');
  if (!label) throw new Error(`no label with "${text}"`);
  return label;
}

/** Accessible name of a label text followed by the required marker. */
const withMarker = (text: string) => new RegExp(`^${text}\\s*\\*$`);

describe('PrFormControl', () => {
  describe('wiring', () => {
    it('names the field with its label', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput />
         </pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input.id).toMatch(/^pr-form-control-\d+$/);
      expect(labelOf('Name')).toHaveAttribute('for', input.id);
    });

    it('gives every Form Control its own id', async () => {
      await render(
        `<pr-form-control><label prFormControlLabel>First</label><input prTextInput /></pr-form-control>
         <pr-form-control><label prFormControlLabel>Last</label><input prTextInput /></pr-form-control>`,
        { imports: PARTS },
      );

      const first = screen.getByRole('textbox', { name: 'First' });
      const last = screen.getByRole('textbox', { name: 'Last' });
      expect(first.id).not.toBe(last.id);
    });

    it('keeps an id the app sets on the field', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Email</label>
           <input prTextInput id="email" />
         </pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: 'Email' });
      expect(input).toHaveAttribute('id', 'email');
      expect(labelOf('Email')).toHaveAttribute('for', 'email');
    });

    it('follows a bound id', async () => {
      const { rerender } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Email</label>
           <input prTextInput [id]="fieldId" />
         </pr-form-control>`,
        { imports: PARTS, componentProperties: { fieldId: 'email' } },
      );

      await rerender({ componentProperties: { fieldId: 'work-email' } });

      expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('id', 'work-email');
    });

    it('finds a field that is wrapped in another element', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <div><input prTextInput /></div>
         </pr-form-control>`,
        { imports: PARTS },
      );

      expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
    });

    it('describes the field with its Caption', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput />
           <pr-form-control-caption>Your full name</pr-form-control-caption>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveAccessibleDescription('Your full name');
      expect(input).toHaveAttribute('aria-describedby', `${input.id}-caption`);
    });

    it('describes the field with the Validation Message first, then the Caption', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput />
           <pr-form-control-caption>Your full name</pr-form-control-caption>
           <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveAccessibleDescription('Name cannot be empty Your full name');
      expect(input).toHaveAttribute(
        'aria-describedby',
        `${input.id}-validationMessage ${input.id}-caption`,
      );
    });

    it('keeps the ids the app adds to aria-describedby, after its own', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput aria-describedby="name-hint" />
           <pr-form-control-caption>Your full name</pr-form-control-caption>
         </pr-form-control>
         <p id="name-hint">Shown on your profile</p>`,
        { imports: PARTS },
      );

      expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAccessibleDescription(
        'Your full name Shown on your profile',
      );
    });

    it.each([
      ['TextInput', 'textbox', `<input prTextInput [aria-describedby]="hint" />`],
      ['Textarea', 'textbox', `<textarea prTextarea [aria-describedby]="hint"></textarea>`],
      [
        'Select',
        'combobox',
        `<select prSelect [aria-describedby]="hint"><option>One</option></select>`,
      ],
      ['Checkbox', 'checkbox', `<input type="checkbox" prCheckbox [aria-describedby]="hint" />`],
      ['Radio', 'radio', `<input type="radio" prRadio [aria-describedby]="hint" />`],
    ])('follows a bound aria-describedby on a %s', async (_name, role, field) => {
      const { rerender } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           ${field}
           <pr-form-control-caption>Caption</pr-form-control-caption>
         </pr-form-control>
         <p id="hint-a">Hint A</p>
         <p id="hint-b">Hint B</p>`,
        {
          imports: [...PARTS, PrTextarea, PrSelect, PrCheckbox, PrRadio],
          componentProperties: { hint: 'hint-a' as string | undefined },
        },
      );
      const element = screen.getByRole(role, { name: 'Name' });
      expect(element).toHaveAccessibleDescription('Caption Hint A');

      await rerender({ componentProperties: { hint: 'hint-b' }, partialUpdate: true });
      expect(element).toHaveAccessibleDescription('Caption Hint B');

      await rerender({ componentProperties: { hint: undefined }, partialUpdate: true });
      expect(element).toHaveAccessibleDescription('Caption');
    });

    it('has no aria-describedby without Caption and Validation Message', async () => {
      await render(
        `<pr-form-control><label prFormControlLabel>Name</label><input prTextInput /></pr-form-control>`,
        { imports: PARTS },
      );

      expect(screen.getByRole('textbox', { name: 'Name' })).not.toHaveAttribute('aria-describedby');
    });

    it('names the field with a visually hidden label', async () => {
      const { container } = await render(
        `<pr-form-control>
           <label prFormControlLabel visuallyHidden>Search</label>
           <input prTextInput />
         </pr-form-control>`,
        { imports: PARTS },
      );

      expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
      expect(labelOf('Search')).toHaveAttribute('data-visually-hidden');
      expect(container.querySelector('pr-form-control')).not.toHaveAttribute('data-has-label');
    });

    it('lets a label pass through other attributes', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel class="extra" data-testid="label">Name</label>
           <input prTextInput />
         </pr-form-control>`,
        { imports: PARTS },
      );

      const label = screen.getByTestId('label');
      expect(label).toHaveClass('extra');
      expect(label).toHaveClass('pr-InputLabel');
    });
  });

  describe('Validation Message', () => {
    it('marks the field as invalid on error', async () => {
      const { container } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput />
           <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('data-validation', 'error');
      const icon = container.querySelector('pr-form-control-validation svg');
      expect(icon).toHaveClass('octicon-alert-fill');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    it('does not mark the field as invalid on success', async () => {
      const { container } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Username</label>
           <input prTextInput />
           <pr-form-control-validation variant="success">monalisa is available</pr-form-control-validation>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: 'Username' });
      expect(input).not.toHaveAttribute('aria-invalid');
      expect(input).toHaveAttribute('data-validation', 'success');
      expect(input).toHaveAccessibleDescription('monalisa is available');
      expect(container.querySelector('pr-form-control-validation svg')).toHaveClass(
        'octicon-check-circle-fill',
      );
    });

    it('follows a Validation Message that comes and goes', async () => {
      const { rerender } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput />
           @if (invalid) {
             <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
           }
         </pr-form-control>`,
        { imports: PARTS, componentProperties: { invalid: false } },
      );
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).not.toHaveAttribute('aria-invalid');

      await rerender({ componentProperties: { invalid: true } });
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAccessibleDescription('Name cannot be empty');

      await rerender({ componentProperties: { invalid: false } });
      expect(input).not.toHaveAttribute('aria-invalid');
      expect(input).not.toHaveAttribute('aria-describedby');
      expect(screen.queryByText('Name cannot be empty')).not.toBeInTheDocument();
    });

    it("lets the field's own validation status win", async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput validationStatus="success" />
           <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveAttribute('data-validation', 'success');
      expect(input).not.toHaveAttribute('aria-invalid');
    });
  });

  describe('required', () => {
    it('shows the required marker for a required field', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput required />
         </pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: withMarker('Name') });
      expect(input).toBeRequired();
      expect(input).toHaveAttribute('aria-required', 'true');
    });

    it('shows no marker for an optional field', async () => {
      await render(
        `<pr-form-control><label prFormControlLabel>Name</label><input prTextInput /></pr-form-control>`,
        { imports: PARTS },
      );

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).not.toBeRequired();
      expect(input).not.toHaveAttribute('aria-required');
    });

    it('hides the marker from screen readers without requiredIndicator', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel [requiredIndicator]="false">Name</label>
           <input prTextInput required />
         </pr-form-control>`,
        { imports: PARTS },
      );

      expect(screen.getByRole('textbox', { name: 'Name' })).toBeRequired();
      expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    });

    it('shows a custom requiredText', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel requiredText="(required)">Name</label>
           <input prTextInput required />
         </pr-form-control>`,
        { imports: PARTS },
      );

      expect(screen.getByRole('textbox', { name: /^Name\s*\(required\)$/ })).toBeInTheDocument();
    });

    it('shows no requiredText while the field is optional', async () => {
      const { rerender } = await render(
        `<pr-form-control>
           <label prFormControlLabel requiredText="(required)">Name</label>
           <input prTextInput [required]="mandatory" />
         </pr-form-control>`,
        { imports: PARTS, componentProperties: { mandatory: false } },
      );
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(screen.queryByText('(required)')).not.toBeInTheDocument();

      await rerender({ componentProperties: { mandatory: true } });
      expect(input).toHaveAccessibleName(/^Name\s*\(required\)$/);
    });

    it('follows a bound required attribute', async () => {
      const { rerender } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput [required]="mandatory" />
         </pr-form-control>`,
        { imports: PARTS, componentProperties: { mandatory: false } },
      );
      const input = screen.getByRole('textbox', { name: 'Name' });

      await rerender({ componentProperties: { mandatory: true } });
      expect(input).toBeRequired();
      expect(input).toHaveAccessibleName(withMarker('Name'));

      await rerender({ componentProperties: { mandatory: false } });
      expect(input).not.toBeRequired();
      expect(input).toHaveAccessibleName('Name');
    });
  });

  describe('disabled', () => {
    it('shows the disabled look for a disabled field', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput disabled />
           <pr-form-control-caption>Your full name</pr-form-control-caption>
         </pr-form-control>`,
        { imports: PARTS },
      );

      expect(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled();
      expect(labelOf('Name')).toHaveAttribute('data-control-disabled');
      expect(screen.getByText('Your full name')).toHaveAttribute('data-control-disabled');
    });

    it('follows a bound disabled attribute', async () => {
      const { rerender } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput [disabled]="busy" />
         </pr-form-control>`,
        { imports: PARTS, componentProperties: { busy: true } },
      );
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toBeDisabled();
      expect(labelOf('Name')).toHaveAttribute('data-control-disabled');

      await rerender({ componentProperties: { busy: false } });
      expect(input).toBeEnabled();
      expect(labelOf('Name')).not.toHaveAttribute('data-control-disabled');
    });
  });

  describe('with Reactive Forms', () => {
    it('shows the marker while the control has a required validator', async () => {
      const name = new FormControl('', Validators.required);
      const { fixture } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput [formControl]="name" />
         </pr-form-control>`,
        { imports: [...PARTS, ReactiveFormsModule], componentProperties: { name } },
      );
      const input = screen.getByRole('textbox', { name: withMarker('Name') });
      expect(input).toHaveAttribute('aria-required', 'true');

      name.removeValidators(Validators.required);
      name.updateValueAndValidity();
      await fixture.whenStable();
      expect(input).toHaveAccessibleName('Name');
      expect(input).not.toHaveAttribute('aria-required');

      name.addValidators(Validators.required);
      name.updateValueAndValidity();
      await fixture.whenStable();
      expect(input).toHaveAccessibleName(withMarker('Name'));
    });

    it('shows the marker for a required control bound with formControlName', async () => {
      const profile = new FormGroup({ name: new FormControl('', Validators.required) });
      await render(
        `<form [formGroup]="profile">
           <pr-form-control>
             <label prFormControlLabel>Name</label>
             <input prTextInput formControlName="name" />
           </pr-form-control>
         </form>`,
        { imports: [...PARTS, ReactiveFormsModule], componentProperties: { profile } },
      );

      expect(screen.getByRole('textbox', { name: withMarker('Name') })).toBeInTheDocument();
    });

    it('shows the disabled look while the control is disabled', async () => {
      const name = new FormControl({ value: 'Mona', disabled: true });
      const { fixture } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput [formControl]="name" />
         </pr-form-control>`,
        { imports: [...PARTS, ReactiveFormsModule], componentProperties: { name } },
      );
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toBeDisabled();
      expect(labelOf('Name')).toHaveAttribute('data-control-disabled');

      name.enable();
      await fixture.whenStable();
      expect(input).toBeEnabled();
      expect(labelOf('Name')).not.toHaveAttribute('data-control-disabled');

      name.disable();
      await fixture.whenStable();
      expect(input).toBeDisabled();
      expect(labelOf('Name')).toHaveAttribute('data-control-disabled');
    });

    it('follows a control that is swapped', async () => {
      const optional = new FormControl('');
      const mandatory = new FormControl('', Validators.required);
      const { rerender } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput [formControl]="control" />
         </pr-form-control>`,
        {
          imports: [...PARTS, ReactiveFormsModule],
          componentProperties: { control: optional },
        },
      );
      const input = screen.getByRole('textbox', { name: 'Name' });

      await rerender({ componentProperties: { control: mandatory } });

      expect(input).toHaveAccessibleName(withMarker('Name'));
    });
  });

  describe('with Template-driven Forms (ngModel)', () => {
    const template = `
      <pr-form-control>
        <label prFormControlLabel>Name</label>
        <input prTextInput [(ngModel)]="name" [required]="mandatory" [disabled]="locked" />
      </pr-form-control>
    `;

    it('shows the marker while the field is required', async () => {
      const { rerender } = await render(template, {
        imports: [...PARTS, FormsModule],
        componentProperties: { name: '', mandatory: true, locked: false },
      });
      const input = screen.getByRole('textbox', { name: withMarker('Name') });
      expect(input).toBeRequired();

      await rerender({ componentProperties: { mandatory: false }, partialUpdate: true });
      await vi.waitFor(() => expect(input).toHaveAccessibleName('Name'));
    });

    it('shows the disabled look while the binding is disabled', async () => {
      const { rerender } = await render(template, {
        imports: [...PARTS, FormsModule],
        componentProperties: { name: 'Mona', mandatory: false, locked: true },
      });
      const input = screen.getByRole('textbox', { name: 'Name' });
      await vi.waitFor(() => expect(input).toBeDisabled());
      expect(labelOf('Name')).toHaveAttribute('data-control-disabled');

      await rerender({ componentProperties: { locked: false }, partialUpdate: true });
      await vi.waitFor(() => expect(input).toBeEnabled());
      await vi.waitFor(() => expect(labelOf('Name')).not.toHaveAttribute('data-control-disabled'));
    });

    it('shows the marker for the static required attribute', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput [(ngModel)]="name" required />
         </pr-form-control>`,
        { imports: [...PARTS, FormsModule], componentProperties: { name: '' } },
      );

      expect(screen.getByRole('textbox', { name: withMarker('Name') })).toBeRequired();
    });
  });

  describe('with Signal Forms ([formField])', () => {
    @Component({
      imports: [PrFormControl, PrFormControlLabel, PrFormControlValidation, PrTextInput, FormField],
      template: `
        <pr-form-control>
          <!-- The rule cannot see that the Form Control sets the label's for. -->
          <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
          <label prFormControlLabel>Name</label>
          <input prTextInput [formField]="profile.name" />
          @if (profile.name().touched() && profile.name().invalid()) {
            <pr-form-control-validation variant="error"
              >Name cannot be empty</pr-form-control-validation
            >
          }
        </pr-form-control>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class SignalFormsHost {
      readonly model = signal({ name: '' });
      readonly mandatory = signal(true);
      readonly locked = signal(false);
      readonly profile = form(this.model, (path) => {
        required(path.name, { when: () => this.mandatory() });
        disabled(path.name, { when: () => this.locked() });
      });
    }

    it('shows the marker while the field is required', async () => {
      const { fixture } = await render(SignalFormsHost);
      const input = screen.getByRole('textbox', { name: withMarker('Name') });
      expect(input).toBeRequired();

      fixture.componentInstance.mandatory.set(false);
      await fixture.whenStable();
      expect(input).toHaveAccessibleName('Name');
      expect(input).not.toBeRequired();
    });

    it('shows the disabled look while the field is disabled', async () => {
      const { fixture } = await render(SignalFormsHost);
      const input = screen.getByRole('textbox', { name: withMarker('Name') });

      fixture.componentInstance.locked.set(true);
      await fixture.whenStable();
      expect(input).toBeDisabled();
      expect(labelOf('Name')).toHaveAttribute('data-control-disabled');

      fixture.componentInstance.locked.set(false);
      await fixture.whenStable();
      expect(input).toBeEnabled();
      expect(labelOf('Name')).not.toHaveAttribute('data-control-disabled');
    });

    it('marks the field invalid once the error message shows', async () => {
      const { fixture } = await render(SignalFormsHost);
      const input = screen.getByRole('textbox', { name: withMarker('Name') });
      expect(input).not.toHaveAttribute('aria-invalid');

      fixture.componentInstance.profile.name().markAsTouched();
      await fixture.whenStable();

      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAccessibleDescription('Name cannot be empty');
    });
  });

  describe('layout', () => {
    it('puts the label above the field by default', async () => {
      const { container } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput />
           <pr-form-control-caption>Your full name</pr-form-control-caption>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const host = container.querySelector('pr-form-control');
      expect(host).toHaveClass('pr-FormControl-ControlVerticalLayout');
      expect(host).toHaveAttribute('data-component', 'FormControl');
      expect(host).toHaveAttribute('data-has-label');
      expect(Array.from(host?.children ?? []).map((child) => child.tagName)).toEqual([
        'LABEL',
        'INPUT',
        'PR-FORM-CONTROL-CAPTION',
      ]);
    });

    it('puts the field before the label in the horizontal layout', async () => {
      const { container } = await render(
        `<pr-form-control layout="horizontal">
           <label prFormControlLabel>Name</label>
           <input prTextInput />
           <pr-form-control-leading-visual><span>visual</span></pr-form-control-leading-visual>
           <pr-form-control-caption>Your full name</pr-form-control-caption>
           <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
         </pr-form-control>`,
        { imports: PARTS },
      );

      const host = container.querySelector('pr-form-control');
      expect(host).toHaveClass('pr-FormControl-ControlHorizontalLayout');
      expect(host).toHaveAttribute('data-has-leading-visual');
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(
        input.compareDocumentPosition(labelOf('Name')) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(screen.getByText('visual')).toBeInTheDocument();
      // A single choice shows no Validation Message, so it neither describes nor invalidates it.
      expect(screen.queryByText('Name cannot be empty')).not.toBeInTheDocument();
      expect(input).toHaveAccessibleDescription('Your full name');
      expect(input).not.toHaveAttribute('aria-invalid');
    });

    it('shows no Leading Visual in the vertical layout', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Name</label>
           <input prTextInput />
           <pr-form-control-leading-visual><span>visual</span></pr-form-control-leading-visual>
         </pr-form-control>`,
        { imports: PARTS },
      );

      expect(screen.queryByText('visual')).not.toBeInTheDocument();
    });

    it('warns in dev mode that a Checkbox or Radio shows no Validation Message', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        await render(
          `<pr-form-control>
             <input type="checkbox" prCheckbox />
             <label prFormControlLabel>Accept</label>
             <pr-form-control-validation variant="error">Accept the terms</pr-form-control-validation>
           </pr-form-control>`,
          { imports: [...PARTS, PrCheckbox] },
        );

        expect(screen.queryByText('Accept the terms')).not.toBeInTheDocument();
        expect(warn).toHaveBeenCalledWith(
          'PrFormControl: a Validation Message is not rendered for a single checkbox or radio (or in the horizontal layout). Show it for all options, e.g. in a CheckboxGroup or RadioGroup.',
        );
      } finally {
        warn.mockRestore();
      }
    });

    it('does not warn about a Validation Message in the vertical layout', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        await render(
          `<pr-form-control>
             <label prFormControlLabel>Name</label>
             <input prTextInput />
             <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
           </pr-form-control>`,
          { imports: PARTS },
        );

        expect(screen.getByText('Name cannot be empty')).toBeInTheDocument();
        expect(warn).not.toHaveBeenCalled();
      } finally {
        warn.mockRestore();
      }
    });
  });

  it('adds the styles of the Validation Message to the document once', async () => {
    await render(
      `<pr-form-control>
         <label prFormControlLabel>A</label><input prTextInput />
         <pr-form-control-validation variant="error">Wrong</pr-form-control-validation>
       </pr-form-control>
       <pr-form-control>
         <label prFormControlLabel>B</label><input prTextInput />
         <pr-form-control-validation variant="success">Right</pr-form-control-validation>
       </pr-form-control>`,
      { imports: PARTS },
    );

    const styles = Array.from(document.querySelectorAll('style')).filter((style) =>
      style.textContent?.includes('.pr-InputValidation'),
    );
    expect(styles).toHaveLength(1);
  });
});
