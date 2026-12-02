// Interactive play-test: start the game, move, punch, pause, resume, and
// report the announced status and any page errors. Run while serve.ts is
// running on port 8080: node scripts/playtest.mjs
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text()); });
await page.goto('http://localhost:8080/', { waitUntil: 'load' });
await page.waitForTimeout(500);
await page.keyboard.press('Space');
await page.waitForTimeout(1000);
await page.keyboard.down('ArrowLeft');
await page.waitForTimeout(600);
await page.keyboard.up('ArrowLeft');
await page.keyboard.press('Space');
await page.keyboard.down('ArrowRight');
await page.waitForTimeout(600);
await page.keyboard.up('ArrowRight');
await page.waitForTimeout(4000);
await page.keyboard.press('KeyP');
await page.waitForTimeout(300);
const paused = await page.evaluate(() => document.getElementById('status').textContent);
await page.keyboard.press('Space');
await page.waitForTimeout(2000);
const status = await page.evaluate(() => document.getElementById('status').textContent);
console.log('STATUS:', status, '| PAUSED-WAS:', paused, '| ERRORS:', JSON.stringify(errs));
await browser.close();
