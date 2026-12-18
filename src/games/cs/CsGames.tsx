'use client';
import { RoundsMission, type RoundsCfg, type SceneProps } from '../core/Rounds';
import { Mono } from '../physics/art';
import { GATES, combosOf, evalNet, gateOut, type GateName, type Net } from './logic';

const HI = '#6ed68c', LO = '#4a5766', INK = '#cbd3da', AMB = '#f0b44c', CY = '#4cc9e0', RED = '#ee6a4a';
const Board = ({ h, children, label }: { h: number; children: React.ReactNode; label: string }) => (
  <svg viewBox={`0 0 1000 ${h}`} className="w-full block" role="img" aria-label={label}><rect width="1000" height={h} fill="#11181a" />{Array.from({ length: Math.floor(h / 24) }, (_, i) => <line key={i} x1="0" x2="1000" y1={12 + i * 24} y2={12 + i * 24} stroke="#17221f" />)}{children}</svg>
);

/* ===================================================== Logic gates */
export { GATES, gateOut, evalNet, combosOf };
export type { GateName, Net };
interface LgR { title: string; story: string; net: Net; ref: GateName[] }
const bitsOf = (c: number[]) => c.join('');
function pos(net: Net, name: string): [number, number] { const i = net.ins.indexOf(name); if (i >= 0) return [110, 90 + i * (240 / Math.max(1, net.ins.length - 1 || 1)) * (net.ins.length > 1 ? 1 : 0) + (net.ins.length === 1 ? 140 : 0)]; const nd = net.nodes.find((n) => n.id === name)!; return [nd.x + 90, nd.y]; }
function LogicScene({ R, p, t, phase }: SceneProps<LgR>) {
  const gates = R.net.nodes.map((_, i) => (p['g' + i] ? GATES[p['g' + i] - 1] : null)); const complete = gates.every(Boolean); const combos = combosOf(R.net.ins.length); const refs = combos.map((c) => evalNet(R.net, R.ref, c).outs);
  const idx = phase === 'plan' ? 0 : Math.max(0, Math.min(combos.length - 1, Math.floor((Number.isFinite(t) ? t : 0) / 0.7))); const cur = combos[idx] ?? combos[0]; const live = complete ? evalNet(R.net, gates as GateName[], cur) : null;
  const mine = complete ? combos.map((c) => evalNet(R.net, gates as GateName[], c).outs) : [];
  const sig = (name: string) => (live ? live.v[name] : R.net.ins.includes(name) ? cur[R.net.ins.indexOf(name)] : 0);
  const ys = (i: number) => 90 + i * (R.net.ins.length > 1 ? 240 / (R.net.ins.length - 1) : 0);
  const ipos = (name: string): [number, number] => { const i = R.net.ins.indexOf(name); return i >= 0 ? [110, ys(i)] : pos(R.net, name); };
  const nodePos = (id: string): [number, number] => { const nd = R.net.nodes.find((n) => n.id === id)!; return [nd.x + 90, nd.y]; };
  const src = (name: string): [number, number] => (R.net.ins.includes(name) ? ipos(name) : nodePos(name));
  const H = Math.max(360, 100 + combos.length * 28 + 70);
  return (
    <Board h={H} label="Logic circuit with switches, gates and outputs">
      {R.net.nodes.map((nd, i) => [nd.a, nd.b].filter(Boolean).map((s, k) => { const [sx, sy] = src(s as string); const ty = nd.b ? nd.y - 14 + k * 28 : nd.y; return <polyline key={`${i}-${k}`} points={`${sx},${sy} ${(sx + nd.x) / 2},${sy} ${(sx + nd.x) / 2},${ty} ${nd.x},${ty}`} fill="none" stroke={sig(s as string) ? HI : LO} strokeWidth="3" />; }))}
      {R.net.outs.map((o, i) => { const [sx, sy] = nodePos(o.node); return <g key={i}><line x1={sx} y1={sy} x2={560} y2={sy} stroke={sig(o.node) ? HI : LO} strokeWidth="3" /><circle cx={575} cy={sy} r="14" fill={sig(o.node) ? HI : '#1b2623'} stroke="#3a4a45" strokeWidth="2" /><Mono x={575} y={sy + 34} anchor="middle" size={12} fill={INK}>{o.name}</Mono></g>; })}
      {R.net.ins.map((n, i) => <g key={n}><circle cx={110} cy={ys(i)} r="14" fill={sig(n) ? HI : '#1b2623'} stroke="#3a4a45" strokeWidth="2" /><Mono x={60} y={ys(i) + 5} anchor="end" size={13} fill={INK}>{n}</Mono><Mono x={110} y={ys(i) + 5} anchor="middle" size={13} fill="#0c1512">{cur[i]}</Mono></g>)}
      {R.net.nodes.map((nd, i) => <g key={nd.id}><path d={`M${nd.x} ${nd.y - 28} h38 a28 28 0 0 1 0 56 h-38 z`} fill="#1b2a27" stroke={gates[i] ? HI : AMB} strokeWidth="2.5" strokeDasharray={gates[i] ? '' : '5 4'} /><Mono x={nd.x + 38} y={nd.y + 5} anchor="middle" size={13} fill={gates[i] ? INK : AMB}>{gates[i] ?? '?'}</Mono></g>)}
      <g transform="translate(660,40)"><Mono x={0} y={0} size={12} fill={INK}>truth table</Mono>
        <text x="0" y="22" fill="#7a8a86" fontSize="11" fontFamily="Consolas,monospace">{R.net.ins.join('')}   {R.net.outs.map((o) => o.name).join(' ')} ← target</text><text x="250" y="22" fill="#7a8a86" fontSize="11" fontFamily="Consolas,monospace">yours</text>
        {combos.map((c, i) => { const done = phase === 'done' || i <= idx && phase === 'run'; const ok = mine[i] && mine[i].join('') === refs[i].join(''); return <g key={i} transform={`translate(0,${44 + i * 28})`}><rect x="-6" y="-16" width="320" height="24" fill={i === idx && phase === 'run' ? '#23332f' : 'transparent'} /><text fill={INK} fontSize="14" fontFamily="Consolas,monospace">{bitsOf(c)}  →  <tspan fill={CY}>{refs[i].join(' ')}</tspan></text><text x="250" fill={done && complete ? (ok ? HI : RED) : '#3a4a45'} fontSize="14" fontFamily="Consolas,monospace">{done && complete ? `${mine[i].join(' ')} ${ok ? '✓' : '✗'}` : '–'}</text></g>; })}</g>
    </Board>
  );
}
const NET2: Net = { ins: ['A', 'B'], nodes: [{ id: 'g0', a: 'A', b: 'B', x: 300, y: 210 }], outs: [{ name: 'LIGHT', node: 'g0' }] };
const NET3: Net = { ins: ['DOOR', 'WINDOW', 'KEY'], nodes: [{ id: 'g0', a: 'DOOR', b: 'WINDOW', x: 230, y: 130 }, { id: 'g1', a: 'KEY', x: 230, y: 290 }, { id: 'g2', a: 'g0', b: 'g1', x: 400, y: 210 }], outs: [{ name: 'ALARM', node: 'g2' }] };
const NETH: Net = { ins: ['A', 'B'], nodes: [{ id: 'g0', a: 'A', b: 'B', x: 300, y: 130 }, { id: 'g1', a: 'A', b: 'B', x: 300, y: 290 }], outs: [{ name: 'SUM', node: 'g0' }, { name: 'CARRY', node: 'g1' }] };
export const logicCfg: RoundsCfg<LgR> = {
  rounds: () => [
    { title: 'Staircase light', story: 'A staircase light has a switch at the bottom and one at the top. **Flipping either switch must toggle the light.**', net: NET2, ref: ['XOR'] },
    { title: 'Door alarm', story: 'The alarm sounds if the **door OR the window** is open — **unless the key-switch is on** (the owner is home).', net: NET3, ref: ['OR', 'NOT', 'AND'] },
    { title: 'Half adder', story: 'Add two single bits. **SUM** is the bit you write down, **CARRY** is the bit you carry. (0+0=00, 0+1=01, 1+1=10.)', net: NETH, ref: ['XOR', 'AND'] },
  ],
  roundTitle: (R) => R.title,
  params: (R) => R.net.nodes.map((_, i) => ({ id: 'g' + i, label: `Gate ${i + 1}`, init: 0, options: [{ v: 1, label: 'AND' }, { v: 2, label: 'OR' }, { v: 3, label: 'XOR' }, { v: 4, label: 'NAND' }, { v: 5, label: 'NOR' }, { v: 6, label: 'NOT' }] })),
  info: (R) => `${R.story} Choose a **gate for every slot** so your circuit’s output matches the **target truth table** in all rows. (NOT ignores its second input.)`,
  evaluate: (R, p) => {
    const gates = R.net.nodes.map((_, i) => (p['g' + i] ? GATES[p['g' + i] - 1] : null)); const T = (R.net.ins.length === 2 ? 4 : 8) * 0.7 + 0.3;
    if (!gates.every(Boolean)) return { ok: false, T: 0.4, msg: 'Every gate slot needs a gate — pick one for each.' };
    const combos = combosOf(R.net.ins.length); const bad = combos.filter((c) => evalNet(R.net, gates as GateName[], c).outs.join('') !== evalNet(R.net, R.ref, c).outs.join(''));
    return { ok: bad.length === 0, T, msg: bad.length === 0 ? 'Every row matches! A circuit is just gates wired so that each input pattern produces the required output — here a truth table became hardware.' : `${bad.length} of ${combos.length} rows are wrong (first: inputs ${bitsOf(bad[0])}). Compare which input patterns should give 1.` };
  },
  Scene: LogicScene,
  formulas: 'AND: 1 only if **both** inputs are 1 · OR: 1 if **at least one** is 1 · NOT: flips the bit\n\nXOR: 1 if the inputs **differ** · NAND = NOT(AND) · NOR = NOT(OR)\n\nHalf adder: SUM = A XOR B, CARRY = A AND B',
  discoveries: ['Logic gates implement Boolean functions; a truth table lists the output for every input pattern.', 'XOR (inputs differ) is the “toggle from either switch” gate and the SUM bit of binary addition.', 'A half adder is just XOR plus AND — arithmetic in a computer is built from these gates.'],
};
export const LogicMission = () => <RoundsMission cfg={logicCfg} />;

/* ===================================================== Binary repair */
interface BnR { kind: 'dec' | 'hex' | 'ascii'; target: number; title: string }
const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0');
function BitsScene({ R, p, set, phase }: SceneProps<BnR> & { set?: (id: string, v: number) => void }) {
  const bits = Array.from({ length: 8 }, (_, i) => p['b' + (7 - i)] ?? 0); const val = bits.reduce((a, b, i) => a * 2 + b, 0); const ch = val >= 32 && val < 127 ? String.fromCharCode(val) : '·'; const ok = val === R.target;
  return (
    <Board h={380} label="Eight binary switches with place values">
      {bits.map((b, i) => { const x = 90 + i * 105, pv = 1 << (7 - i); return (
        <g key={i} role="switch" aria-checked={!!b} aria-label={`bit ${7 - i}, value ${pv}`} tabIndex={0} data-testid={`bit-${7 - i}`} style={{ cursor: 'pointer' }} onClick={() => set?.('b' + (7 - i), b ? 0 : 1)} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), set?.('b' + (7 - i), b ? 0 : 1))}>
          <rect x={x} y="120" width="70" height="120" rx="10" fill="#1b2623" stroke={b ? HI : '#3a4a45'} strokeWidth="2.5" />
          <rect x={x + 10} y={b ? 130 : 180} width="50" height="50" rx="8" fill={b ? HI : '#4a5766'} /><Mono x={x + 35} y={b ? 162 : 212} anchor="middle" size={22} fill="#0c1512">{b}</Mono>
          <Mono x={x + 35} y={104} anchor="middle" size={14} fill={AMB}>{pv}</Mono><Mono x={x + 35} y={262} anchor="middle" size={11} fill="#7a8a86">2^{7 - i}</Mono></g>); })}
      <g transform="translate(90,300)"><rect width="820" height="60" fill="#0e1514" stroke="#2a3a36" /><Mono x={16} y={26} size={14} fill={INK}>binary {bits.join('')}</Mono><Mono x={16} y={48} size={14} fill={INK}>= {bits.map((b, i) => (b ? 1 << (7 - i) : 0)).filter(Boolean).join(' + ') || '0'}</Mono>
        <Mono x={420} y={26} size={14} fill={AMB}>decimal {val}</Mono><Mono x={420} y={48} size={14} fill={AMB}>hex 0x{hex(val)} · ASCII “{ch}”</Mono><Mono x={640} y={38} size={15} fill={phase === 'done' && ok ? HI : CY}>{R.kind === 'dec' ? `target ${R.target}` : R.kind === 'hex' ? `target 0x${hex(R.target)}` : `target letter “${String.fromCharCode(R.target)}”`}</Mono></g>
      <Mono x={20} y={34} size={14} fill={INK}>Click a switch to flip its bit (or focus it and press Space).</Mono>
    </Board>
  );
}
export const bitsCfg: RoundsCfg<BnR> = {
  rounds: () => [{ kind: 'dec', target: 37, title: 'Decimal 37' }, { kind: 'hex', target: 0xb4, title: 'Hex B4' }, { kind: 'ascii', target: 75, title: 'The letter K' }],
  roundTitle: (R) => R.title,
  params: () => Array.from({ length: 8 }, (_, i) => ({ id: 'b' + (7 - i), label: `bit ${7 - i}`, init: 0, hidden: true, options: [{ v: 0, label: '0' }, { v: 1, label: '1' }] })),
  info: (R) => R.kind === 'dec' ? 'The memory chip is storing garbage. Set the **eight bits** so the byte holds the decimal number **37**. Each switch adds its place value (128, 64, … 1).' : R.kind === 'hex' ? 'The diagnostic display must read **hex B4**. Remember: one hex digit is four bits — B = 11 = 1011 and 4 = 0100.' : 'A text file must contain the letter **K**. Characters are stored as numbers: look at the ASCII code, then set the bits. (“A” is 65.)',
  evaluate: (R, p) => { const v = Array.from({ length: 8 }, (_, i) => p['b' + (7 - i)] ?? 0).reduce((a, b) => a * 2 + b, 0); const ok = v === R.target; return { ok, T: 0.5, msg: ok ? (R.kind === 'dec' ? '37 = 32 + 4 + 1 = 00100101. Each bit is a power of two.' : R.kind === 'hex' ? `0xB4 = 1011 0100 = 180: one hex digit per four bits.` : 'K is code 75 = 01001011. Text is just numbers with an agreed table (ASCII).') : `The byte is ${v} (0x${hex(v)}); need ${R.target} (0x${hex(R.target)}). ${v > R.target ? 'Too big — clear a high bit.' : 'Too small — set another bit.'}` }; },
  Scene: BitsScene as never,
  formulas: 'Place values: $128, 64, 32, 16, 8, 4, 2, 1$ ($2^7 … 2^0$)\n\nDecimal = sum of place values of the 1-bits.\n\nHex: group bits in fours; $0–9$ then $A=10, B=11, C=12, D=13, E=14, F=15$.\n\nASCII: “A” = 65, “a” = 97, “0” = 48.',
  discoveries: ['A byte is eight bits; each bit position has a place value that is a power of two.', 'Hexadecimal is shorthand for binary: one hex digit = four bits.', 'Text is stored as numbers: ASCII maps each character to a code (K = 75).'],
};
export const BitsMission = () => <RoundsMission cfg={bitsCfg} />;
