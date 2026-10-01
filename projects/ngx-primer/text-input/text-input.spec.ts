import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormField, disabled, form } from '@angular/forms/signals';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PrTextInput, type PrTextInputValidationStatus } from 'ngx-primer/text-input';

describe('PrTextInput', () => {
  it('keeps the native textbox and its label', async () => {
    await render(`<label for="name">Name</label><input prTextInput id="name" />`, {
      imports: [PrTextInput],
    });

    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
  });

  it('keeps native attributes such as type, placeholder, required, and aria-describedby', async () => {
    await render(
      `<input prTextInput type="email" placeholder="octocat@github.com" required aria-label="Email"
              aria-describedby="hint" />
       <p id="hint">We never share it</p>`,
      { imports: [PrTextInput] },
    );

    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toHaveAttribute('placeholder', 'octocat@github.com');
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('We never share it');
  });

  it('sets no Size when none is set, which renders the medium Size', async () => {
    await render(`<input prTextInput aria-label="Name" />`, { imports: [PrTextInput] });

    expect(screen.getByRole('textbox', { name: 'Name' })).not.toHaveAttribute('data-size');
  });

  it.each(['small', 'medium', 'large'])('exposes the %s Size as a data attribute', async (size) => {
    await render(`<input prTextInput [size]="size" aria-label="Name" />`, {
      imports: [PrTextInput],
      componentProperties: { size },
    });

    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('data-size', size);
  });

  it.each(['block', 'contrast', 'monospace'])(
    'exposes %s as a data attribute when set',
    async (name) => {
      await render(
        `<input prTextInput ${name} aria-label="On" /><input prTextInput aria-label="Off" />`,
        {
          imports: [PrTextInput],
        },
      );

      expect(screen.getByRole('textbox', { name: 'On' })).toHaveAttribute(`data-${name}`, 'true');
      expect(screen.getByRole('textbox', { name: 'Off' })).not.toHaveAttribute(`data-${name}`);
    },
  );

  it('removes block again when it is unset', async () => {
    const { rerender } = await render(`<input prTextInput [block]="block" aria-label="Name" />`, {
      imports: [PrTextInput],
      componentProperties: { block: true },
    });

    await rerender({ componentProperties: { block: false } });

    expect(screen.getByRole('textbox', { name: 'Name' })).not.toHaveAttribute('data-block');
  });

  describe('validation status', () => {
    it('marks the field as invalid on error', async () => {
      await render(`<input prTextInput validationStatus="error" aria-label="Name" />`, {
        imports: [PrTextInput],
      });

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveAttribute('data-validation', 'error');
      expect(input).toBeInvalid();
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    it('marks success without making the field invalid', async () => {
      await render(`<input prTextInput validationStatus="success" aria-label="Name" />`, {
        imports: [PrTextInput],
      });

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveAttribute('data-validation', 'success');
      expect(input).not.toHaveAttribute('aria-invalid');
    });

    it('follows changes of the bound status', async () => {
      const { rerender } = await render(
        `<input prTextInput [validationStatus]="status" aria-label="Name" />`,
        {
          imports: [PrTextInput],
          componentProperties: { status: 'error' as PrTextInputValidationStatus | undefined },
        },
      );

      await rerender({ componentProperties: { status: undefined } });

      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).not.toHaveAttribute('data-validation');
      expect(input).not.toHaveAttribute('aria-invalid');
    });

    it('keeps an aria-invalid the app sets itself', async () => {
      await render(`<input prTextInput aria-invalid="true" aria-label="Name" />`, {
        imports: [PrTextInput],
      });

      expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');
    });
  });

  it('follows a bound disabled attribute', async () => {
    const { rerender } = await render(`<input prTextInput [disabled]="busy" aria-label="Name" />`, {
      imports: [PrTextInput],
      componentProperties: { busy: true },
    });
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toBeDisabled();

    await rerender({ componentProperties: { busy: false } });
    expect(input).toBeEnabled();
  });

  it('follows a bound required attribute', async () => {
    const { rerender } = await render(
      `<input prTextInput [required]="mandatory" aria-label="Name" />`,
      { imports: [PrTextInput], componentProperties: { mandatory: true } },
    );
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toBeRequired();

    await rerender({ componentProperties: { mandatory: false } });
    expect(input).not.toBeRequired();
  });

  it('keeps an id, also a bound one', async () => {
    const { rerender } = await render(`<input prTextInput [id]="fieldId" aria-label="Name" />`, {
      imports: [PrTextInput],
      componentProperties: { fieldId: 'name' as string | undefined },
    });
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveAttribute('id', 'name');

    await rerender({ componentProperties: { fieldId: undefined } });
    expect(input).not.toHaveAttribute('id');
  });

  it('adds its styles to the document exactly once', async () => {
    await render(
      `<input prTextInput aria-label="First" /><input prTextInput size="small" aria-label="Second" />`,
      { imports: [PrTextInput] },
    );

    const styles = Array.from(document.querySelectorAll('style')).filter((style) =>
      style.textContent?.includes('.pr-TextInputBaseWrapper'),
    );
    expect(styles).toHaveLength(1);
  });

  it('accepts typing like any native input', async () => {
    const user = userEvent.setup();
    await render(`<input prTextInput aria-label="Name" />`, { imports: [PrTextInput] });

    const input = screen.getByRole('textbox', { name: 'Name' });
    await user.type(input, 'Mona');

    expect(input).toHaveValue('Mona');
  });

  // The three kinds of Angular forms bind the native input through Angular's own value
  // accessors / field binding. PrTextInput adds none and must not get in the way.
  describe('with Reactive Forms', () => {
    it('binds the value both ways through [formControl]', async () => {
      const user = userEvent.setup();
      const name = new FormControl('Mona');
      await render(`<input prTextInput [formControl]="name" aria-label="Name" />`, {
        imports: [PrTextInput, ReactiveFormsModule],
        componentProperties: { name },
      });
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveValue('Mona');

      await user.clear(input);
      await user.type(input, 'Hubot');
      expect(name.value).toBe('Hubot');

      name.setValue('Octocat');
      expect(input).toHaveValue('Octocat');
    });

    it('binds the value through formControlName', async () => {
      const user = userEvent.setup();
      const profile = new FormGroup({ name: new FormControl('Mona') });
      await render(
        `<form [formGroup]="profile"><input prTextInput formControlName="name" aria-label="Name" /></form>`,
        { imports: [PrTextInput, ReactiveFormsModule], componentProperties: { profile } },
      );
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveValue('Mona');

      await user.type(input, '!');
      expect(profile.value).toEqual({ name: 'Mona!' });
    });

    it('is disabled while the control is disabled', async () => {
      const name = new FormControl('Mona');
      await render(`<input prTextInput [formControl]="name" aria-label="Name" />`, {
        imports: [PrTextInput, ReactiveFormsModule],
        componentProperties: { name },
      });
      const input = screen.getByRole('textbox', { name: 'Name' });

      name.disable();
      expect(input).toBeDisabled();

      name.enable();
      expect(input).toBeEnabled();
    });

    it('is disabled when the control starts disabled', async () => {
      const name = new FormControl({ value: 'Mona', disabled: true });
      await render(`<input prTextInput [formControl]="name" aria-label="Name" />`, {
        imports: [PrTextInput, ReactiveFormsModule],
        componentProperties: { name },
      });

      expect(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled();
    });

    it('sets aria-required while the control has a required validator', async () => {
      const name = new FormControl('', Validators.required);
      const { fixture } = await render(
        `<input prTextInput [formControl]="name" aria-label="Name" />`,
        { imports: [PrTextInput, ReactiveFormsModule], componentProperties: { name } },
      );
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveAttribute('aria-required', 'true');

      name.clearValidators();
      name.updateValueAndValidity();
      await fixture.whenStable();
      expect(input).not.toHaveAttribute('aria-required');
    });

    it('marks the control as touched when the input loses focus', async () => {
      const user = userEvent.setup();
      const name = new FormControl('Mona');
      await render(`<input prTextInput [formControl]="name" aria-label="Name" />`, {
        imports: [PrTextInput, ReactiveFormsModule],
        componentProperties: { name },
      });

      await user.click(screen.getByRole('textbox', { name: 'Name' }));
      expect(name.touched).toBe(false);
      await user.tab();

      expect(name.touched).toBe(true);
    });
  });

  describe('with Template-driven Forms (ngModel)', () => {
    const template = `
      <input prTextInput [(ngModel)]="name" [disabled]="locked" #model="ngModel" aria-label="Name" />
      <p>Value: {{ name }}</p>
      <p>Touched: {{ model.touched }}</p>
    `;

    it('binds the value both ways', async () => {
      const user = userEvent.setup();
      const { rerender } = await render(template, {
        imports: [PrTextInput, FormsModule],
        componentProperties: { name: 'Mona', locked: false },
      });
      const input = await screen.findByDisplayValue('Mona');
      expect(input).toBe(screen.getByRole('textbox', { name: 'Name' }));

      await user.clear(input);
      await user.type(input, 'Hubot');
      expect(await screen.findByText('Value: Hubot')).toBeInTheDocument();

      await rerender({ componentProperties: { name: 'Octocat' }, partialUpdate: true });
      expect(await screen.findByDisplayValue('Octocat')).toBe(input);
    });

    it('is disabled while the binding is disabled', async () => {
      const { rerender } = await render(template, {
        imports: [PrTextInput, FormsModule],
        componentProperties: { name: 'Mona', locked: true },
      });
      const input = screen.getByRole('textbox', { name: 'Name' });

      await vi.waitFor(() => expect(input).toBeDisabled());

      await rerender({ componentProperties: { locked: false }, partialUpdate: true });
      await vi.waitFor(() => expect(input).toBeEnabled());
    });

    it('marks the model as touched when the input loses focus', async () => {
      const user = userEvent.setup();
      await render(template, {
        imports: [PrTextInput, FormsModule],
        componentProperties: { name: 'Mona', locked: false },
      });

      await user.click(screen.getByRole('textbox', { name: 'Name' }));
      expect(screen.getByText('Touched: false')).toBeInTheDocument();
      await user.tab();

      expect(await screen.findByText('Touched: true')).toBeInTheDocument();
    });
  });

  describe('with Signal Forms ([formField])', () => {
    @Component({
      imports: [PrTextInput, FormField],
      template: `
        <input prTextInput [formField]="profile.name" aria-label="Name" />
        <p>Touched: {{ profile.name().touched() }}</p>
      `,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class SignalFormsHost {
      readonly model = signal({ name: 'Mona' });
      readonly locked = signal(false);
      readonly profile = form(this.model, (path) => {
        disabled(path.name, { when: () => this.locked() });
      });
    }

    it('binds the value both ways', async () => {
      const user = userEvent.setup();
      const { fixture } = await render(SignalFormsHost);
      const input = screen.getByRole('textbox', { name: 'Name' });
      expect(input).toHaveValue('Mona');

      await user.clear(input);
      await user.type(input, 'Hubot');
      expect(fixture.componentInstance.model()).toEqual({ name: 'Hubot' });

      fixture.componentInstance.model.set({ name: 'Octocat' });
      await fixture.whenStable();
      expect(input).toHaveValue('Octocat');
    });

    it('is disabled while the field is disabled', async () => {
      const { fixture } = await render(SignalFormsHost);
      const input = screen.getByRole('textbox', { name: 'Name' });

      fixture.componentInstance.locked.set(true);
      await fixture.whenStable();
      expect(input).toBeDisabled();

      fixture.componentInstance.locked.set(false);
      await fixture.whenStable();
      expect(input).toBeEnabled();
    });

    it('marks the field as touched when the input loses focus', async () => {
      const user = userEvent.setup();
      await render(SignalFormsHost);

      await user.click(screen.getByRole('textbox', { name: 'Name' }));
      expect(screen.getByText('Touched: false')).toBeInTheDocument();
      await user.tab();

      expect(await screen.findByText('Touched: true')).toBeInTheDocument();
    });
  });
});
