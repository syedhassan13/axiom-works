import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const setRange = (id, v) => p.getByTestId(id).evaluate((el, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const txt = () => p.locator('body').innerText();
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
const open = async (g, m) => { await p.goto(`${BASE}/game/?g=${g}&m=${m}`, { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click(); await p.waitForTimeout(400); };
const E = 1.602e-19, ME = 9.109e-31;
const solvers = {
  loop: async () => { const t = await txt(); const r = +t.match(/([\d.]+) m radius/)[1]; return ['h', 2.5 * r + 0.8]; },
  slide: async () => { const t = await txt(); const D = +t.match(/(\d+) m ± 1\.5 m/)[1]; const mu = +t.match(/μ = ([\d.]+)/)[1]; return ['h', mu * D]; },
  barge: async (round) => { const rho = [1025, 1000, 1100][round]; return ['cargo', (rho * 8 * 30 * 3.93 - 2e5) / 1000]; },
  intensity: async () => { const t = await txt(); const P = +t.match(/radiates (\d+) W/)[1]; const m = t.match(/between ([\d.]+) and ([\d.]+) W/); const I = (+m[1] + +m[2]) / 2; return ['r', Math.sqrt(P / (4 * Math.PI * I))]; },
  doppler: async () => { const t = await txt(); const f = +t.match(/emits (\d+) Hz/)[1]; const fo = +t.match(/hear (\d+) Hz/)[1]; const app = /towards/.test(t); return ['vs', app ? 340 * (1 - f / fo) : 340 * (f / fo - 1)]; },
  coulomb: async () => { const t = await txt(); const q1 = +t.match(/q₁ = \+([\d.]+)/)[1], q2 = +t.match(/q₂ = \+([\d.]+)/)[1], d = +t.match(/gap ([\d.]+) m/)[1]; return ['x', d * Math.sqrt(q1) / (Math.sqrt(q1) + Math.sqrt(q2))]; },
  deflect: async () => { const t = await txt(); const vx = +t.match(/speed ([\d.]+)×10⁷/)[1] * 1e7; const y = +t.match(/slot at ([\d.]+) mm/)[1] / 1000; const a1 = 0.5 * (E / (ME * 0.02)) * (0.05 / vx) ** 2; return ['V', y / a1]; },
};
const runs = (process.argv[2] || 'energy-works:loop,energy-works:slide,harbour:barge,signal-station:intensity,signal-station:doppler,ion-lab:coulomb,ion-lab:deflect').split(',');
for (const r of runs) {
  const [g, m] = r.split(':'); await open(g, m); console.log('==', r);
  for (let i = 0; i < 3; i++) {
    const [id, v] = await solvers[m](i);
    if (i === 0) {
      // first: try a deliberately wrong value to see the failure feedback
      await p.getByTestId('go').click(); await p.waitForTimeout(100);
      if (m === 'loop' && g === 'energy-works') await shot(p, `${g}-${m}-mid`);
      await p.getByTestId('next-round').waitFor({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(5500); console.log(' default try:', (await msg()).slice(0, 140));
    }
    await setRange(id, v); await p.waitForTimeout(100); await p.getByTestId('go').click();
    if (i === 0) { await p.waitForTimeout(1200); await shot(p, `${g}-${m}-run`); }
    await p.getByTestId('next-round').waitFor({ timeout: 9000 }).catch(async () => console.log('  !! round', i + 1, 'did not succeed; v=', v, await msg()));
    console.log(' round', i + 1, id, +v.toFixed(3), '->', (await msg()).slice(0, 110));
    if (i === 0) await shot(p, `${g}-${m}-done`);
    await p.getByTestId('next-round').click().catch(() => {}); await p.waitForTimeout(300);
  }
  await p.getByTestId('mission-result').waitFor({ timeout: 4000 }).then(async () => console.log(' RESULT:', (await p.getByTestId('mission-result').innerText()).split('\n').slice(0, 4).join(' | '))).catch(() => console.log(' !! no result'));
}
console.log('errs', errs); await b.close();
