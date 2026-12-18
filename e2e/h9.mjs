import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
const setRange = (id, v) => p.getByTestId(id).evaluate((el, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
await p.goto(BASE + '/game/?g=vehicle-lab&m=brake', { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click(); await p.waitForTimeout(400); await shot(p, 'h-plan');
// chase
await p.goto(BASE + '/game/?g=vehicle-lab&m=chase', { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click();
const t = await p.locator('section', { hasText: 'Briefing' }).innerText(); const nums = t.match(/([0-9.]+) m\b/g).map((x) => parseFloat(x)); const vt = Number(t.match(/([0-9.]+) m\/s/)[1]);
const g0 = nums[0], X = nums[1];
const a = 2 * X / ((X - g0) / vt) ** 2; console.log({ g0, vt, X, a });
await setRange('acc', Math.min(6, Math.max(0.3, Math.round(a * 20) / 20))); await p.getByTestId('go').click();
await p.waitForFunction(() => document.querySelector('[data-testid=finish-chase]') || document.body.innerText.includes('Δt ='), null, { timeout: 40000 });
console.log(await msg()); await shot(p, 'h-chase');
if (await p.getByTestId('finish-chase').count()) await p.getByTestId('finish-chase').click();
await p.waitForTimeout(500); console.log((await p.getByTestId('mission-result').innerText().catch(() => 'none')).split('\n').slice(0, 4).join(' | '));
// ramp
await p.goto(BASE + '/game/?g=vehicle-lab&m=ramp', { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click(); await p.waitForTimeout(300); await shot(p, 'h-ramp');
await setRange('v', 20); await setRange('deg', 45); await p.getByTestId('go').click(); await p.waitForFunction(() => document.body.innerText.includes('Landed') || document.querySelector('[data-testid=next-round]'), null, { timeout: 30000 }); console.log(await msg()); await shot(p, 'h-ramp2');
console.log(errs); await b.close();
