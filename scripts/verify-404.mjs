import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './browser.mjs';

const base = process.env.PORTFOLIO_BASE_URL || 'http://localhost:4321';
const out = new URL('../.impeccable/review/404/', import.meta.url);
await mkdir(out, { recursive: true });
const browser = await launchBrowser();

try {
  const page = await browser.newPage({ hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const missing = base + '/this-route-does-not-exist/nested/';
  const response = await page.goto(missing);
  assert.equal(response.status(), 404);
  await page.getByRole('heading', { name: '404. Page not found' }).waitFor();
  const home = page.locator('.home-key');
  const keys = page.locator('.switches button');
  await page.locator('.switches button:enabled').first().waitFor();
  assert.equal(await keys.count(), 3);
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of [[1440, 1000], [1440, 900], [1366, 768], [1280, 720], [768, 844], [390, 844], [390, 667], [320, 844], [320, 568], [844, 390], [667, 375]]) {
    await page.setViewportSize({ width, height });
    const size = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
    assert.deepEqual(size, [width, height], '404 must fit ' + width + 'x' + height);
    assert.ok((await home.boundingBox()).height >= 44);
    await page.screenshot({ path: fileURLToPath(new URL('viewport-' + width + '-' + height + '.png', out)) });
  }

  await page.setViewportSize({ width: 1280, height: 720 });
  await home.focus();
  assert.ok(await home.evaluate(link => link.matches(':focus-visible')));
  for (const key of await keys.all()) {
    await key.tap();
    const art = await key.getAttribute('data-art');
    assert.equal(await key.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.switches [aria-pressed=true]').count(), 1);
    const image = await key.locator('span').evaluate(el => getComputedStyle(el).backgroundImage);
    assert.ok(image.includes('/art/' + art + '.webp'), image);
  }

  await page.locator('#library').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#library').getAttribute('aria-expanded'), 'false');
  assert.equal(page.url(), missing);
  await page.keyboard.press('Escape');
  await page.waitForURL(base + '/');
  await page.locator('.site-header.portfolio').waitFor();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(missing);
  await keys.first().tap();
  await page.mouse.move(300, 300);
  const tilt = await page.locator('.keypad').evaluate(el =>
    ['--yaw', '--pitch'].map(property => parseFloat(el.style.getPropertyValue(property) || '0')));
  assert.deepEqual(tilt, [0, 0], 'reduced motion keeps the keyboard still');
  assert.equal(await page.locator('.keypad').evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  await page.locator('.switches .read').tap();
  await page.waitForURL(base + '/writeups/');
  assert.deepEqual(errors, []);

  const noScript = await browser.newPage({ javaScriptEnabled: false });
  for (const path of ['/mockups/', '/mockups/404/escape/', '/mockups/404/archive/']) {
    assert.equal((await noScript.goto(base + path)).status(), 404);
    assert.ok(await noScript.locator('.home-key').isVisible());
    assert.equal(await noScript.locator('.switches .read').getAttribute('href'), '/writeups/');
    assert.equal(await noScript.locator('.switches button:disabled').count(), 3);
  }
  await noScript.locator('.switches .esc').click();
  await noScript.waitForURL(base + '/');
  console.log('Escape 404 passed at 11 viewport sizes, including keyboard, touch, reduced motion, no JavaScript and removed routes.');
} finally {
  await browser.close();
}
