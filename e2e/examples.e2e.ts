// Seam 2: every prerendered docs example must have zero axe violations in every Theme, and match
// its committed screenshot in the screenshot Themes (light, dark, light_high_contrast). New
// examples are picked up automatically.

import { expect, test } from '@playwright/test';
import {
  ALL_THEMES,
  expectNoAxeViolations,
  listExamples,
  openExample,
  snapshotName,
  THEMES,
} from './docs-examples';

for (const example of listExamples()) {
  test.describe(`${example.component}/${example.id}`, () => {
    for (const theme of ALL_THEMES) {
      test(theme.name, async ({ page }, testInfo) => {
        const frame = await openExample(page, example, theme);
        await expect(frame).toBeVisible();
        await expectNoAxeViolations(page, example, testInfo, theme);
        if (THEMES.includes(theme)) {
          await expect(frame).toHaveScreenshot(snapshotName(example, theme));
        }
      });
    }
  });
}
