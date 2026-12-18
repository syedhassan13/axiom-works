import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
await p.goto(BASE + '/game/?g=precision-lab&m=gate', { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click();
// ruler first on part A -> can't tell
await p.getByTestId('inst-ruler').click(); await p.getByTestId('part-A').click();
const rr = await p.getByTestId('ruler').getAttribute('data-reading'); await p.getByTestId('reading-input').fill(rr); await p.getByTestId('log-reading').click();
await p.getByTestId('decide-pass').click(); console.log('ruler pass ->', await msg());
await p.getByTestId('decide-retest').click(); console.log('ruler retest ->', await msg());
await shot(p, 'g-ruler');
await p.getByTestId('inst-mic').click();
for (const id of 'ABCDE') {
  await p.getByTestId('part-' + id).click(); await p.waitForTimeout(80); await p.getByTestId('mic-close').click(); await p.waitForTimeout(80);
  const r = Number(await p.getByTestId('micrometer').getAttribute('data-reading'));
  await p.getByTestId('reading-input').fill(r.toFixed(2)); await p.getByTestId('log-reading').click();
  const ok = r - 0.01 >= 11.95 - 1e-9 && r + 0.01 <= 12.05 + 1e-9;
  await p.getByTestId(ok ? 'decide-pass' : 'decide-fail').click(); console.log(id, r, ok ? 'pass' : 'fail', '->', (await msg()).slice(0, 80));
  if (id === 'B') await shot(p, 'g-B');
}
// install first passing
for (const id of 'ABCDE') { await p.getByTestId('part-' + id).click(); if (await p.getByTestId('install').isEnabled()) { await p.getByTestId('install').click(); console.log('installed', id, await msg()); break; } }
await shot(p, 'g-installed');
await p.waitForTimeout(1500);
console.log((await p.getByTestId('mission-result').innerText()).split('\n').slice(0, 5).join(' | '));
console.log('errs', errs); await b.close();
