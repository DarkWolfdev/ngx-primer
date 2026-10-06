// Seam 2 for the Form Control: the wiring between label, field, Caption, and Validation Message
// must already be in the server HTML (the prerendered page works before hydration), survive
// hydration (the parts are projected through ng-templates), and follow the form state in the
// browser. Plus the computed styles of the parts, which Seam 1 cannot see.

import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_DIST, openExample, THEMES } from './docs-examples';

const light = THEMES[0];
const VALIDATION_RULE = '.pr-InputValidation{';

function serverHtml(id: string): string {
  return readFileSync(join(DOCS_DIST, 'examples', 'form-control', id, 'index.html'), 'utf8');
}

function css(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );
}

/** The resolved value of a Primer variable on the page, e.g. `rgb(…)` for a color. */
function variable(page: Page, property: string, name: string) {
  return page.evaluate(
    ([prop, variableName]) => {
      const probe = document.createElement('span');
      probe.style.setProperty(prop, `var(${variableName})`);
      document.body.append(probe);
      const value = getComputedStyle(probe).getPropertyValue(prop);
      probe.remove();
      return value;
    },
    [property, name],
  );
}

/** Collects console errors, e.g. hydration mismatches (NG05xx). */
function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

test('the server HTML has the wiring: label for, id, aria-describedby, required marker', () => {
  const caption = serverHtml('caption');
  const id = /<input[^>]*\bid="(pr-form-control-\d+)"/.exec(caption)?.[1];
  expect(id).toBeTruthy();
  expect(caption).toContain(`for="${id}"`);
  expect(caption).toContain(`aria-describedby="${id}-caption"`);
  expect(caption).toContain(`id="${id}-caption"`);

  // Reactive Forms' Validators.required, evaluated during the server render.
  const required = serverHtml('required');
  expect(required).toMatch(/<span>Example label<\/span><span>\*<\/span>/);
  expect(required).toMatch(/<input[^>]*aria-required="true"/);

  const error = serverHtml('error');
  expect(error).toMatch(/<input[^>]*aria-invalid="true"/);
});

test('the Validation Message styles are in the server HTML once, and the browser keeps them', async ({
  page,
}) => {
  const styles = serverHtml('error').match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? [];
  expect(styles.filter((style) => style.includes(VALIDATION_RULE))).toHaveLength(1);

  await openExample(page, { component: 'form-control', id: 'error' }, light);
  const count = await page.evaluate(
    (rule) =>
      Array.from(document.querySelectorAll('style')).filter((style) =>
        style.textContent?.includes(rule),
      ).length,
    VALIDATION_RULE,
  );
  expect(count).toBe(1);
});

test('hydration keeps the projected parts and their wiring', async ({ page }) => {
  const errors = consoleErrors(page);
  const frame = await openExample(page, { component: 'form-control', id: 'caption' }, light);

  const input = frame.getByRole('textbox', { name: 'Example label' });
  await expect(input).toHaveAccessibleDescription('Example caption');
  await frame.getByText('Example label').click();
  await expect(input).toBeFocused();
  await expect(frame.locator('label')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Signal Forms: the Validation Message follows the value', async ({ page }) => {
  const frame = await openExample(page, { component: 'form-control', id: 'signal-forms' }, light);
  const input = frame.getByRole('textbox', { name: 'GitHub handle' });
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription(
    /GitHub handles cannot contain spaces\s+With or without/,
  );

  await input.fill('monalisa');

  await expect(input).not.toHaveAttribute('aria-invalid');
  await expect(input).toHaveAttribute('data-validation', 'success');
  await expect(input).toHaveAccessibleDescription(/^Valid name\s+With or without/);
});

test('the parts have the look of Primer React', async ({ page }) => {
  const frame = await openExample(page, { component: 'form-control', id: 'caption' }, light);
  const label = frame.locator('label');
  expect(await css(label, 'display')).toBe('block');
  expect(await css(label, 'font-weight')).toBe('600');
  const caption = frame.locator('pr-form-control-caption');
  expect(await css(caption, 'font-size')).toBe('12px');
  expect(await css(caption, 'color')).toBe(await variable(page, 'color', '--fgColor-muted'));
  // 4px between label, field, and Caption.
  expect(await css(frame.locator('input'), 'margin-top')).toBe('4px');
  expect(await css(caption, 'margin-top')).toBe('4px');
});

test('the Validation Message has its variant color and line height', async ({ page }) => {
  const frame = await openExample(page, { component: 'form-control', id: 'error' }, light);
  const message = frame.locator('pr-form-control-validation');
  expect(await css(message, 'color')).toBe(await variable(page, 'color', '--fgColor-danger'));
  expect(await css(message, 'font-weight')).toBe('600');
  expect(await css(message.locator('.pr-InputValidation-ValidationText'), 'line-height')).toBe(
    '16px',
  );
});

test('a disabled field gives its label the disabled look', async ({ page }) => {
  const frame = await openExample(page, { component: 'form-control', id: 'disabled' }, light);
  await expect(frame.getByRole('textbox', { name: 'Example label' })).toBeDisabled();
  const label = frame.locator('label');
  expect(await css(label, 'color')).toBe(
    await variable(page, 'color', '--control-fgColor-disabled'),
  );
  expect(await css(label, 'cursor')).toBe('not-allowed');
});
