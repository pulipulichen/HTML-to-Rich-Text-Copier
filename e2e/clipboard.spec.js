import { test, expect } from '@playwright/test';
import { gotoFreshApp, trackConsoleErrors, assertNoConsoleErrors } from './helpers.js';

test('asks the user to analyze before copying', async ({ page }) => {
  const consoleErrors = trackConsoleErrors(page);
  await gotoFreshApp(page);

  await page.locator('#copy-btn').click();
  await expect(page.locator('#message-box')).toContainText(/Analyze HTML before copying|請先分析/);

  await assertNoConsoleErrors(consoleErrors);
});

test('copy writes html and plain clipboard representations when permitted', async ({ page, context }) => {
  const consoleErrors = trackConsoleErrors(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await gotoFreshApp(page);

  await page.locator('#html-input').fill('<h2>Clipboard heading</h2><p>Clipboard paragraph</p>');
  await page.locator('#analyze-btn').click();
  await page.locator('#copy-btn').click();
  await expect(page.locator('#message-box')).toContainText(/Copied rich text|已將 Rich Text/);

  const clipboard = await page.evaluate(async () => {
    const items = await navigator.clipboard.read();
    const types = items[0] ? items[0].types : [];
    let html = '';
    let plain = '';
    if (items[0]) {
      if (types.includes('text/html')) {
        html = await (await items[0].getType('text/html')).text();
      }
      if (types.includes('text/plain')) {
        plain = await (await items[0].getType('text/plain')).text();
      }
    }
    return { types, html, plain };
  });

  expect(clipboard.types).toEqual(expect.arrayContaining(['text/html', 'text/plain']));
  expect(clipboard.html).toContain('Clipboard heading');
  expect(clipboard.plain).toContain('Clipboard heading');

  await assertNoConsoleErrors(consoleErrors);
});
