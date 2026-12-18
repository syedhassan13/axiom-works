import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
await p.goto(BASE + '/game/?g=precision-lab&m=panel', { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click();
const measure = async (inst, lc) => {
  const out = {};
  await p.getByTestId('inst-' + inst).click();
  for (const d of ['L', 'W']) {
    await p.getByTestId('dim-' + d).click(); await p.waitForTimeout(150);
    if (inst !== 'ruler') await p.getByTestId('close-jaws').click(); await p.waitForTimeout(100);
    const sel = inst === 'ruler' ? '[data-testid=ruler]' : '[data-testid=vernier]';
    out[d] = Number(await p.locator(sel).getAttribute('data-reading'));
    await p.getByTestId('reading-input').fill(String(out[d])); await p.getByTestId('log-reading').click();
  }
  return out;
};
const assess = async (inst, lc) => {
  const r = await measure(inst, lc); const A = r.L * r.W; const dA = A * (lc / r.L + lc / r.W);
  await p.getByTestId('A-input').fill(A.toFixed(2)); await p.getByTestId('dA-input').fill(dA.toFixed(2)); await p.getByTestId('submit-area').click(); console.log(inst, r, 'A', A.toFixed(1), '±', dA.toFixed(1), '->', (await msg()).slice(0, 90));
  return { A, dA };
};
let { A, dA } = await assess('vern10', 0.1);
await shot(p, 'a-cert');
// parse spec band from sheet
const txt = await p.locator('p', { hasText: 'Spec:' }).first().innerText(); const m = txt.match(/\(([\d.]+) – ([\d.]+)\)/); const lo = Number(m[1]), hi = Number(m[2]);
let e = A - dA >= lo && A + dA <= hi ? 'v-in' : A + dA < lo || A - dA > hi ? 'v-out' : 'v-cant';
console.log('band', lo, hi, 'expect', e);
await p.getByTestId(e).click(); console.log(await msg());
if (e === 'v-cant') { ({ A, dA } = await assess('vern50', 0.02)); e = A - dA >= lo && A + dA <= hi ? 'v-in' : 'v-out'; await p.getByTestId(e).click(); console.log(e, await msg()); }
await p.waitForTimeout(600); console.log((await p.getByTestId('mission-result').innerText()).split('\n').slice(0, 7).join(' | '));
console.log(errs); await b.close();
