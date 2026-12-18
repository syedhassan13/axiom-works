import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
const setRange = (id, v) => p.getByTestId(id).evaluate((el, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const txt = () => p.locator('body').innerText();
const msg = async () => (await p.getByTestId('mentor-msg').innerText()).replace(/\n/g, ' ');
const open = async (g, m) => { await p.goto(`${BASE}/game/?g=${g}&m=${m}`, { waitUntil: 'networkidle' }); await p.getByTestId('start-mission').click(); await p.waitForTimeout(400); };
const E = 1.602e-19, AMU = 1.66054e-27, GM = 3.986004418e14, RE = 6.371e6;
const MAT = [[200e9, 250e6, 7850], [120e9, 70e6, 8960], [70e9, 95e6, 2700], [116e9, 880e6, 4510]];
const cab = [[8e4, 12, 8], [3e5, 20, 10], [1.2e6, 30, 12]];
const solvers = {
  bulbs: async (i) => { const n = i + 1; const Rb = 12 / n; return [['Rs', 12 * Rb / 6 - 0.5 - Rb]]; },
  bridge: async () => { const t = await txt(); const g = (s) => +t.match(new RegExp(s + ' = (\\d+) Ω'))[1]; return [['R4', g('R₃') * g('R₂') / g('R₁')]]; },
  ions: async (i) => { if (i === 0) return [['B', Math.sqrt(2 * 12 * AMU * 1000 / E) / 0.15]]; if (i === 1) return [['B', Math.sqrt(2 * 35 * AMU * 2000 / E) / 0.2]]; return [['V', (0.12 * 0.2) ** 2 * E / (2 * 12 * AMU)]]; },
  orbits: async (i) => { if (i === 0) return [['v', Math.sqrt(GM / (RE + 400e3)) / 1000]]; if (i === 1) { const r0 = RE + 300e3, ra = RE + 12000e3, a = (r0 + ra) / 2; return [['v', Math.sqrt(GM * (2 / r0 - 1 / a)) / 1000]]; } return [['r', 42164]]; },
  cable: async (i) => { const [F, L, mx] = cab[i]; let best = null; MAT.forEach(([Y, yl, rho], k) => { const dY = Math.sqrt(4 * F * 2 / (Math.PI * yl)), dE = Math.sqrt(4 * F * L / (Math.PI * Y * mx / 1000)); const d = Math.max(dY, dE) * 1.04; const mass = rho * Math.PI * (d / 2) ** 2 * L; if (!best || mass < best.mass) best = { k, d, mass }; }); return [['mat-' + best.k, 'click'], ['d', Math.ceil(best.d * 2000) / 2]]; },
  mix: async (i) => { const R = [[0.5, 385, 200, 20, 35], [0.4, 900, 180, 15, 40], [1.2, 450, 300, 20, 50]][i]; const [m, c, Tm, Tw, Tf] = R; return [['mw', m * c * (Tm - Tf) / (4186 * (Tf - Tw))]]; },
  trip: async (i) => { const [d, tau] = [[4.4, 2], [12, 3], [25, 4]][i]; return [['b', 100 * d / Math.sqrt(d * d + tau * tau)]]; },
  bay: async (i) => { const [L0, Lb] = [[100, 60], [200, 80], [50, 45]][i]; return [['b', 100 * Math.sqrt(1 - (0.98 * Lb / L0) ** 2)]]; },
  quarks: async (i) => [[['a-1', 'click'], ['b-1', 'click'], ['c-2', 'click']], [['a-1', 'click'], ['b-2', 'click'], ['c-2', 'click']], [['a-1', 'click'], ['b-2', 'click'], ['c-3', 'click']]][i],
};

const droneSol = (pad, w, T) => { const ax = pad[0] / T - w[0], ay = pad[1] / T - w[1]; return [Math.hypot(ax, ay), ((Math.atan2(ay, ax) * 180 / Math.PI) + 360) % 360]; };
Object.assign(solvers, {
  navigate: async (i) => [[['r', 1], ['th', 90]], [['r', 1.5], ['th', -60]], [['r', Math.SQRT1_2], ['th', -45]]][i].map((x) => x),
  transform: async (i) => { const m = [[0, -1, 1, 0], [2, 0, 0, 0.5], [1, 1, 0, -1]][i]; return ['a', 'b', 'c', 'd'].map((id, j) => [id, m[j]]); },
  dispatch: async (i) => { const [pad, w, T] = [[[120, 90], [0, 0], 10], [[140, 40], [6, -4], 10], [[60, 100], [-10, 8], 8]][i]; const [s, h] = droneSol(pad, w, T); return [['s', s], ['h', h]]; },
  tower: async (i) => [['v', [2, 3, 0.6][i]]],
  arch: async (i) => [['k', [1, 2, -1][i]]],
  counting: async (i) => [['v', [4, 6, 6][i]]],
  pascal: async (i) => i === 0 ? [['n', 7], ['k', 3]] : [['k', i === 1 ? 5 : 2]],
  sector: async (i) => [['th', [2.5, 2 * 30 / 36, 3 * Math.PI / 4][i]]],
  wave: async (i) => [['A', [2, 1.5, 2.5][i]], ['B', [1, 2, 1.5][i]], ['ph', [0, 0, 90][i]]],
});

const runs = (process.argv[2] || 'circuit-bench:bulbs,circuit-bench:bridge,mass-spec:ions,orbit-control:orbits,crane-yard:cable,calorimetry:mix,starship:trip,starship:bay,particle-lab:quarks').split(',');
for (const r of runs) {
  const [g, m] = r.split(':'); await open(g, m); console.log('==', r);
  for (let i = 0; i < 3; i++) {
    const sets = await solvers[m](i);
    if (i === 0) { await shot(p, `${g}-${m}-plan`); await p.getByTestId('go').click(); await p.waitForTimeout(1300); await shot(p, `${g}-${m}-trial`); await p.getByTestId('next-round').waitFor({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(4500); console.log(' default try:', (await msg()).slice(0, 130)); }
    for (const [id, v] of sets) { if (v === 'click') await p.getByTestId(id).click(); else await setRange(id, v); }
    await p.waitForTimeout(120); await p.getByTestId('go').click();
    if (i === 0) { await p.waitForTimeout(1300); await shot(p, `${g}-${m}-run`); }
    await p.getByTestId('next-round').waitFor({ timeout: 9000 }).catch(async () => console.log('  !! round', i + 1, 'no success;', JSON.stringify(sets), await msg()));
    console.log(' round', i + 1, '->', (await msg()).slice(0, 110));
    if (i === 0) await shot(p, `${g}-${m}-done`);
    await p.getByTestId('next-round').click().catch(() => {}); await p.waitForTimeout(300);
  }
  await p.getByTestId('mission-result').waitFor({ timeout: 4000 }).then(async () => console.log(' RESULT:', (await p.getByTestId('mission-result').innerText()).split('\n').slice(0, 4).join(' | '))).catch(() => console.log(' !! no result'));
}
console.log('errs', errs); await b.close();
