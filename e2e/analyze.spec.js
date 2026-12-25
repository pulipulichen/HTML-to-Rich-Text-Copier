import { test, expect } from '@playwright/test';
import { gotoFreshApp, trackConsoleErrors, assertNoConsoleErrors } from './helpers.js';

const SAMPLE_HTML = `
  <h2>Product title</h2>
  <p>First paragraph with <strong>bold</strong> text.</p>
  <picture>
    <source srcset="https://example.com/photo.webp" type="image/webp">
    <img src="https://example.com/photo.jpg" srcset="https://example.com/photo.jpg 1x, https://example.com/photo@2x.jpg 2x" alt="Product photo" width="320">
  </picture>
  <p>Closing paragraph.</p>
`;

test('analyzes pasted HTML and preserves text and image order', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await gotoFreshApp(page);

  await page.locator('#html-input').fill(SAMPLE_HTML);
  await page.locator('#analyze-btn').click();

  await expect(page.locator('#stat-text-blocks')).not.toHaveText('0');
  await expect(page.locator('#stat-images')).toHaveText('1');
  await expect(page.locator('#analysis-list')).toContainText('Product title');
  await expect(page.locator('#analysis-list')).toContainText('Product photo');
  await expect(page.locator('#preview-frame')).toBeVisible();

  const previewHtml = await page.locator('#preview-frame').getAttribute('srcdoc');
  expect(previewHtml).toContain('Product title');
  expect(previewHtml).toContain('https://example.com/photo@2x.jpg');
  expect(previewHtml.indexOf('Product title')).toBeLessThan(previewHtml.indexOf('Product photo'));

  await assertNoConsoleErrors(consoleErrors);
});

test('loads the demo fragment from the demo button', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await gotoFreshApp(page);

  await page.locator('#demo-btn').click();
  await expect(page.locator('#html-input')).not.toHaveValue('');
  await expect(page.locator('#stat-images')).not.toHaveText('0');

  await assertNoConsoleErrors(consoleErrors);
});
