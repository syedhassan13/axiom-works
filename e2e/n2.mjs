import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
await p.goto(BASE + '/worlds/', { waitUntil: 'networkidle' }); await p.waitForTimeout(500); await shot(p, 'n-worlds');
await p.goto(BASE + '/home/', { waitUntil: 'networkidle' }); await p.waitForTimeout(300); await shot(p, 'n-home');
console.log(errs); await b.close();
