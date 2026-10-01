// Seam 2 for Link: inline links must be recognizable without color (WCAG 1.4.1), so they are
// underlined by default. An ancestor with data-a11y-link-underlines="false" opts out, as
// GitHub's "Link underlines" setting does.

import { expect, test, type Locator } from '@playwright/test';
import { openExample, THEMES } from './docs-examples';

const light = THEMES[0];

function decoration(link: Locator) {
  return link.evaluate((element) => getComputedStyle(element).textDecorationLine);
}

test('an inline link in running text is underlined, and loses the underline on hover', async ({
  page,
}) => {
  const frame = await openExample(page, { component: 'link', id: 'in-text' }, light);
  const link = frame.getByRole('link', { name: 'contributing guide' });

  expect(await decoration(link)).toBe('underline');
  await link.hover();
  expect(await decoration(link)).toBe('none');
});

test('a link that is not inline is underlined only on hover', async ({ page }) => {
  const frame = await openExample(page, { component: 'link', id: 'default' }, light);
  const link = frame.getByRole('link', { name: 'Links are great' });

  expect(await decoration(link)).toBe('none');
  await link.hover();
  expect(await decoration(link)).toBe('underline');
});

for (const [setting, expected] of [
  ['true', 'underline'],
  ['false', 'none'],
] as const) {
  test(`an inline link inside data-a11y-link-underlines="${setting}" shows ${expected}`, async ({
    page,
  }) => {
    const frame = await openExample(page, { component: 'link', id: 'in-text' }, light);
    await page.evaluate((value) => {
      document.body.setAttribute('data-a11y-link-underlines', value);
    }, setting);

    expect(await decoration(frame.getByRole('link', { name: 'contributing guide' }))).toBe(
      expected,
    );
  });
}
