import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, disabled, form } from '@angular/forms/signals';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PrCheckbox } from 'ngx-primer/checkbox';
import {
  PrCheckboxGroup,
  PrCheckboxGroupCaption,
  PrCheckboxGroupLabel,
  PrCheckboxGroupValidation,
} from 'ngx-primer/checkbox-group';
import { PrFormControl, PrFormControlLabel } from 'ngx-primer/form-control';
import { providePrimerI18n } from 'ngx-primer/i18n';
import { PrTextInput } from 'ngx-primer/text-input';

const PARTS = [
  PrCheckboxGroup,
  PrCheckboxGroupLabel,
  PrCheckboxGroupCaption,
  PrCheckboxGroupValidation,
  PrFormControl,
  PrFormControlLabel,
  PrCheckbox,
];

const choices = `
  <pr-form-control>
    <input type="checkbox" prCheckbox value="one" />
    <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
    <label prFormControlLabel>Choice one</label>
  </pr-form-control>
  <pr-form-control>
    <input type="checkbox" prCheckbox value="two" />
    <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
    <label prFormControlLabel>Choice two</label>
  </pr-form-control>
`;

function checkbox(name: string): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('checkbox', { name });
}

describe('PrCheckboxGroup', () => {
  describe('as a group', () => {
    it('is announced as a group named by its label and described by its Caption', async () => {
      const { container } = await render(
        `<pr-checkbox-group>
           <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
           <pr-checkbox-group-caption>Pick any</pr-checkbox-group-caption>
           ${choices}
         </pr-checkbox-group>`,
        { imports: PARTS },
      );

      const group = screen.getByRole('group', { name: 'Choices' });
      expect(group.tagName).toBe('FIELDSET');
      expect(group).toHaveAccessibleDescription('Pick any');
      expect(within(group).getAllByRole('checkbox')).toHaveLength(2);
      expect(container.querySelector('pr-checkbox-group')).toHaveAttribute(
        'data-component',
        'CheckboxGroup',
      );
      expect(screen.getByText('Choices').closest('pr-checkbox-group-label')).toHaveAttribute(
        'data-component',
        'CheckboxGroup.Label',
      );
      expect(screen.getByText('Pick any')).toHaveAttribute(
        'data-component',
        'CheckboxGroup.Caption',
      );
    });

    it('is described by its Validation Message, and an error marks every Checkbox invalid', async () => {
      const { rerender } = await render(
        `<pr-checkbox-group>
           <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
           ${choices}
           @if (variant) {
             <pr-checkbox-group-validation [variant]="variant">{{ message }}</pr-checkbox-group-validation>
           }
         </pr-checkbox-group>`,
        {
          imports: PARTS,
          componentProperties: { variant: 'error', message: 'Choose at least one' } as {
            variant: 'error' | 'success' | null;
            message: string;
          },
        },
      );
      const group = screen.getByRole('group', { name: 'Choices' });

      expect(group).toHaveAccessibleDescription('Choose at least one');
      // ARIA does not support aria-invalid on role group: the Checkboxes carry it instead.
      expect(group).not.toHaveAttribute('aria-invalid');
      for (const input of within(group).getAllByRole('checkbox')) {
        expect(input).toHaveAttribute('aria-invalid', 'true');
      }

      await rerender({
        componentProperties: { variant: 'success', message: 'Great job!' },
        partialUpdate: true,
      });
      expect(group).toHaveAccessibleDescription('Great job!');
      for (const input of within(group).getAllByRole('checkbox')) {
        expect(input).not.toHaveAttribute('aria-invalid');
      }

      await rerender({ componentProperties: { variant: null }, partialUpdate: true });
      expect(group).not.toHaveAccessibleDescription();
    });

    it('does not pass its error to a text Field inside it', async () => {
      await render(
        `<pr-checkbox-group>
           <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
           ${choices}
           <pr-form-control>
             <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
             <label prFormControlLabel>Other</label>
             <input prTextInput />
           </pr-form-control>
           <pr-checkbox-group-validation variant="error">Choose at least one</pr-checkbox-group-validation>
         </pr-checkbox-group>`,
        { imports: [...PARTS, PrTextInput] },
      );

      expect(checkbox('Choice one')).toHaveAttribute('aria-invalid', 'true');
      const other = screen.getByRole('textbox', { name: 'Other' });
      expect(other).not.toHaveAttribute('aria-invalid');
      expect(other).not.toHaveAttribute('data-validation');
    });

    it('can be labelled by another element with aria-labelledby', async () => {
      const { container } = await render(
        `<h2 id="choice-heading">External label</h2>
         <pr-checkbox-group aria-labelledby="choice-heading">${choices}</pr-checkbox-group>`,
        { imports: PARTS },
      );

      screen.getByRole('group', { name: 'External label' });
      expect(container.querySelector('pr-checkbox-group')).not.toHaveAttribute('aria-labelledby');
    });

    it('shows a required marker and tells screen readers that the group is required', async () => {
      await render(
        `<pr-checkbox-group required>
           <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
           ${choices}
         </pr-checkbox-group>
         <pr-checkbox-group required aria-labelledby="external">
           <span id="external">External</span>
         </pr-checkbox-group>`,
        {
          imports: PARTS,
          providers: [providePrimerI18n({ checkboxGroup: { requiredSrText: ', Pflichtfeld' } })],
        },
      );

      expect(screen.getByText('*')).toBeVisible();
      expect(screen.getByRole('group', { name: /^Choices/ })).toHaveAccessibleName(
        /^Choices\s*\*\s*, Pflichtfeld$/,
      );
      // Without a legend, the required text describes the group.
      expect(screen.getByRole('group', { name: 'External' })).toHaveAccessibleDescription(
        ', Pflichtfeld',
      );
      // Required means "choose at least one": the Checkboxes themselves are not required.
      expect(checkbox('Choice one')).not.toBeRequired();
    });

    it('disables the fieldset, every Checkbox, and the look of its label and Form Controls', async () => {
      await render(
        `<pr-checkbox-group disabled>
           <pr-checkbox-group-label>Choices</pr-checkbox-group-label>
           ${choices}
         </pr-checkbox-group>`,
        { imports: PARTS },
      );

      expect(screen.getByRole<HTMLFieldSetElement>('group').disabled).toBe(true);
      expect(checkbox('Choice one').disabled).toBe(true);
      expect(checkbox('Choice two').disabled).toBe(true);
      expect(screen.getByText('Choices').closest('pr-checkbox-group-label')).toHaveAttribute(
        'data-label-disabled',
      );
      expect(screen.getByText('Choice two').closest('label')).toHaveAttribute(
        'data-control-disabled',
      );
    });
  });

  // The group has no value: every Checkbox binds its own, with any kind of Angular forms.
  describe('with Checkboxes bound one by one', () => {
    it('works with Reactive Forms (formControlName)', async () => {
      const user = userEvent.setup();
      const notifications = new FormGroup({
        email: new FormControl(true),
        web: new FormControl(false),
      });
      await render(
        `<pr-checkbox-group [formGroup]="notifications">
           <pr-checkbox-group-label>Notifications</pr-checkbox-group-label>
           <pr-form-control>
             <input type="checkbox" prCheckbox formControlName="email" />
             <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
             <label prFormControlLabel>Email</label>
           </pr-form-control>
           <pr-form-control>
             <input type="checkbox" prCheckbox formControlName="web" />
             <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
             <label prFormControlLabel>Web</label>
           </pr-form-control>
         </pr-checkbox-group>`,
        { imports: [...PARTS, ReactiveFormsModule], componentProperties: { notifications } },
      );
      expect(checkbox('Email')).toBeChecked();
      expect(checkbox('Web')).not.toBeChecked();

      await user.click(checkbox('Web'));
      expect(notifications.value).toEqual({ email: true, web: true });

      notifications.controls.email.setValue(false);
      expect(checkbox('Email')).not.toBeChecked();

      notifications.controls.web.disable();
      await vi.waitFor(() => expect(checkbox('Web')).toBeDisabled());
      expect(checkbox('Email')).toBeEnabled();
    });

    it('works with Template-driven Forms (ngModel)', async () => {
      const user = userEvent.setup();
      await render(
        `<pr-checkbox-group>
           <pr-checkbox-group-label>Notifications</pr-checkbox-group-label>
           <pr-form-control>
             <input type="checkbox" prCheckbox [(ngModel)]="email" />
             <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
             <label prFormControlLabel>Email</label>
           </pr-form-control>
           <pr-form-control>
             <input type="checkbox" prCheckbox [(ngModel)]="web" />
             <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
             <label prFormControlLabel>Web</label>
           </pr-form-control>
         </pr-checkbox-group>
         <p>Email: {{ email }}, web: {{ web }}</p>`,
        { imports: [...PARTS, FormsModule], componentProperties: { email: false, web: true } },
      );
      await vi.waitFor(() => expect(checkbox('Web')).toBeChecked());

      await user.click(checkbox('Email'));
      expect(await screen.findByText('Email: true, web: true')).toBeInTheDocument();
    });

    it('works with Signal Forms ([formField])', async () => {
      @Component({
        imports: [
          PrCheckboxGroup,
          PrCheckboxGroupLabel,
          PrFormControl,
          PrFormControlLabel,
          PrCheckbox,
          FormField,
        ],
        template: `
          <pr-checkbox-group>
            <pr-checkbox-group-label>Notifications</pr-checkbox-group-label>
            <pr-form-control>
              <input type="checkbox" prCheckbox [formField]="settings.email" />
              <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
              <label prFormControlLabel>Email</label>
            </pr-form-control>
            <pr-form-control>
              <input type="checkbox" prCheckbox [formField]="settings.web" />
              <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
              <label prFormControlLabel>Web</label>
            </pr-form-control>
          </pr-checkbox-group>
        `,
        changeDetection: ChangeDetectionStrategy.OnPush,
      })
      class SignalFormsHost {
        readonly model = signal({ email: true, web: false });
        readonly webLocked = signal(false);
        readonly settings = form(this.model, (path) => {
          disabled(path.web, { when: () => this.webLocked() });
        });
      }

      const user = userEvent.setup();
      const { fixture } = await render(SignalFormsHost);
      expect(checkbox('Email')).toBeChecked();

      await user.click(checkbox('Web'));
      expect(fixture.componentInstance.model()).toEqual({ email: true, web: true });

      fixture.componentInstance.webLocked.set(true);
      await fixture.whenStable();
      expect(checkbox('Web')).toBeDisabled();
      expect(checkbox('Email')).toBeEnabled();
    });
  });
});
