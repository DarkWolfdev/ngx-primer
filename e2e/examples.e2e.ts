// Seam 2: every prerendered docs example, in every tested Theme, must have zero axe
// violations and match its committed screenshot. New examples are picked up automatically.

import { expect, test } from '@playwright/test';
import {
  expectNoAxeViolations,
  listExamples,
  openExample,
  snapshotName,
  THEMES,
} from './docs-examples';

for (const example of listExamples()) {
  test.describe(`${example.component}/${example.id}`, () => {
    for (const theme of THEMES) {
      test(theme.name, async ({ page }, testInfo) => {
        const frame = await openExample(page, example, theme);
        await expect(frame).toBeVisible();
        await expectNoAxeViolations(page, example, testInfo);
        await expect(frame).toHaveScreenshot(snapshotName(example, theme));
      });
    }
  });
}
