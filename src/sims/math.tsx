'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { math } from '@/engine/check';
import { Mission, Panel, Readout, SimFrame, Slider, Toggle, fmt, rad } from './kit';
import { VectorLab } from './physics2';

type Sim = () => ReactNode;
export const MATH_SIMS: Record<string, Sim> = { 'vector-lab': VectorLab };
const SVG = 'w-full rounded-xl bg-bg/50 border border-line';
const col = { mat: 'rgb(var(--mat))', brand: 'rgb(var(--brand))', gold: 'rgb(var(--gold))', mute: 'rgb(var(--mute))', bad: 'rgb(var(--bad))', good: 'rgb(var(--good))' };
const cx = (re: number, im: number) => `${fmt(re, 2)} ${im < 0 ? '−' : '+'} ${fmt(Math.abs(im), 2)}i`;
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

/* ───────── Complex plane ───────── */
MATH_SIMS['complex-plane'] = function ComplexPlane() {
  const [a, setA] = useState(2), [b, setB] = useState(1), [c, setC] = useState(1), [d, setD] = useState(3), [op, setOp] = useState(0);
  const re = [a + c, a - c, a * c - b * d, (a * c + b * d) / (c * c + d * d)][op], im = [b + d, b - d, a * d + b * c, (b * c - a * d) / (c * c + d * d)][op];
  const mod = Math.hypot(re, im), arg = (Math.atan2(im, re) * 180) / Math.PI, s = 28, o = { x: 200, y: 140 };
  const pt = (x: number, y: number) => ({ x: o.x + x * s, y: o.y - y * s });
  const dot = (x: number, y: number, c0: string, l: string) => { const p = pt(x, y); return <g><line x1={o.x} y1={o.y} x2={p.x} y2={p.y} stroke={c0} strokeWidth="2" /><circle cx={p.x} cy={p.y} r="6" fill={c0} /><text x={p.x + 8} y={p.y - 6} fill={c0} fontWeight="800" fontSize="12">{l}</text></g>; };
  return (
    <SimFrame side={<>
      <Panel title="Two complex numbers"><Slider label="Re($z_1$) = a" value={a} set={setA} min={-4} max={4} step={0.5} /><Slider label="Im($z_1$) = b" value={b} set={setB} min={-4} max={4} step={0.5} /><Slider label="Re($z_2$) = c" value={c} set={setC} min={-4} max={4} step={0.5} /><Slider label="Im($z_2$) = d" value={d} set={setD} min={-4} max={4} step={0.5} />
        <Toggle options={['z₁ + z₂', 'z₁ − z₂', 'z₁ × z₂', 'z₁ ÷ z₂']} value={op} set={setOp} /></Panel>
      <Readout items={[{ k: 'Result', v: cx(re, im), hot: true }, { k: 'Modulus', v: fmt(mod) }, { k: 'Argument', v: `${fmt(arg, 1)}°` }, { k: 'Conjugate of $z_1$', v: cx(a, -b) }, { k: '$|z_1|$', v: fmt(Math.hypot(a, b)) }]} />
      <Mission id="cplx-mult" task="Choose $z_1$ and $z_2$ so that $z_1\\times z_2$ is **purely imaginary** (real part 0) and not zero. (Hint: try $1+i$ and $1-i$… then think again!)" check={() => { const pr = a * c - b * d, pi2 = a * d + b * c; const ok = Math.abs(pr) < 1e-9 && Math.abs(pi2) > 0.4; return { ok, msg: ok ? `Product = ${cx(pr, pi2)}. Multiplying adds arguments — arguments summed to 90°.` : `Product is ${cx(pr, pi2)} — need Re = 0 and Im ≠ 0, i.e. ac = bd.` }; }} />
    </>}>
      <svg viewBox="0 0 400 280" className={SVG}>
        <line x1="0" x2="400" y1={o.y} y2={o.y} stroke={col.mute} opacity=".5" /><line x1={o.x} x2={o.x} y1="0" y2="280" stroke={col.mute} opacity=".5" />
        <text x="380" y={o.y - 6} fill={col.mute} fontSize="11">Re</text><text x={o.x + 6} y="12" fill={col.mute} fontSize="11">Im</text>
        {dot(a, b, col.mat, 'z₁')}{dot(c, d, col.brand, 'z₂')}{dot(re, im, col.gold, op === 2 ? 'z₁z₂' : 'result')}
      </svg>
      <p className="text-xs text-mute mt-2">Multiplication multiplies moduli and adds arguments: watch the gold point rotate and scale.</p>
    </SimFrame>
  );
};

/* ───────── Matrix lab ───────── */
MATH_SIMS['matrix-lab'] = function MatrixLab() {
  const [m, setM] = useState([[2, 1], [1, 1]]); const [n, setN] = useState([[1, 0], [2, 1]]);
  const set = (which: 0 | 1, i: number, j: number, v: number) => (which === 0 ? setM : setN)((p) => p.map((r, ri) => r.map((x, ci) => (ri === i && ci === j ? v : x))));
  const det = (x: number[][]) => x[0][0] * x[1][1] - x[0][1] * x[1][0];
  const mul = (x: number[][], y: number[][]) => x.map((r, i) => y[0].map((_, j) => r[0] * y[0][j] + r[1] * y[1][j] + 0 * i));
  const inv = (x: number[][]) => { const D = det(x); return D === 0 ? null : [[x[1][1] / D, -x[0][1] / D], [-x[1][0] / D, x[0][0] / D]]; };
  const box = (x: number[][], k?: 0 | 1) => <div className="inline-grid grid-cols-2 gap-1 p-2 rounded-xl bg-panel2 border border-line">{x.map((r, i) => r.map((v, j) => k === undefined ? <div key={`${i}${j}`} className="w-14 text-center mono py-1">{fmt(v, 2)}</div> : <input key={`${i}${j}`} type="number" className="w-14 text-center mono rounded bg-bg border border-line py-1" value={v} onChange={(e) => set(k, i, j, Number(e.target.value))} aria-label={`entry ${i + 1},${j + 1}`} />))}</div>;
  const iv = inv(m), AB = mul(m, n), BA = mul(n, m);
  return (
    <SimFrame side={<>
      <Readout items={[{ k: 'det A', v: fmt(det(m)), hot: true }, { k: 'det B', v: fmt(det(n)) }, { k: 'det(AB)', v: fmt(det(AB)) }, { k: 'det A × det B', v: fmt(det(m) * det(n)) }, { k: 'AB = BA ?', v: JSON.stringify(AB) === JSON.stringify(BA) ? 'yes' : 'no' }, { k: 'A singular?', v: det(m) === 0 ? 'yes' : 'no' }]} />
      <Mission id="mat-singular" task="Make matrix **A singular** (determinant 0) using entries that are **not all zero**." check={() => { const ok = det(m) === 0 && m.flat().some((x) => x !== 0); return { ok, msg: ok ? 'det A = ad − bc = 0 ⇒ no inverse (rows are proportional).' : `det A = ${det(m)}. Make ad = bc.` }; }} />
    </>}>
      <div className="grid gap-3"><div className="flex flex-wrap items-center gap-3"><b>A</b>{box(m, 0)}<b>B</b>{box(n, 1)}</div>
        <div className="flex flex-wrap items-center gap-3"><b>AB</b>{box(AB)}<b>BA</b>{box(BA)}</div>
        <div className="flex flex-wrap items-center gap-3"><b>A⁻¹</b>{iv ? box(iv) : <span className="text-bad font-bold">does not exist (det = 0)</span>}</div></div>
      <p className="text-xs text-mute mt-2">Edit any entry. Compare AB and BA: matrix multiplication is generally not commutative. det(AB) = det A · det B always.</p>
    </SimFrame>
  );
};

/* ───────── Sequence lab ───────── */
MATH_SIMS['sequence-lab'] = function SequenceLab() {
  const [kind, setKind] = useState(0), [a, setA] = useState(2), [p, setP] = useState(3), [n, setN] = useState(8);
  const term = (k: number) => (kind === 0 ? a + (k - 1) * p : kind === 1 ? a * p ** (k - 1) : 1 / (1 / a + (k - 1) * p));
  const terms = Array.from({ length: n }, (_, i) => term(i + 1));
  const sum = terms.reduce((s, x) => s + x, 0);
  const r = kind === 1 ? p : 0; const inf = kind === 1 && Math.abs(r) < 1 ? a / (1 - r) : null;
  const mx = Math.max(...terms.map(Math.abs), 1);
  return (
    <SimFrame side={<>
      <Panel title="Sequence"><Toggle options={['Arithmetic', 'Geometric', 'Harmonic']} value={kind} set={setKind} /><Slider label="First term $a$" value={a} set={setA} min={1} max={10} />
        <Slider label={kind === 1 ? 'Ratio $r$' : 'Difference $d$'} value={p} set={setP} min={kind === 1 ? -3 : 0} max={kind === 1 ? 3 : 8} step={kind === 1 ? 0.5 : 1} /><Slider label="Terms $n$" value={n} set={setN} min={2} max={12} /></Panel>
      <Readout items={[{ k: `$a_${n}$`, v: fmt(term(n), 3) }, { k: `$S_${n}$`, v: fmt(sum, 3), hot: true }, { k: 'Infinite sum', v: inf !== null ? fmt(inf, 3) : kind === 1 ? 'diverges (|r| ≥ 1)' : 'n/a' }]} />
      <Mission id="seq-gp" task="Choose a **geometric** sequence with $a=4$ whose sum to infinity is **8** (so $r=\\tfrac12$)." check={() => { const ok = kind === 1 && a === 4 && inf !== null && Math.abs(inf - 8) < 0.01; return { ok, msg: ok ? '$S_\\infty=a/(1-r)=4/0.5=8$.' : 'Switch to Geometric, set a = 4, r = 0.5.' }; }} />
    </>}>
      <svg viewBox="0 0 420 200" className={SVG}><line x1="20" x2="410" y1="100" y2="100" stroke={col.mute} opacity=".5" />
        {terms.map((t, i) => { const h = (t / mx) * 80; return <g key={i}><rect x={30 + i * (370 / n)} y={h >= 0 ? 100 - h : 100} width={Math.max(8, 370 / n - 8)} height={Math.abs(h)} fill={col.mat} rx="3" /><text x={30 + i * (370 / n)} y="195" fontSize="10" fill={col.mute}>{i + 1}</text></g>; })}</svg>
      <p className="text-xs text-mute mt-2">{terms.slice(0, 8).map((t) => fmt(t, 2)).join(', ')}{n > 8 ? ', …' : ''}</p>
    </SimFrame>
  );
};

/* ───────── Polynomial division ───────── */
MATH_SIMS['poly-lab'] = function PolyLab() {
  const [c, setC] = useState([1, -4, 1, 6]); const [a, setA] = useState(3);
  const synth = useMemo(() => { const out = [c[0]]; for (let i = 1; i < c.length; i++) out.push(c[i] + a * out[i - 1]); return out; }, [c, a]);
  const rem = synth[synth.length - 1]; const q = synth.slice(0, -1);
  const tex = (co: number[]) => co.map((k, i) => `${k}x^${co.length - 1 - i}`).join(' + ');
  const upd = (i: number, v: number) => setC((p) => p.map((x, j) => (j === i ? v : x)));
  return (
    <SimFrame side={<>
      <Panel title="Divide p(x) by (x − a)"><Slider label="$a$" value={a} set={setA} min={-5} max={5} />{c.map((v, i) => <Slider key={i} label={`Coefficient of $x^{${c.length - 1 - i}}$`} value={v} set={(x) => upd(i, x)} min={-9} max={9} />)}</Panel>
      <Readout items={[{ k: `Remainder = p(${a})`, v: String(rem), hot: true }, { k: '(x − a) is a factor?', v: rem === 0 ? 'YES ✓' : 'no' }]} />
      <Mission id="poly-factor" task="Choose $a$ (using the cubic $x^3-4x^2+x+6$) so that $(x-a)$ is a **factor** — the remainder must be 0." check={() => { const ok = c.join() === '1,-4,1,6' && rem === 0; return { ok, msg: ok ? `$(x-${a})$ divides exactly. Roots are −1, 2 and 3.` : 'Keep coefficients 1, −4, 1, 6 and find a root among ±1, ±2, ±3, ±6.' }; }} />
    </>}>
      <div className="mono text-sm overflow-x-auto"><table className="border-collapse"><tbody>
        <tr><td className="px-3 py-2 font-bold text-mute">a = {a}</td>{c.map((v, i) => <td key={i} className="px-4 py-2 text-center">{v}</td>)}</tr>
        <tr><td className="px-3 py-2 text-mute">×a ↗</td><td />{synth.slice(0, -1).map((v, i) => <td key={i} className="px-4 py-2 text-center text-mute">{v * a}</td>)}</tr>
        <tr className="border-t-2 border-brand"><td className="px-3 py-2 text-mute">sum</td>{synth.map((v, i) => <td key={i} className={`px-4 py-2 text-center font-black ${i === synth.length - 1 ? 'text-gold' : ''}`}>{v}</td>)}</tr></tbody></table></div>
      <p className="mt-3 text-sm">Quotient coefficients: <b className="mono">{q.join(', ')}</b> · Remainder: <b className="mono text-gold">{rem}</b></p>
      <p className="text-xs text-mute mt-1">p(x) = {tex(c)} → quotient {tex(q)}</p>
    </SimFrame>
  );
};

/* ───────── Counting lab ───────── */
MATH_SIMS['counting-lab'] = function CountingLab() {
  const [n, setN] = useState(6), [r, setR] = useState(3), [ord, setOrd] = useState(0);
  const rr = Math.min(r, n); const P = fact(n) / fact(n - rr), C = P / fact(rr);
  return (
    <SimFrame side={<>
      <Panel title="Choose r from n"><Toggle options={['Order matters (P)', 'Order doesn\'t (C)']} value={ord} set={setOrd} /><Slider label="n" value={n} set={setN} min={1} max={10} /><Slider label="r" value={rr} set={setR} min={0} max={n} /></Panel>
      <Readout items={[{ k: `${'$'}{}^{${n}}P_{${rr}}$`, v: String(P), hot: ord === 0 }, { k: `${'$'}{}^{${n}}C_{${rr}}$`, v: String(C), hot: ord === 1 }, { k: 'Ratio P ÷ C = r!', v: String(fact(rr)) }, { k: 'n!', v: String(fact(n)) }]} />
      <Mission id="count-comm" task="Find $n$ and $r$ such that **${}^nC_r = 10$** with $n=5$ (hint: two values of $r$ work)." check={() => { const ok = n === 5 && C === 10; return { ok, msg: ok ? '${}^5C_2={}^5C_3=10 by symmetry.' : `Now ${'$'}{}^{${n}}C_{${rr}}$ = ${C}.` }; }} />
    </>}>
      <div className="flex gap-2 flex-wrap mb-3">{Array.from({ length: n }, (_, i) => <div key={i} className={`w-11 h-11 rounded-xl grid place-items-center font-black ${i < rr ? 'bg-mat/30 border-2 border-[rgb(var(--mat))]' : 'bg-panel2'}`}>{String.fromCharCode(65 + i)}</div>)}</div>
      <p className="text-sm">There are <b>{ord === 0 ? P : C}</b> {ord === 0 ? 'ordered arrangements' : 'groups'} of {rr} from {n}. {ord === 0 ? `Each group of ${rr} can be arranged in ${rr}! = ${fact(rr)} orders.` : `Dividing the permutations ${P} by ${rr}! = ${fact(rr)} removes the orderings.`}</p>
    </SimFrame>
  );
};

/* ───────── Pascal / binomial / induction ───────── */
MATH_SIMS['pascal-lab'] = function PascalLab() {
  const [n, setN] = useState(6), [sel, setSel] = useState<[number, number] | null>(null);
  const rows = Array.from({ length: 11 }, (_, i) => Array.from({ length: i + 1 }, (_, j) => fact(i) / (fact(j) * fact(i - j))));
  const exp = rows[n].map((c, k) => `${c === 1 && k > 0 && k < n ? '' : c}${n - k > 0 ? `a${n - k > 1 ? `^${n - k}` : ''}` : ''}${k > 0 ? `b${k > 1 ? `^${k}` : ''}` : ''}`).join(' + ');
  const [dom, setDom] = useState(0);
  return (
    <SimFrame side={<>
      <Panel title="Expand (a + b)ⁿ"><Slider label="Power $n$" value={n} set={setN} min={0} max={10} /></Panel>
      <Readout items={[{ k: 'Terms', v: String(n + 1) }, { k: 'Coefficient sum = 2ⁿ', v: String(2 ** n), hot: true }, { k: 'Middle term(s)', v: n % 2 === 0 ? `T${n / 2 + 1}` : `T${(n + 1) / 2} & T${(n + 3) / 2}` }]} />
      <Panel title="Induction dominoes"><div className="flex gap-1 mb-2">{Array.from({ length: 8 }, (_, i) => <div key={i} className={`w-6 h-10 rounded transition-transform ${i < dom ? 'bg-good rotate-[40deg] translate-y-1' : 'bg-panel2 border border-line'}`} />)}</div>
        <button className="btn btn-ghost !py-1.5" onClick={() => setDom((d) => (d + 1) % 9)}>{dom === 0 ? '1. Base case: push domino 1' : dom < 8 ? 'P(k) ⇒ P(k+1): next falls' : 'Reset'}</button></Panel>
      <Mission id="pascal-t" task="Pick $n$ so that the expansion has **exactly 8 terms** and coefficients that sum to **128**." check={() => { const ok = n === 7; return { ok, msg: ok ? '$n+1=8$ terms and $2^7=128$.' : `n = ${n} gives ${n + 1} terms and sum ${2 ** n}.` }; }} />
    </>}>
      <div className="overflow-x-auto"><div className="min-w-[380px] text-center mono text-sm">{rows.slice(0, 11).map((row, i) => <div key={i} className={`flex justify-center gap-1 my-0.5 ${i === n ? 'font-black text-mat' : 'text-mute'}`}>{row.map((v, j) => <button key={j} onClick={() => setSel([i, j])} className={`w-10 py-0.5 rounded ${sel && sel[0] === i && sel[1] === j ? 'bg-brand/30' : i === n ? 'bg-mat/20' : ''}`} aria-label={`row ${i} entry ${j}`}>{v}</button>)}</div>)}</div></div>
      {sel && <p className="text-sm mt-2">Entry = {'C(' + sel[0] + ',' + sel[1] + ')'} = {rows[sel[0]][sel[1]]}{sel[0] > 0 && sel[1] > 0 && sel[1] < sel[0] ? ` = ${rows[sel[0] - 1][sel[1] - 1]} + ${rows[sel[0] - 1][sel[1]]} (sum of the two above)` : ''}.</p>}
      <p className="mono text-xs mt-2 break-words">(a+b)^{n} = {exp}</p>
    </SimFrame>
  );
};

/* ───────── Unit circle & identities ───────── */
MATH_SIMS['trig-lab'] = function TrigLab() {
  const [t, setT] = useState(45), [u, setU] = useState(30);
  const s = Math.sin(rad(t)), c = Math.cos(rad(t)), R = 90, o = { x: 130, y: 130 };
  const p = { x: o.x + R * c, y: o.y - R * s };
  const quad = ((Math.floor(((t % 360) + 360) % 360 / 90)) % 4) + 1;
  const lhs = Math.sin(rad(t + u)), rhs = Math.sin(rad(t)) * Math.cos(rad(u)) + Math.cos(rad(t)) * Math.sin(rad(u));
  return (
    <SimFrame side={<>
      <Panel title="Angles"><Slider label="Angle $\theta$" value={t} set={setT} min={0} max={360} step={5} unit="°" /><Slider label="Second angle $\phi$" value={u} set={setU} min={0} max={180} step={5} unit="°" /></Panel>
      <Readout items={[{ k: 'sin θ', v: fmt(s, 4), hot: true }, { k: 'cos θ', v: fmt(c, 4), hot: true }, { k: 'tan θ', v: Math.abs(c) < 1e-9 ? '∞' : fmt(s / c, 4) }, { k: 'Quadrant', v: String(quad) }, { k: 'sin(θ+φ)', v: fmt(lhs, 4) }, { k: 'sinθcosφ+cosθsinφ', v: fmt(rhs, 4) }]} />
      <Mission id="trig-210" task="Set $\\theta$ so that **both sin θ and cos θ are negative** and $|\\sin\\theta|=0.5$ (a $30^\\circ$ reference angle)." check={() => { const ok = s < 0 && c < 0 && Math.abs(Math.abs(s) - 0.5) < 0.02; return { ok, msg: ok ? 'θ = 210°: third quadrant (tan positive), reference angle 30°.' : `sin = ${fmt(s, 2)}, cos = ${fmt(c, 2)} — try the third quadrant.` }; }} />
    </>}>
      <svg viewBox="0 0 400 260" className={SVG}><circle cx={o.x} cy={o.y} r={R} fill="none" stroke={col.mute} /><line x1="20" x2="240" y1={o.y} y2={o.y} stroke={col.mute} opacity=".5" /><line x1={o.x} x2={o.x} y1="20" y2="240" stroke={col.mute} opacity=".5" />
        <line x1={o.x} y1={o.y} x2={p.x} y2={p.y} stroke={col.mat} strokeWidth="3" /><line x1={p.x} y1={p.y} x2={p.x} y2={o.y} stroke={col.gold} strokeWidth="3" /><line x1={o.x} y1={o.y} x2={p.x} y2={o.y} stroke={col.brand} strokeWidth="3" /><circle cx={p.x} cy={p.y} r="6" fill={col.mat} />
        <text x="262" y="100" fill={col.gold} fontWeight="800">sin θ = {fmt(s, 3)}</text><text x="262" y="125" fill={col.brand} fontWeight="800">cos θ = {fmt(c, 3)}</text><text x="262" y="150" fill={col.mute}>Q{quad}: {['all +', 'sin +', 'tan +', 'cos +'][quad - 1]}</text></svg>
    </SimFrame>
  );
};

/* ───────── Trig graph plotter ───────── */
MATH_SIMS['trig-graph'] = function TrigGraph() {
  const [fn, setFn] = useState(0), [A, setA] = useState(1), [B, setB] = useState(1), [Cc, setC] = useState(0), [D, setD] = useState(0);
  const f = (x: number) => (fn === 0 ? A * Math.sin(B * x + Cc) + D : fn === 1 ? A * Math.cos(B * x + Cc) + D : A * Math.tan(B * x + Cc) + D);
  const W = 440, H = 220, X = (x: number) => W / 2 + (x / (2 * Math.PI)) * (W / 2 - 15), Y = (y: number) => H / 2 - y * 25;
  let path = ''; let prev: number | null = null;
  for (let i = 0; i <= 400; i++) { const x = -2 * Math.PI + (i / 400) * 4 * Math.PI, y = f(x); if (!isFinite(y) || Math.abs(y) > 4.2) { prev = null; continue; } path += `${prev === null ? 'M' : 'L'}${X(x).toFixed(1)},${Y(y).toFixed(1)} `; prev = y; }
  const per = fn === 2 ? Math.PI / Math.abs(B) : (2 * Math.PI) / Math.abs(B);
  return (
    <SimFrame side={<>
      <Panel title="y = a·f(bx + c) + d"><Toggle options={['sin', 'cos', 'tan']} value={fn} set={setFn} /><Slider label="Amplitude $a$" value={A} set={setA} min={0.5} max={3} step={0.5} /><Slider label="Frequency $b$" value={B} set={setB} min={0.5} max={4} step={0.5} /><Slider label="Phase $c$" value={Cc} set={setC} min={-3} max={3} step={0.25} unit="rad" /><Slider label="Shift $d$" value={D} set={setD} min={-2} max={2} step={0.5} /></Panel>
      <Readout items={[{ k: 'Amplitude', v: fn === 2 ? 'none' : fmt(Math.abs(A)) }, { k: 'Period', v: `${fmt(per / Math.PI, 2)}π`, hot: true }, { k: 'Maximum', v: fn === 2 ? '∞' : fmt(D + Math.abs(A)) }, { k: 'Minimum', v: fn === 2 ? '−∞' : fmt(D - Math.abs(A)) }]} />
      <Mission id="trig-period" task="Make $y=a\\sin(bx)$ with **amplitude 2** and **period $\\pi$** (so $b=2$)." check={() => { const ok = fn === 0 && A === 2 && B === 2 && Cc === 0 && D === 0; return { ok, msg: ok ? 'Period $=2\\pi/b=\\pi$.' : 'Choose sin, a = 2, b = 2, c = 0, d = 0.' }; }} />
    </>}>
      <svg viewBox={`0 0 ${W} ${H}`} className={SVG}><line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke={col.mute} opacity=".5" /><line x1={W / 2} x2={W / 2} y1="0" y2={H} stroke={col.mute} opacity=".5" />
        {[-2, -1, 1, 2].map((k) => <text key={k} x={X(k * Math.PI) - 8} y={H / 2 + 14} fontSize="10" fill={col.mute}>{k}π</text>)}<path d={path} fill="none" stroke={col.mat} strokeWidth="3" /></svg>
    </SimFrame>
  );
};

/* ───────── General function plotter ───────── */
MATH_SIMS['graph-plotter'] = function GraphPlotter() {
  const [src, setSrc] = useState('sin(x) + x/3'); const [range, setRange] = useState(6);
  const { path, err, roots } = useMemo(() => {
    try { const node = math.compile(src); const W = 440, H = 240; let d = '', prev: number | null = null; const rts: number[] = []; let py: number | null = null, px = 0;
      for (let i = 0; i <= 400; i++) { const x = -range + (i / 400) * 2 * range; const y = Number(node.evaluate({ x })); if (!isFinite(y) || Math.abs(y) > range * 1.2) { prev = null; py = null; continue; }
        d += `${prev === null ? 'M' : 'L'}${(W / 2 + (x / range) * (W / 2 - 10)).toFixed(1)},${(H / 2 - (y / range) * (H / 2 - 10)).toFixed(1)} `; prev = y; if (py !== null && py * y < 0) rts.push(px + (x - px) * (Math.abs(py) / (Math.abs(py) + Math.abs(y)))); py = y; px = x; }
      return { path: d, err: '', roots: rts }; } catch (e) { return { path: '', err: 'Cannot parse that expression — use x, sin(x), x^2, sqrt(x)…', roots: [] as number[] }; }
  }, [src, range]);
  return (
    <SimFrame side={<>
      <Panel title="f(x) ="><input value={src} onChange={(e) => setSrc(e.target.value)} className="w-full rounded-xl bg-bg border border-line px-3 py-2 mono" aria-label="function of x" /><div className="flex flex-wrap gap-1.5 mt-2">{['x^2-4', 'sin(x)', 'x^3-3x', '1/x', 'sqrt(x)', 'abs(x)', 'cos(2x)'].map((p) => <button key={p} className="chip !py-1" onClick={() => setSrc(p)}>{p}</button>)}</div><Slider label="Window ±" value={range} set={setRange} min={2} max={12} /></Panel>
      <Readout items={[{ k: 'Sign changes (roots)', v: String(roots.length), hot: true }, { k: 'Roots ≈', v: roots.slice(0, 4).map((r) => fmt(r, 2)).join(', ') || '–' }]} />
      <Mission id="plot-roots" task="Type a function with **exactly 2 real roots** in the window — e.g. $x^2-4$." check={() => { const ok = !err && roots.length === 2; return { ok, msg: ok ? 'Roots are where the graph crosses the x-axis.' : `Detected ${roots.length} crossings.` }; }} />
    </>}>
      {err ? <p className="text-bad font-bold">{err}</p> : <svg viewBox="0 0 440 240" className={SVG}><line x1="0" x2="440" y1="120" y2="120" stroke={col.mute} opacity=".5" /><line x1="220" x2="220" y1="0" y2="240" stroke={col.mute} opacity=".5" /><path d={path} fill="none" stroke={col.mat} strokeWidth="3" />
        {roots.map((r, i) => <circle key={i} cx={220 + (r / range) * 210} cy="120" r="5" fill={col.gold} />)}</svg>}
    </SimFrame>
  );
};
