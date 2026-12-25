import { test, expect } from '@playwright/test';
import { gotoFreshApp, trackConsoleErrors, assertNoConsoleErrors } from './helpers.js';

test('preview does not keep scripts or unsafe handlers from pasted HTML', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await gotoFreshApp(page);

  await page.locator('#html-input').fill(`
    <p onclick="alert(1)">Safe text</p>
    <script>window.__pwned = true</script>
    <img src="javascript:alert(1)" alt="bad" onerror="alert(1)">
    <a href="javascript:alert(1)">Bad link</a>
  `);
  await page.locator('#analyze-btn').click();

  const previewHtml = await page.locator('#preview-frame').getAttribute('srcdoc');
  expect(previewHtml).toContain('Safe text');
  expect(previewHtml).not.toContain('<script');
  expect(previewHtml).not.toContain('onclick');
  expect(previewHtml).not.toContain('onerror');
  expect(previewHtml).not.toContain('javascript:');

  const pwned = await page.evaluate(() => window.__pwned === true);
  expect(pwned).toBeFalsy();
  await expect(page.locator('#warning-list')).toBeVisible();

  await assertNoConsoleErrors(consoleErrors);
});

test('resolves lazy-loaded image attributes', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await gotoFreshApp(page);

  await page.locator('#html-input').fill(`
    <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" data-src="https://example.com/lazy.jpg" alt="Lazy photo">
  `);
  await page.locator('#analyze-btn').click();

  const previewHtml = await page.locator('#preview-frame').getAttribute('srcdoc');
  expect(previewHtml).toContain('https://example.com/lazy.jpg');
  await expect(page.locator('#analysis-list')).toContainText('Lazy photo');

  await assertNoConsoleErrors(consoleErrors);
});
