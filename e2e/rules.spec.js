import { test, expect } from '@playwright/test';
import { BASE_URL, trackConsoleErrors, assertNoConsoleErrors } from './helpers.js';

test('publishes readable project rules and links them from the homepage', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await page.goto(BASE_URL);
  await expect(page.locator('a[href="rules/"]')).toBeVisible();

  await page.goto(`${BASE_URL}/rules/`);
  await expect(page.locator('h1')).toContainText('project rules');
  await expect(page.locator('h2').first()).toBeVisible();

  await page.goto(`${BASE_URL}/rules/zh-tw.html`);
  await expect(page.locator('h1')).toContainText('專案規則');

  await assertNoConsoleErrors(consoleErrors);
});
