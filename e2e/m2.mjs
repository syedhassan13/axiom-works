import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const open = async (m) => { await p.goto(BASE + '/game/?g=precision-lab&m=' + m, { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click(); };
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
await open('micrometer');
await p.getByTestId('lc-input').fill('0.01'); await p.getByTestId('lc-check').click(); console.log('LC ->', await msg());
await p.getByTestId('mic-close').click();
const z = Number(await p.getByTestId('micrometer').getAttribute('data-reading'));
await p.getByTestId('reading-input').fill(String(z)); await p.getByTestId('log-reading').click(); console.log('zero', z, '->', await msg());
const obs = [];
for (let i = 0; i < 3; i++) {
  await p.getByTestId('spot-' + i).click(); await p.waitForTimeout(100);
  await p.getByTestId('mic-close').click(); await p.waitForTimeout(100);
  const r = Number(await p.getByTestId('micrometer').getAttribute('data-reading')); obs.push(r);
  if (i === 0) await shot(p, 'm-measure');
  await p.getByTestId('reading-input').fill(r.toFixed(2)); await p.getByTestId('log-reading').click();
}
console.log('obs', obs, await msg());
const cor = obs.map((x) => x - z); const mean = cor.reduce((a, c) => a + c, 0) / 3; const md = cor.reduce((a, c) => a + Math.abs(c - mean), 0) / 3;
await p.getByTestId('mean-input').fill(mean.toFixed(3)); await p.getByTestId('unc-input').fill(Math.max(0.01, md).toFixed(3)); await p.getByTestId('submit-mean').click(); console.log('mean ->', await msg());
await shot(p, 'm-die');
// choose die: first wrong (too small) then right
const maxTrue = Math.max(...cor);
const dies = [0.52,0.56,0.60,0.64,0.68,0.72,0.76,0.80,0.84,0.88,0.92,0.96];
const svgDie = p.locator('svg[aria-label="Die plate"] g');
await svgDie.nth(0).click(); await p.getByTestId('draw-wire').click(); console.log('small die ->', await msg());
const best = dies.findIndex((x) => x >= maxTrue - 0.0005); await svgDie.nth(best).click(); await p.getByTestId('draw-wire').click(); console.log('best die', dies[best], '->', await msg());
await p.waitForTimeout(500);
console.log((await p.getByTestId('mission-result').innerText()).split('\n').slice(0, 6).join(' | '));
console.log('errs', errs); await b.close();
