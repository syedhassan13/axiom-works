'use client';
import { useEffect, useState } from 'react';
import { VernierCaliper, type Obj } from './Vernier';
import { Micrometer } from './Micrometer';
import { Ruler } from './Instruments';
import { dpOf, micRead, roundTo, vernierRead } from './measure';
import { useGame } from '../core/GameShell';

export type Inst = 'ruler' | 'vern10' | 'vern20' | 'vern50' | 'mic';
export const INST: Record<Inst, { name: string; lc: number; max: number; n?: number }> = {
  ruler: { name: 'Steel rule', lc: 1, max: 60 },
  vern10: { name: 'Vernier caliper (10 div)', lc: 0.1, max: 88, n: 10 },
  vern20: { name: 'Vernier caliper (20 div)', lc: 0.05, max: 88, n: 20 },
  vern50: { name: 'Vernier caliper (50 div)', lc: 0.02, max: 88, n: 50 },
  mic: { name: 'Micrometer screw gauge', lc: 0.01, max: 24 },
};
export const parseNum = (s: string) => { const v = parseFloat(s.replace(',', '.')); return Number.isFinite(v) ? v : NaN; };

/** What the instrument displays for a given true opening. */
export function displayed(inst: Inst, opening: number, zero: number, obj?: Obj | null): number {
  if (inst === 'ruler') return roundTo(obj ? obj.mm : opening, 1);
  if (inst === 'mic') return micRead(opening, zero).reading;
  return vernierRead(opening, zero, INST[inst].n!).reading;
}

export interface Logged { reading: number; lc: number; inst: Inst }

/** A working bench instrument + a "log reading" box that checks what the student read against what the instrument shows. */
export function MeasureStation({ inst, object, zeroError = 0, onLog, hint, bare, resetKey, zeroMode }: { inst: Inst; object: Obj | null; zeroError?: number; onLog?: (l: Logged) => void; hint?: boolean; bare?: boolean; resetKey?: unknown; zeroMode?: boolean }) {
  const { say } = useGame();
  const meta = INST[inst];
  const [opening, setOpening] = useState(object ? object.mm + 4 : 12);
  const [txt, setTxt] = useState('');
  useEffect(() => { setOpening(object ? Math.min(meta.max - 2, object.mm + 4) : 12); setTxt(''); }, [object?.mm, object?.kind, inst, resetKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = displayed(inst, opening, zeroError, object);
  const log = () => {
    const v = parseNum(txt);
    if (!Number.isFinite(v)) { say('Type the number you read from the scales, in mm.', 'bad'); return; }
    if (zeroMode && opening > 0.006) { say('Close the jaws completely first — then read the scales.', 'bad'); return; }
    if (!object && !zeroMode && inst !== 'ruler') { say('Pick up the part first.', 'bad'); return; }
    if (object && inst !== 'ruler' && Math.abs(opening - object.mm) > 0.006) { say('The jaws are not gripping the part yet — close them gently until they touch.', 'bad'); return; }
    if (Math.abs(v - shown) > meta.lc * 0.51) {
      const diff = v - shown;
      say(Math.abs(Math.abs(diff) - 1) < 0.06 || Math.abs(Math.abs(diff) - 0.5) < 0.06 ? 'Off by a whole main-scale step — recheck which main-scale line is just left of the vernier zero.' : inst === 'mic' ? 'Not quite. Read the sleeve (0.5 mm marks) first, then add thimble divisions × 0.01 mm.' : 'Not quite. Main scale reading just before the zero + (coinciding vernier line × least count).', 'bad');
      return;
    }
    say(`Logged ${v.toFixed(dpOf(meta.lc))} mm.`, 'good'); onLog?.({ reading: roundTo(v, meta.lc / 10), lc: meta.lc, inst }); setTxt('');
  };
  return (
    <div>
      {inst === 'ruler' && <Ruler object={object} lc={1} />}
      {meta.n && <VernierCaliper n={meta.n} zeroError={zeroError} opening={opening} setOpening={setOpening} object={object} hint={hint} />}
      {inst === 'mic' && <Micrometer zeroError={zeroError} opening={opening} setOpening={setOpening} object={object} />}
      {!bare && (
        <div className="flex gap-2 mt-3 items-end flex-wrap">
          <label className="grow max-w-[220px]"><span className="tray-title block mb-1">{zeroMode ? 'Reading with jaws closed (mm, ± sign)' : 'Your reading (mm)'}</span>
            <input className="gfield" inputMode="decimal" value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && log()} placeholder={`e.g. ${(12.3).toFixed(dpOf(meta.lc))}`} data-testid="reading-input" aria-label="Your reading in millimetres" /></label>
          <button className="gbtn primary" onClick={log} data-testid="log-reading">Log reading</button>
          <span className="text-xs text-[rgb(var(--steel))]">Least count {meta.lc} mm</span>
        </div>
      )}
    </div>
  );
}
