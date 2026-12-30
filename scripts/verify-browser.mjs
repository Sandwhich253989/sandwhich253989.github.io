import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { launchBrowser } from './browser.mjs';

const baseURL = process.env.PORTFOLIO_BASE_URL || 'http://localhost:4321';
const out = '.impeccable/review';
await mkdir(out, { recursive: true });
const browser = await launchBrowser();
const failures = [];
const writeups = ['unclaimed', 'takeoff', 'dutybound', 'layover'].map(slug => '/writeups/' + slug + '/');

async function inspect(width, javaScriptEnabled = true) {
  const page = await browser.newPage({
    baseURL, javaScriptEnabled, reducedMotion: 'reduce',
    viewport: { width, height: width < 761 ? 844 : 900 },
    hasTouch: width < 761,
  });
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => failures.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') failures.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) failures.push(response.url());
  });
  page.on('request', request => {
    if (request.url().includes('localhost:8400')) failures.push(request.url());
  });
  return page;
}

async function assertFits(page) {
  await page.evaluate(() => document.fonts.ready);
  // The navigation indicator measures the new viewport in a ResizeObserver.
  await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth + 1, null, { polling: 50 });
}

try {
  const page = await inspect(1440);
  const find = selector => page.locator(selector);
  const capture = name => page.screenshot({ path: out + '/' + name + '.png' });
  for (const path of ['/', '/writeups/', '/blog/', ...writeups]) {
    assert.equal((await page.goto(path)).status(), 200);
    await find('main h1').first().waitFor();
    if (writeups.includes(path)) {
      const toc = await find('.article-toc nav a').evaluateAll(links => links.map(a => decodeURIComponent(a.hash.slice(1))));
      assert.deepEqual(toc, await find('.article-prose :is(h2,h3)').evaluateAll(nodes => nodes.map(el => el.id)));
      assert.equal(await find('.back-link').getAttribute('href'), '/writeups/');
      const index = writeups.indexOf(path);
      assert.deepEqual(await find('.post-nav a').evaluateAll(links => links.map(a => a.pathname)),
        [writeups[index + 1], writeups[index - 1]].filter(Boolean));
    }
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await assertFits(page);
      if (path === '/writeups/') {
        await find('main[data-layout=index][data-ready]').waitFor();
        for (const selector of ['.filters', '.entries']) {
          assert.ok(await find(selector).evaluate(el => el.scrollWidth <= el.clientWidth + 1),
            `${selector} requires horizontal scrolling at ${width}px`);
        }
      }
    }
    console.log('Route and responsive layout passed', path);
  }

  await page.goto('/');
  await find('.scan').waitFor();
  await capture('home');
  await find('#library').press('ArrowDown');
  await find('#shelf a:focus').waitFor();
  await capture('writing-menu');
  await page.keyboard.press('Escape');
  assert.equal(await find('#library:focus').count(), 1);
  await find('#library').click();
  await find('#hero-title').click();
  assert.equal(await find('#library').getAttribute('aria-expanded'), 'false');
  await find('.scan').click();
  assert.equal(await find('.scan').getAttribute('aria-pressed'), 'true');
  assert.ok(await find('#about canvas').evaluate(canvas => canvas.width > 300));
  await capture('scan');
  for (const plate of await find('.plate').all()) {
    await plate.press('Enter');
    await find('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await find('dialog[open]').waitFor({ state: 'hidden' });
    assert.ok(await plate.evaluate(el => el === document.activeElement));
  }
  const jobs = await find('.job-toggle').all();
  assert.equal(jobs.length, 6);
  for (const job of jobs) await job.press('Enter');
  assert.equal(await find('.job[open]').count(), 6);
  assert.deepEqual(await find('.feature').evaluateAll(links => links.map(a => a.pathname)), writeups.slice(0, 3));

  await find('.browse').click();
  await find('main[data-layout=index][data-ready]').waitFor();
  await page.keyboard.press('/');
  const search = find('input[type=search]');
  assert.ok(await search.evaluate(el => document.activeElement === el));
  await search.fill('htb linux');
  assert.equal(await find('button.entry').count(), 3);
  await find('[data-os=Windows]').click();
  assert.equal(await find('#detail').isVisible(), false);
  await capture('empty');
  await find('.clear').click();
  await find('[data-tag=HTB]').click();
  await find('.order select').selectOption('title');
  assert.equal(await find('button.entry .name').first().textContent(), 'DutyBound');
  const titlePositions = () => find('.entry .name').evaluateAll(names => names.map(name => name.getBoundingClientRect().left));
  const beforeSelection = await titlePositions();
  await find('.entry').filter({ hasText: 'TakeOff' }).press('Enter');
  assert.equal(await find('a.preview').getAttribute('href'), writeups[1]);
  assert.deepEqual(await titlePositions(), beforeSelection);
  await find('[data-view=gallery]').click();
  assert.equal(await find('a.story').count(), 4);
  await capture('gallery');
  await page.goBack();
  await find('main[data-layout=index][data-ready]').waitFor();
  assert.equal(await find('a.preview').getAttribute('href'), writeups[1]);
  await page.goForward();
  await find('main[data-layout=gallery][data-ready]').waitFor();
  await find('.collections a').last().click();
  await find('main[data-kind=blog]').waitFor();
  assert.equal(new URL(page.url()).searchParams.get('tag'), null);
  assert.equal(await find('main').getAttribute('data-layout'), 'gallery');
  await find('main[data-kind=blog]').getByText('Nothing published here yet.', { exact: false }).waitFor();
  await find('.collections a').first().click();
  await find('main[data-kind=writeups][data-ready]').waitFor();
  await find('a.story[href="/writeups/unclaimed/"]').click();
  await find('.sizes').waitFor();
  await find('.article-details summary').click();
  await capture('details');
  await find('.article-details summary').click();
  await find('.article-toc nav a').nth(1).click();
  await page.waitForURL(/#.+/);
  for (let i = 0; i < 3; i++) await find('.sizes button').last().click();
  assert.equal(await find('.reset').textContent(), '130%');
  await assertFits(page);
  const photo = find('.article-prose img').first();
  await photo.scrollIntoViewIfNeeded();
  await find('.article-prose img[data-image-zoom]').first().waitFor();
  await photo.press('Enter');
  await find('.image-lightbox[open]').waitFor();
  await capture('lightbox');
  await page.keyboard.press('Escape');
  await find('.image-lightbox[open]').waitFor({ state: 'hidden' });
  assert.ok(await photo.evaluate(node => node === document.activeElement));
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForFunction(() => document.querySelector('progress').value === 100);
  await capture('end');
  await find('.back-link').click();
  await find('main[data-layout=index][data-ready]').waitFor();
  await page.close();

  const mobile = await inspect(390);
  await mobile.goto('/');
  await mobile.locator('#library').tap();
  await mobile.locator('#shelf a').first().tap();
  await mobile.locator('a.preview').tap();
  await mobile.locator('.jump').tap();
  await mobile.locator('#article-contents a').nth(1).tap();
  await mobile.waitForURL(/#.+/);
  await mobile.locator('.site-header.away').waitFor({ state: 'attached' });
  await mobile.evaluate(() => scrollBy(0, -25));
  await mobile.locator('.site-header.traveling:not(.away)').waitFor();
  const bar = await mobile.locator('.site-header').boundingBox();
  const rail = await mobile.locator('.article-toc').boundingBox();
  assert.ok(rail.y >= bar.y + bar.height - 1);
  await assertFits(mobile);
  await mobile.screenshot({ path: out + '/returning.png' });
  await mobile.close();

  const plain = await inspect(320, false);
  for (const path of ['/writeups/', '/blog/']) {
    await plain.goto(path);
    assert.equal(await plain.locator('a.story:visible').count(), writeups.filter(p => p.startsWith(path)).length);
    await assertFits(plain);
  }
  await plain.close();
  assert.deepEqual(failures, []);
  console.log('Portfolio, discovery, history, reader, touch, keyboard, reduced motion and no-script checks passed.');
} finally {
  await browser.close();
}
