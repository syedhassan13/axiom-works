import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
const setRange = (id, v) => p.getByTestId(id).evaluate((el, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const G = 9.81;
await p.goto(BASE + '/game/?g=vehicle-lab&m=brake', { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click();
for (let r = 0; r < 3; r++) {
  const txt = await p.locator('ul.mono').first().innerText(); const num = (re) => Number(txt.match(re)[1]);
  const u = num(/u = ([0-9.]+)/), mu = num(/μ = ([0-9.]+)/), tr = num(/time = ([0-9.]+)/), D = num(/at ([0-9.]+) m/);
  if (r === 0) { // first try deliberately bad: late brake -> crash
    await setRange('pedal', 100); await setRange('xb', D - 10); await p.getByTestId('go').click(); await p.waitForFunction(() => document.querySelector('[data-testid=retry]'), null, { timeout: 30000 }); console.log('bad try ->', (await msg()).slice(0, 100)); await shot(p, 'h-crash'); await p.getByTestId('retry').click();
  }
  const a = mu * G; const xb = Math.round(D - 4 - u * tr - u * u / (2 * a));
  await setRange('pedal', 100); await setRange('xb', xb); await p.getByTestId('go').click();
  await p.waitForFunction(() => document.querySelector('[data-testid=next-round]'), null, { timeout: 30000 }); console.log('round', r + 1, u, mu, tr, D, 'xb', xb, '->', (await msg()).slice(0, 90));
  if (r === 1) await shot(p, 'h-brake');
  await p.getByTestId('next-round').click();
}
await p.waitForTimeout(600); console.log((await p.getByTestId('mission-result').innerText()).split('\n').slice(0, 6).join(' | '));
console.log(errs); await b.close();
