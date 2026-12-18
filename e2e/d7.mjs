import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
await p.goto(BASE + '/game/?g=precision-lab&m=density', { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click();
const MAT = { Aluminium: 2.70, Titanium: 4.51, Steel: 7.85, Brass: 8.50, Copper: 8.96, Lead: 11.34 };
const log = async (inst, lc) => {
  const out = {};
  for (const w of ['d', 'L']) {
    await p.getByTestId('what-' + w).click(); await p.getByTestId('inst-' + inst).click(); await p.waitForTimeout(150);
    if (inst === 'mic' && w === 'L') throw 0;
    if (inst !== 'ruler') await p.getByTestId(inst === 'mic' ? 'mic-close' : 'close-jaws').click(); await p.waitForTimeout(100);
    const sel = inst === 'mic' ? '[data-testid=micrometer]' : inst === 'ruler' ? '[data-testid=ruler]' : '[data-testid=vernier]';
    out[w] = Number(await p.locator(sel).first().getAttribute('data-reading'));
    await p.getByTestId('reading-input').fill(String(out[w])); await p.getByTestId('log-reading').click();
  }
  await p.getByTestId('what-m').click(); await p.getByTestId('bal-' + (inst === 'vern10' ? 0.1 : 0.01)).click();
  const mm = Number(await p.getByTestId('balance').getAttribute('data-reading')); await p.getByTestId('mass-input').fill(String(mm)); await p.getByTestId('log-mass').click();
  const mlc = inst === 'vern10' ? 0.1 : 0.01;
  const V = Math.PI * (out.d / 10) ** 2 * (out.L / 10) / 4; const rho = mm / V; const u = rho * (mlc / mm + 2 * (lc / 10) / (out.d / 10) + (lc / 10) / (out.L / 10));
  await p.getByTestId('rho-input').fill(rho.toFixed(3)); await p.getByTestId('drho-input').fill(u.toFixed(3)); await p.getByTestId('submit-rho').click(); console.log(inst, 'rho', rho.toFixed(2), '±', u.toFixed(2), '->', (await msg()).slice(0, 70));
  return { rho, u };
};
const ident = async (rho, u) => {
  const m = Object.entries(MAT).filter(([, v]) => v >= rho - u && v <= rho + u);
  const opt = m.length === 1 ? m[0][0] : 'Can’t tell yet'; console.log('matches', m.map((x) => x[0]));
  await p.getByTestId('material-select').selectOption({ label: m.length === 1 ? new RegExp('^' + opt) : opt }).catch(async () => { const o = await p.getByTestId('material-select').locator('option').allInnerTexts(); const lab = o.find((t) => t.startsWith(m.length === 1 ? opt : 'Can’t')); await p.getByTestId('material-select').selectOption({ label: lab }); });
  await p.getByTestId('identify').click(); console.log(await msg()); return m.length;
};
for (const S of ['A', 'B']) {
  await p.getByTestId('sample-' + S).click();
  let r = await log('vern10', 0.1); let n = await ident(r.rho, r.u);
  if (n !== 1) { r = await log('vern50', 0.02); n = await ident(r.rho, r.u); if (n !== 1) { console.log('still ambiguous'); } }
  if (S === 'A') await shot(p, 'd-A');
}
await p.waitForTimeout(500); await shot(p, 'd-end'); console.log((await p.getByTestId('mission-result').innerText().catch(() => 'no result')).split('\n').slice(0, 6).join(' | '));
console.log(errs); await b.close();
