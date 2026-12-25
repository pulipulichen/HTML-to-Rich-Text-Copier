import { test, expect } from '@playwright/test';
import { gotoFreshApp, trackConsoleErrors, assertNoConsoleErrors } from './helpers.js';

test('loads the homepage with input and primary actions', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await gotoFreshApp(page);

  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#html-input')).toBeVisible();
  await expect(page.locator('#analyze-btn')).toBeVisible();
  await expect(page.locator('#copy-btn')).toBeVisible();

  await assertNoConsoleErrors(consoleErrors);
});
