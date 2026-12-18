import { start, shot, BASE } from './lib.mjs';
const { b, p, errs } = await start(1366, 820);
await shot(p, 'n-worlds');
await p.goto(BASE + '/', { waitUntil: 'networkidle' }); await shot(p, 'n-landing');
await p.goto(BASE + '/home/', { waitUntil: 'networkidle' }); await shot(p, 'n-home');
await p.goto(BASE + '/location/?g=precision-lab', { waitUntil: 'networkidle' }); await shot(p, 'n-loc');
console.log(errs); await b.close();
