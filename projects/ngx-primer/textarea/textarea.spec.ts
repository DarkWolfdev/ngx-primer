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
import { PrTextarea, type PrTextareaValidationStatus } from 'ngx-primer/textarea';

const FORM_CONTROL = [
  PrFormControl,
  PrFormControlLabel,
  PrFormControlCaption,
  PrFormControlValidation,
  PrTextarea,
];

/** Accessible name of a label text followed by the required marker. */
const withMarker = (text: string) => new RegExp(`^${text}\\s*\\*$`);

describe('PrTextarea', () => {
  it('keeps the native textbox and its label', async () => {
    await render(`<label for="bio">Bio</label><textarea prTextarea id="bio"></textarea>`, {
      imports: [PrTextarea],
    });

    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea).toHaveAttribute('data-component', 'Textarea');
    expect(textarea).toHaveValue('');
  });

  it('keeps native attributes such as placeholder, maxlength, and aria-describedby', async () => {
    await render(
      `<textarea prTextarea placeholder="Tell us about yourself" maxlength="200" aria-label="Bio"
                 aria-describedby="hint"></textarea>
       <p id="hint">Markdown is supported</p>`,
      { imports: [PrTextarea] },
    );

    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(textarea).toHaveAttribute('placeholder', 'Tell us about yourself');
    expect(textarea).toHaveAttribute('maxlength', '200');
    expect(textarea).toHaveAccessibleDescription('Markdown is supported');
  });

  it('has 7 rows, 30 columns, and resizes both ways by default, as in Primer React', async () => {
    await render(`<textarea prTextarea aria-label="Bio"></textarea>`, { imports: [PrTextarea] });

    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(textarea).toHaveAttribute('rows', '7');
    expect(textarea).toHaveAttribute('cols', '30');
    expect(textarea).toHaveAttribute('data-resize', 'both');
    expect(textarea).not.toHaveAttribute('data-auto-size');
  });

  it('takes rows and cols from the app', async () => {
    await render(`<textarea prTextarea rows="3" [cols]="60" aria-label="Bio"></textarea>`, {
      imports: [PrTextarea],
    });

    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(textarea).toHaveAttribute('rows', '3');
    expect(textarea).toHaveAttribute('cols', '60');
  });

  it.each(['none', 'both', 'horizontal', 'vertical'])(
    'exposes resize="%s" as a data attribute',
    async (resize) => {
      await render(`<textarea prTextarea [resize]="resize" aria-label="Bio"></textarea>`, {
        imports: [PrTextarea],
        componentProperties: { resize },
      });

      expect(screen.getByRole('textbox', { name: 'Bio' })).toHaveAttribute('data-resize', resize);
    },
  );

  it('keeps resize when it grows with its content', async () => {
    await render(`<textarea prTextarea autoSize aria-label="Bio"></textarea>`, {
      imports: [PrTextarea],
    });

    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(textarea).toHaveAttribute('data-auto-size', 'true');
    expect(textarea).toHaveAttribute('data-resize', 'both');
  });

  it.each(['block', 'contrast'])('exposes %s as a data attribute when set', async (name) => {
    await render(
      `<textarea prTextarea ${name} aria-label="On"></textarea>
       <textarea prTextarea aria-label="Off"></textarea>`,
      { imports: [PrTextarea] },
    );

    expect(screen.getByRole('textbox', { name: 'On' })).toHaveAttribute(`data-${name}`, 'true');
    expect(screen.getByRole('textbox', { name: 'Off' })).not.toHaveAttribute(`data-${name}`);
  });

  it('sets the minimum and maximum height', async () => {
    await render(
      `<textarea prTextarea [minHeight]="100" [maxHeight]="200" aria-label="Bio"></textarea>`,
      { imports: [PrTextarea] },
    );

    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(textarea).toHaveStyle({ minHeight: '100px', maxHeight: '200px' });
  });

  describe('validation status', () => {
    it('is not invalid by default', async () => {
      await render(`<textarea prTextarea aria-label="Bio"></textarea>`, { imports: [PrTextarea] });

      const textarea = screen.getByRole('textbox', { name: 'Bio' });
      expect(textarea).toHaveAttribute('aria-invalid', 'false');
      expect(textarea).not.toHaveAttribute('data-validation');
    });

    it('marks the field as invalid on error', async () => {
      await render(`<textarea prTextarea validationStatus="error" aria-label="Bio"></textarea>`, {
        imports: [PrTextarea],
      });

      const textarea = screen.getByRole('textbox', { name: 'Bio' });
      expect(textarea).toHaveAttribute('data-validation', 'error');
      expect(textarea).toHaveAttribute('aria-invalid', 'true');
    });

    it('follows changes of the bound status', async () => {
      const { rerender } = await render(
        `<textarea prTextarea [validationStatus]="status" aria-label="Bio"></textarea>`,
        {
          imports: [PrTextarea],
          componentProperties: { status: 'error' as PrTextareaValidationStatus | undefined },
        },
      );

      await rerender({ componentProperties: { status: 'success' } });

      const textarea = screen.getByRole('textbox', { name: 'Bio' });
      expect(textarea).toHaveAttribute('data-validation', 'success');
      expect(textarea).toHaveAttribute('aria-invalid', 'false');
    });
  });

  it('follows bound disabled and required attributes', async () => {
    const { rerender } = await render(
      `<textarea prTextarea [disabled]="busy" [required]="mandatory" aria-label="Bio"></textarea>`,
      { imports: [PrTextarea], componentProperties: { busy: true, mandatory: true } },
    );
    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(textarea).toBeDisabled();
    expect(textarea).toBeRequired();
    expect(textarea).toHaveAttribute('aria-required', 'true');

    await rerender({ componentProperties: { busy: false, mandatory: false } });
    expect(textarea).toBeEnabled();
    expect(textarea).not.toBeRequired();
    expect(textarea).not.toHaveAttribute('aria-required');
  });

  it('adds its styles to the document exactly once', async () => {
    await render(
      `<textarea prTextarea aria-label="First"></textarea><textarea prTextarea aria-label="Second"></textarea>`,
      { imports: [PrTextarea] },
    );

    const styles = Array.from(document.querySelectorAll('style'));
    expect(styles.filter((style) => style.textContent?.includes('.pr-Textarea'))).toHaveLength(1);
    expect(
      styles.filter((style) => style.textContent?.includes('.pr-TextInputWrapper')),
    ).toHaveLength(1);
  });

  it('accepts typing like any native textarea', async () => {
    const user = userEvent.setup();
    await render(`<textarea prTextarea aria-label="Bio"></textarea>`, { imports: [PrTextarea] });

    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    await user.type(textarea, 'Hello{Enter}World');

    expect(textarea).toHaveValue('Hello\nWorld');
  });

  describe('in a Form Control', () => {
    it('is named by the label and described by the Caption and Validation Message', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Bio</label>
           <textarea prTextarea></textarea>
           <pr-form-control-caption>A few words about you</pr-form-control-caption>
           <pr-form-control-validation variant="error">Bio is too long</pr-form-control-validation>
         </pr-form-control>`,
        { imports: FORM_CONTROL },
      );

      const textarea = screen.getByRole('textbox', { name: 'Bio' });
      expect(textarea.id).toMatch(/^pr-form-control-\d+$/);
      expect(textarea).toHaveAccessibleDescription('Bio is too long A few words about you');
      expect(textarea).toHaveAttribute('data-validation', 'error');
      expect(textarea).toHaveAttribute('aria-invalid', 'true');
    });

    it('shows the required marker and the disabled look', async () => {
      await render(
        `<pr-form-control>
           <label prFormControlLabel>Bio</label>
           <textarea prTextarea required disabled></textarea>
         </pr-form-control>`,
        { imports: FORM_CONTROL },
      );

      const textarea = screen.getByRole('textbox', { name: withMarker('Bio') });
      expect(textarea).toBeRequired();
      expect(screen.getByText('Bio').closest('label')).toHaveAttribute('data-control-disabled');
    });
  });

  // The three kinds of Angular forms bind the native textarea through Angular's own value
  // accessors / field binding. PrTextarea adds none and must not get in the way.
  describe('with Reactive Forms', () => {
    it('binds the value both ways through [formControl]', async () => {
      const user = userEvent.setup();
      const bio = new FormControl('Mona');
      await render(`<textarea prTextarea [formControl]="bio" aria-label="Bio"></textarea>`, {
        imports: [PrTextarea, ReactiveFormsModule],
        componentProperties: { bio },
      });
      const textarea = screen.getByRole('textbox', { name: 'Bio' });
      expect(textarea).toHaveValue('Mona');

      await user.type(textarea, '{Enter}Octocat');
      expect(bio.value).toBe('Mona\nOctocat');

      bio.setValue('Hubot');
      expect(textarea).toHaveValue('Hubot');
    });

    it('binds the value through formControlName', async () => {
      const user = userEvent.setup();
      const profile = new FormGroup({ bio: new FormControl('Mona') });
      await render(
        `<form [formGroup]="profile">
           <textarea prTextarea formControlName="bio" aria-label="Bio"></textarea>
         </form>`,
        { imports: [PrTextarea, ReactiveFormsModule], componentProperties: { profile } },
      );

      await user.type(screen.getByRole('textbox', { name: 'Bio' }), '!');
      expect(profile.value).toEqual({ bio: 'Mona!' });
    });

    it('is disabled while the control is disabled, also from the start', async () => {
      const bio = new FormControl({ value: 'Mona', disabled: true });
      await render(`<textarea prTextarea [formControl]="bio" aria-label="Bio"></textarea>`, {
        imports: [PrTextarea, ReactiveFormsModule],
        componentProperties: { bio },
      });
      const textarea = screen.getByRole('textbox', { name: 'Bio' });
      expect(textarea).toBeDisabled();

      bio.enable();
      expect(textarea).toBeEnabled();
    });

    it('shows the required marker in a Form Control for a required validator', async () => {
      const bio = new FormControl('', Validators.required);
      const { fixture } = await render(
        `<pr-form-control>
           <label prFormControlLabel>Bio</label>
           <textarea prTextarea [formControl]="bio"></textarea>
         </pr-form-control>`,
        { imports: [...FORM_CONTROL, ReactiveFormsModule], componentProperties: { bio } },
      );
      const textarea = screen.getByRole('textbox', { name: withMarker('Bio') });
      expect(textarea).toHaveAttribute('aria-required', 'true');

      bio.removeValidators(Validators.required);
      bio.updateValueAndValidity();
      await fixture.whenStable();
      expect(textarea).toHaveAccessibleName('Bio');
      expect(textarea).not.toHaveAttribute('aria-required');
    });

    it('marks the control as touched when the textarea loses focus', async () => {
      const user = userEvent.setup();
      const bio = new FormControl('Mona');
      await render(`<textarea prTextarea [formControl]="bio" aria-label="Bio"></textarea>`, {
        imports: [PrTextarea, ReactiveFormsModule],
        componentProperties: { bio },
      });

      await user.click(screen.getByRole('textbox', { name: 'Bio' }));
      await user.tab();

      expect(bio.touched).toBe(true);
    });
  });

  describe('with Template-driven Forms (ngModel)', () => {
    const template = `
      <textarea prTextarea [(ngModel)]="bio" [disabled]="locked" #model="ngModel" aria-label="Bio"></textarea>
      <p>Value: {{ bio }}</p>
      <p>Touched: {{ model.touched }}</p>
    `;

    it('binds the value both ways', async () => {
      const user = userEvent.setup();
      const { rerender } = await render(template, {
        imports: [PrTextarea, FormsModule],
        componentProperties: { bio: 'Mona', locked: false },
      });
      const textarea = await screen.findByDisplayValue('Mona');
      expect(textarea).toBe(screen.getByRole('textbox', { name: 'Bio' }));

      await user.clear(textarea);
      await user.type(textarea, 'Hubot');
      expect(await screen.findByText('Value: Hubot')).toBeInTheDocument();

      await rerender({ componentProperties: { bio: 'Octocat' }, partialUpdate: true });
      expect(await screen.findByDisplayValue('Octocat')).toBe(textarea);
    });

    it('is disabled while the binding is disabled', async () => {
      const { rerender } = await render(template, {
        imports: [PrTextarea, FormsModule],
        componentProperties: { bio: 'Mona', locked: true },
      });
      const textarea = screen.getByRole('textbox', { name: 'Bio' });

      await vi.waitFor(() => expect(textarea).toBeDisabled());

      await rerender({ componentProperties: { locked: false }, partialUpdate: true });
      await vi.waitFor(() => expect(textarea).toBeEnabled());
    });

    it('marks the model as touched when the textarea loses focus', async () => {
      const user = userEvent.setup();
      await render(template, {
        imports: [PrTextarea, FormsModule],
        componentProperties: { bio: 'Mona', locked: false },
      });

      await user.click(screen.getByRole('textbox', { name: 'Bio' }));
      await user.tab();

      expect(await screen.findByText('Touched: true')).toBeInTheDocument();
    });
  });

  describe('with Signal Forms ([formField])', () => {
    @Component({
      imports: [PrFormControl, PrFormControlLabel, PrFormControlValidation, PrTextarea, FormField],
      template: `
        <pr-form-control>
          <!-- The rule cannot see that the Form Control sets the label's for. -->
          <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
          <label prFormControlLabel>Bio</label>
          <textarea prTextarea [formField]="profile.bio"></textarea>
          @if (profile.bio().touched() && profile.bio().invalid()) {
            <pr-form-control-validation variant="error"
              >Bio cannot be empty</pr-form-control-validation
            >
          }
        </pr-form-control>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class SignalFormsHost {
      readonly model = signal({ bio: 'Mona' });
      readonly locked = signal(false);
      readonly profile = form(this.model, (path) => {
        required(path.bio);
        disabled(path.bio, { when: () => this.locked() });
      });
    }

    it('binds the value both ways', async () => {
      const user = userEvent.setup();
      const { fixture } = await render(SignalFormsHost);
      const textarea = screen.getByRole('textbox', { name: withMarker('Bio') });
      expect(textarea).toHaveValue('Mona');

      await user.clear(textarea);
      await user.type(textarea, 'Hubot');
      expect(fixture.componentInstance.model()).toEqual({ bio: 'Hubot' });

      fixture.componentInstance.model.set({ bio: 'Octocat' });
      await fixture.whenStable();
      expect(textarea).toHaveValue('Octocat');
    });

    it('is disabled while the field is disabled', async () => {
      const { fixture } = await render(SignalFormsHost);
      const textarea = screen.getByRole('textbox', { name: withMarker('Bio') });

      fixture.componentInstance.locked.set(true);
      await fixture.whenStable();
      expect(textarea).toBeDisabled();

      fixture.componentInstance.locked.set(false);
      await fixture.whenStable();
      expect(textarea).toBeEnabled();
    });

    it('shows the error state once the emptied field is touched', async () => {
      const user = userEvent.setup();
      await render(SignalFormsHost);
      const textarea = screen.getByRole('textbox', { name: withMarker('Bio') });

      await user.clear(textarea);
      expect(textarea).toHaveAttribute('aria-invalid', 'false');
      await user.tab();

      expect(await screen.findByText('Bio cannot be empty')).toBeInTheDocument();
      expect(textarea).toHaveAttribute('aria-invalid', 'true');
      expect(textarea).toHaveAttribute('data-validation', 'error');
      expect(textarea).toHaveAccessibleDescription('Bio cannot be empty');
    });
  });
});
