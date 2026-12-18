import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
const open = async (g, m) => { await p.goto(`${BASE}/game/?g=${g}&m=${m}`, { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click(); await p.waitForTimeout(500); };
const result = async () => p.getByTestId('mission-result').waitFor({ timeout: 6000 }).then(async () => console.log(' RESULT:', (await p.getByTestId('mission-result').innerText()).split('\n').slice(0, 4).join(' | '))).catch(() => console.log(' !! no result'));
const HALL = 'while not at_goal():\n    if coin_here():\n        pick()\n    if front_clear():\n        move()\n    elif right_clear():\n        turn_right()\n    else:\n        turn_left()\n';
const runCode = async (code, tag) => { await p.getByTestId('code').fill(code); await p.getByTestId('run-code').click(); await p.waitForTimeout(600); await shot(p, `rb-${tag}-mid`); for (let i = 0; i < 80; i++) { const t = await p.getByTestId('run-output').innerText(); if (!/running/.test(t)) break; await p.waitForTimeout(250); } console.log('  console:', (await p.getByTestId('run-output').innerText()).replace(/\n/g, ' ').slice(0, 200)); await shot(p, `rb-${tag}`); };
const which = process.argv[2] || 'all';
if (which === 'all' || which === 'robot') {
  await open('robot-academy', 'basics'); console.log('== robot basics');
  await shot(p, 'rb-start');
  await runCode('move()\nmove()', 'l1-fail');
  await runCode('move()\nmove()\nmove()\nmove()', 'l1'); await p.getByTestId('next-level').click(); await p.waitForTimeout(300);
  await runCode('for i in range(13):\n    move()\nmove()\nmove()\nmove()\nmove()\nmove()', 'l2-toolong');
  await runCode('for i in range(13):\n    move()', 'l2'); await p.getByTestId('next-level').click(); await p.waitForTimeout(300);
  await runCode('for i in range(4):\n    move()\nturn_right()\nfor i in range(3):\n    move()\nturn_left()\nfor i in range(2):\n    move()', 'l3'); await p.getByTestId('finish-level').click(); await result();
  await open('robot-academy', 'sensors'); console.log('== robot sensors');
  await runCode('for i in range(4):\n    move()\nturn_right()\nmove()\nmove()', 'l4-hard');
  console.log('  hidden:', await p.getByTestId('hidden-0').innerText(), '|', await p.getByTestId('hidden-1').innerText());
  await runCode('while True:\n    move()', 'l4-crash');
  await runCode(HALL.replace('    if coin_here():\n        pick()\n', ''), 'l4'); console.log('  hidden:', await p.getByTestId('hidden-0').innerText(), '|', await p.getByTestId('hidden-1').innerText()); await p.getByTestId('next-level').click(); await p.waitForTimeout(300);
  await runCode(HALL.replace('    if coin_here():\n        pick()\n', ''), 'l5-nopick');
  await runCode(HALL, 'l5'); await p.getByTestId('finish-level').click(); await result();
}
if (which === 'all' || which === 'logic') {
  await open('logic-foundry', 'gates'); console.log('== gates');
  const picks = [['g0-3'], ['g0-2', 'g1-6', 'g2-1'], ['g0-3', 'g1-1']];
  for (let i = 0; i < 3; i++) {
    if (i === 0) { await p.getByTestId('g0-1').click(); await p.getByTestId('go').click(); await p.waitForTimeout(1800); await shot(p, 'lg-wrong'); await p.waitForTimeout(2500); console.log(' wrong try:', (await msg()).slice(0, 120)); }
    for (const t of picks[i]) await p.getByTestId(t).click();
    await p.getByTestId('go').click(); if (i === 0) { await p.waitForTimeout(1500); await shot(p, 'lg-run'); }
    await p.getByTestId('next-round').waitFor({ timeout: 9000 }).catch(async () => console.log('  !! round', i + 1, await msg()));
    console.log(' round', i + 1, '->', (await msg()).slice(0, 100)); if (i < 2) await shot(p, `lg-done${i}`); await p.getByTestId('next-round').click(); await p.waitForTimeout(300);
  }
  await result();
  await open('logic-foundry', 'bits'); console.log('== bits');
  const sets = [[5, 2, 0], [7, 5, 4, 2], [6, 3, 1, 0]];
  for (let i = 0; i < 3; i++) {
    for (const bt of sets[i]) await p.getByTestId('bit-' + bt).click();
    if (i === 0) await shot(p, 'bits-1');
    await p.getByTestId('go').click(); await p.getByTestId('next-round').waitFor({ timeout: 5000 }).catch(async () => console.log('  !! round', i + 1, await msg()));
    console.log(' round', i + 1, '->', (await msg()).slice(0, 100)); await p.getByTestId('next-round').click(); await p.waitForTimeout(300);
  }
  await result();
}
if (which === 'all' || which === 'algo') {
  await open('algo-factory', 'sort'); console.log('== sort');
  for (let r = 0; r < 3; r++) {
    let vals = (await p.getByTestId('belt').getAttribute('data-values')).split(',').map(Number); if (r === 0) await shot(p, 'sort-start');
    let swaps = 0; for (let n = vals.length; n > 1; n--) for (let i = 0; i < n - 1; i++) if (vals[i] > vals[i + 1]) { await p.getByTestId('swap-' + i).click(); [vals[i], vals[i + 1]] = [vals[i + 1], vals[i]]; swaps++; }
    console.log(' belt', r + 1, 'swaps', swaps, '|', (await p.getByTestId('belt-result').innerText()).slice(0, 80)); if (r === 0) await shot(p, 'sort-done'); await p.getByTestId('belt-next').click(); await p.waitForTimeout(300);
  }
  await result();
  await open('algo-factory', 'search'); console.log('== search');
  for (let r = 0; r < 3; r++) {
    const target = +(await p.getByTestId('scene').getAttribute('data-target')); const n = [15, 31, 63][r]; let lo = 0, hi = n - 1, probes = 0;
    while (lo <= hi) { const mid = (lo + hi) >> 1; await p.getByTestId('box-' + mid).click(); probes++; const v = +(await p.getByTestId('box-' + mid).getAttribute('data-value')); if (r === 0 && probes === 2) await shot(p, 'search-mid'); if (v === target) break; if (v < target) lo = mid + 1; else hi = mid - 1; }
    console.log(' warehouse', r + 1, 'probes', probes, 'left', await p.getByTestId('probes-left').innerText()); await p.getByTestId('search-next').click(); await p.waitForTimeout(300);
  }
  await result();
}
console.log('errs', errs); await b.close();
