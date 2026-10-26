import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const base = process.env.PORTFOLIO_BASE_URL || 'http://localhost:4321';
const out = new URL('../.impeccable/review/404/', import.meta.url);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: ['--disable-extensions', '--disable-background-networking', '--no-first-run'],
});

try {
  for (const [width, height] of [[1440, 1000], [1440, 900], [1366, 768], [1280, 720], [768, 844], [390, 844], [390, 667], [320, 844], [320, 568], [844, 390], [667, 375]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const response = await page.goto(`${base}/this-route-does-not-exist`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 404, 'missing URLs must retain their 404 status');
    assert.equal(await page.locator('main h1').count(), 1);
    assert.equal(await page.locator('lost-route-robot').count(), 1, 'missing routes show the robot scene');
    await page.getByRole('button', { name: 'Pause robot animation' }).waitFor({ state: 'visible' });
    const animation = await page.locator('lost-route-robot').evaluate((scene) => {
      const animations = scene.getAnimations({ subtree: true });
      return animations.map((item) => ({ duration: item.effect.getTiming().duration, iterations: item.effect.getTiming().iterations }));
    });
    assert.ok(animation.length > 0, 'the scene has an authored animation');
    assert.ok(animation.every((item) => item.iterations === Infinity && item.duration === 9000), 'the animation repeats on a nine-second cycle');
    if (width === 1440 && height === 1000) {
      const poses = [];
      for (const [name, time] of [['search-left', 850], ['search-right', 1750], ['shrug', 2650], ['point-home', 4600]]) {
        poses.push(await page.locator('lost-route-robot').evaluate(async (scene, time) => {
          for (const animation of scene.getAnimations({ subtree: true })) animation.currentTime = time;
          await new Promise(requestAnimationFrame);
          return {
            head: getComputedStyle(scene.querySelector('.robot-head')).transform,
            arm: getComputedStyle(scene.querySelector('.robot-pointing-arm')).transform,
            sign: Number(getComputedStyle(scene.querySelector('.robot-sign')).opacity),
          };
        }, time));
        await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, out)) });
      }
      assert.notEqual(poses[0].head, poses[1].head, 'the robot visibly turns to search in both directions');
      assert.notEqual(poses[2].arm, poses[3].arm, 'the robot moves from its shrug to pointing home');
      assert.equal(poses[0].sign, 0, 'the question is revealed after searching');
      assert.equal(poses[3].sign, 1, 'the final pose keeps the reference question sign');
      const resting = await page.locator('lost-route-robot').evaluate((scene) => {
        const snapshot = (time) => {
          for (const animation of scene.getAnimations({ subtree: true })) animation.currentTime = time;
          return ['.robot-head', '.robot-pointing-arm', '.robot-sign', '.robot-gaze'].map((selector) => {
            const style = getComputedStyle(scene.querySelector(selector));
            return [style.transform, style.opacity];
          });
        };
        return [snapshot(4700), snapshot(8200)];
      });
      assert.deepEqual(resting[0], resting[1], 'the robot holds its final pose for several seconds between cycles');
    }
    await page.locator('lost-route-robot').evaluate((scene) => {
      for (const animation of scene.getAnimations({ subtree: true })) animation.currentTime = 4700;
    });
    const pointingAlignment = await page.evaluate(() => {
      const arm = document.querySelector('.robot-pointing-arm');
      const matrix = arm.getScreenCTM();
      const base = new DOMPoint(337, 259).matrixTransform(matrix);
      const tip = new DOMPoint(347, 289).matrixTransform(matrix);
      const home = document.querySelector('main a[href="/"]').getBoundingClientRect();
      const direction = { x: tip.x - base.x, y: tip.y - base.y };
      const target = { x: home.x + home.width / 2 - base.x, y: home.y + home.height / 2 - base.y };
      return (direction.x * target.x + direction.y * target.y) / (Math.hypot(direction.x, direction.y) * Math.hypot(target.x, target.y));
    });
    assert.ok(pointingAlignment > .65, `the final hand points toward the homepage action at ${width}x${height}`);
    const standardHeight = width > 800 ? 1000 : 844;
    await page.screenshot({ path: fileURLToPath(new URL(height === standardHeight ? `desktop-${width}.png` : `viewport-${width}-${height}.png`, out)), fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `no horizontal overflow at ${width}px`);
    const dimensions = await page.evaluate(() => ({ height: innerHeight, documentHeight: document.documentElement.scrollHeight }));
    assert.ok(dimensions.documentHeight <= height + 1, `the entire page fits ${width}x${height} without vertical scrolling (actual ${dimensions.documentHeight}px)`);
    const home = page.locator('main a[href="/"]');
    await home.focus();
    assert.equal(await home.evaluate((link) => link.matches(':focus-visible')), true, 'home action has a keyboard focus state');
    assert.ok((await home.boundingBox()).height >= 44, 'home action remains an accessible touch target');
    for (const route of ['/blog/', '/writeups/']) {
      assert.equal(await page.locator(`main a[href="${route}"]`).count(), 1, `${route} remains discoverable`);
    }
    await page.getByRole('button', { name: 'Pause robot animation' }).click();
    await page.waitForFunction(() => document.querySelector('lost-route-robot').getAnimations({ subtree: true }).every((animation) => animation.playState === 'paused'));
    await page.getByRole('button', { name: 'Resume robot animation' }).click();
    assert.equal(await page.locator('lost-route-robot').evaluate((scene) => scene.getAnimations({ subtree: true }).some((animation) => animation.playState === 'running')), true, 'the illustration can pause and resume without an extra visible control');
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ width, height, status: response.status(), loopingAnimations: animation.length, overflow: false, pauseResume: true, errors }));
    await page.close();
  }

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await reduced.goto(`${base}/this-route-does-not-exist`, { waitUntil: 'networkidle' });
  assert.equal(await reduced.locator('lost-route-robot').evaluate((scene) => scene.getAnimations({ subtree: true }).length), 0, 'reduced motion has a still illustration');
  assert.equal(await reduced.getByRole('button', { name: 'Pause robot animation' }).isVisible(), false, 'reduced motion hides the animation control');
  await reduced.screenshot({ path: fileURLToPath(new URL('reduced-motion.png', out)), fullPage: true });
  await reduced.locator('main a[href="/"]').click();
  await reduced.waitForURL(`${base}/`);
  console.log(JSON.stringify({ reducedMotion: 'still', homeNavigation: 'passed' }));
  await reduced.close();

  const noScript = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  await noScript.goto(`${base}/this-route-does-not-exist`, { waitUntil: 'networkidle' });
  assert.equal(await noScript.locator('main h1').isVisible(), true);
  assert.equal(await noScript.locator('main a[href="/"]').isVisible(), true);
  assert.equal(await noScript.getByRole('button', { name: 'Pause robot animation' }).isVisible(), false, 'an unavailable animation control is never exposed');
  assert.equal(await noScript.locator('lost-route-robot').evaluate((scene) => scene.getAnimations({ subtree: true }).length), 0, 'without JavaScript the robot stays still');
  console.log(JSON.stringify({ javaScriptDisabled: 'content and recovery available' }));
  await noScript.close();

  const offscreen = await browser.newPage({ viewport: { width: 390, height: 150 } });
  await offscreen.goto(`${base}/this-route-does-not-exist`, { waitUntil: 'networkidle' });
  await offscreen.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await offscreen.waitForFunction(() => document.querySelector('lost-route-robot').hasAttribute('data-paused'));
  await offscreen.evaluate(() => scrollTo(0, 0));
  await offscreen.waitForFunction(() => !document.querySelector('lost-route-robot').hasAttribute('data-paused'));
  console.log(JSON.stringify({ offscreenPauseResume: 'passed' }));
  await offscreen.close();
} finally {
  await browser.close();
}
