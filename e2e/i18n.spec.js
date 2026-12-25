import { test, expect } from '@playwright/test';
import { gotoFreshApp, trackConsoleErrors, assertNoConsoleErrors } from './helpers.js';

test('defaults to English and sets the html lang attribute', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await gotoFreshApp(page);

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#analyze-btn')).toHaveText('Analyze');

  await assertNoConsoleErrors(consoleErrors);
});

test('switches to Traditional Chinese and persists in localStorage', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await gotoFreshApp(page);

  await page.locator('#language-select').selectOption('zh-TW');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW');
  await expect(page.locator('#analyze-btn')).toHaveText('分析');

  const stored = await page.evaluate(() => localStorage.getItem('htmlRichTextCopier_language'));
  expect(stored).toBe('zh-TW');

  await page.reload();
  await expect(page.locator('#analyze-btn')).toHaveText('分析');

  await assertNoConsoleErrors(consoleErrors);
});
