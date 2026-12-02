// Takes the arcade game's screenshots at 1280x720 (long side 1280, short
// side 720, each well under 256 KiB as JPEG quality 82). Each shot loads the
// game's own ?shot= scene with a fixed seed, waits for window.__shotReady,
// then captures. Run from the repo root: node scripts/screenshots.mjs
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
const OUT = new URL('../screenshots/', import.meta.url).pathname;

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.error('PAGE ERROR:', String(e)));
page.on('console', (m) => { if (m.type() === 'error') console.error('CONSOLE ERROR:', m.text()); });

for (const shot of shots) {
  const url = `http://localhost:8080/index.html${shot.query}`;
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}${shot.name}`, type: 'jpeg', quality: 82 });
  console.log('shot', shot.name);
}
await browser.close();
console.log('screenshots done');
