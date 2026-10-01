// Seam 2 for CheckboxGroup: the group's styles come from the internal style loader once (server
// HTML and browser); Chrome's own accessibility tree names the fieldset after its legend,
// describes it with the Caption and Validation Message, and reports every Checkbox of a group
// with an error as invalid; the Checkboxes keep their own form values.

import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOCS_DIST, listExamples, openExample, THEMES } from './docs-examples';

const GROUP_RULE = '.pr-CheckboxOrRadioGroup-GroupFieldset{';
const light = THEMES[0];
const groupExamples = listExamples().filter((example) => example.component === 'checkbox-group');

function serverHtml(id: string): string {
  return readFileSync(join(DOCS_DIST, 'examples', 'checkbox-group', id, 'index.html'), 'utf8');
}

interface ChromeAxNode {
  name: string;
  description: string;
  invalid: string | undefined;
}

/** The nodes with `role` in Chrome's own accessibility tree (not Playwright's computation). */
async function chromeAxNodes(page: Page, role: string): Promise<ChromeAxNode[]> {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as {
    nodes: {
      role?: { value: string };
      name?: { value: string };
      description?: { value: string };
      properties?: { name: string; value: { value: unknown } }[];
    }[];
  };
  await cdp.detach();
  return nodes
    .filter((node) => node.role?.value === role)
    .map((node) => ({
      name: node.name?.value ?? '',
      description: node.description?.value ?? '',
      invalid: node.properties?.find((property) => property.name === 'invalid')?.value.value as
        string | undefined,
    }));
}

test('every CheckboxGroup example has the group styles in its server HTML once', () => {
  expect(groupExamples.length).toBeGreaterThan(0);
  for (const example of groupExamples) {
    const styles =
      serverHtml(example.id).match(/<style\b[^>]*>[\s\S]*?<\/style>/g) ?? ([] as string[]);
    expect(
      styles.filter((style) => style.includes(GROUP_RULE)),
      example.id,
    ).toHaveLength(1);
  }
});

test('Chrome names the group after its legend and describes it', async ({ page }) => {
  await openExample(page, { component: 'checkbox-group', id: 'caption' }, light);
  expect(await chromeAxNodes(page, 'group')).toEqual([
    { name: 'Choices', description: 'Caption', invalid: 'false' },
  ]);

  await openExample(page, { component: 'checkbox-group', id: 'error' }, light);
  expect(await chromeAxNodes(page, 'group')).toEqual([
    { name: 'Choices', description: 'Something went wrong', invalid: 'false' },
  ]);
  const checkboxes = await chromeAxNodes(page, 'checkbox');
  expect(checkboxes.map((checkbox) => checkbox.invalid)).toEqual(['true', 'true', 'true']);
});

test('reactive-forms: each Checkbox keeps its value; none checked shows the error', async ({
  page,
}) => {
  const frame = await openExample(
    page,
    { component: 'checkbox-group', id: 'reactive-forms' },
    light,
  );
  const email = frame.getByRole('checkbox', { name: 'Email' });
  const web = frame.getByRole('checkbox', { name: 'Web and mobile' });
  await expect(email).toBeChecked();
  await expect(web).not.toBeChecked();

  await email.uncheck();
  await expect(frame.getByText('Choose at least one')).toBeVisible();
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await expect(web).toHaveAttribute('aria-invalid', 'true');
  await expect(frame.getByRole('group', { name: 'Notifications' })).toHaveAccessibleDescription(
    'Choose at least one Where we tell you about new activity',
  );

  await web.check();
  await expect(frame.getByText('Choose at least one')).toHaveCount(0);
  await expect(email).not.toHaveAttribute('aria-invalid');
  await expect(email).not.toBeChecked();
});

test('the Form Controls are 8px apart', async ({ page }) => {
  const frame = await openExample(page, { component: 'checkbox-group', id: 'default' }, light);
  const margin = await frame
    .locator('pr-form-control')
    .nth(1)
    .evaluate((element) => getComputedStyle(element).marginTop);
  expect(margin).toBe('8px');
});
