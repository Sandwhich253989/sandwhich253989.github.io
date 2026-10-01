import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const baseUrl = process.env.PORTFOLIO_BASE_URL || 'http://localhost:4321';
const chromePath = process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
const outDir = join(process.cwd(), '.impeccable', 'review');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath: chromePath, headless: true, args: ['--disable-extensions', '--disable-background-networking'] });
let failed = false;

try {
  for (const { name, path, width, height } of [
    { name: 'desktop', path: '/', width: 1440, height: 900 },
    { name: 'mobile', path: '/', width: 390, height: 844 },
    { name: 'blog-mobile', path: '/blog/', width: 390, height: 844 },
    { name: 'writeups-desktop', path: '/writeups/', width: 1440, height: 900 },
    { name: 'not-found-mobile', path: '/missing-page', width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const response = await page.goto(new URL(path, baseUrl).href, { waitUntil: 'networkidle' });
    await page.screenshot({ path: join(outDir, `${name}.png`), fullPage: true });
    const state = await page.evaluate(() => ({
      viewport: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      heading: document.querySelector('h1')?.textContent?.trim() ?? '',
      title: document.title,
    }));
    const overflow = state.documentWidth > state.viewport + 1;
    if (overflow || !state.heading) failed = true;
    console.log(JSON.stringify({ name, status: response?.status(), ...state, overflow }));

    if (name === 'mobile') {
      const trigger = page.getByRole('button', { name: 'Open navigation' });
      await trigger.click();
      const menuVisible = await page.getByRole('navigation', { name: 'Mobile navigation' }).isVisible();
      await page.screenshot({ path: join(outDir, 'mobile-nav.png') });
      if (!menuVisible) failed = true;
      console.log(JSON.stringify({ name: 'mobile-nav', menuVisible }));
    }
    await context.close();
  }
} finally {
  await browser.close();
}

if (failed) process.exitCode = 1;
