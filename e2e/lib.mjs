import { chromium } from 'playwright-core';
import { mkdirSync } from 'fs';
mkdirSync('shots', { recursive: true });
export const BASE = process.env.BASE || 'http://localhost:3200';
export async function start(w = 1280, h = 800) {
  const b = await chromium.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage(); p.setDefaultTimeout(90000);
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)); });
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.getByTestId('name').fill('Tester'); await p.getByTestId('enter').click(); await p.waitForTimeout(1200);
  return { b, p, errs };
}
export const shot = (p, name) => p.screenshot({ path: `shots/${name}.png` });
