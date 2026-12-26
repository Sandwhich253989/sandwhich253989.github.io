import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

const executablePath = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);

export const launchBrowser = () => chromium.launch({
  executablePath,
  headless: true,
  args: ['--disable-extensions', '--disable-background-networking', '--no-first-run'],
});
