import { describe, it, expect } from 'vitest';
import { LEVELS, simulate, solved, countLines } from '../src/games/cs/robot';
import { bubbleSwaps, inversions, isSorted, swapAt, maxProbes, binaryProbes, candidates } from '../src/games/cs/algo';
import { evalNet, combosOf, gateOut, type Net } from '../src/games/cs/logic';

const L = (id: string) => LEVELS.find((l) => l.id === id)!;
const ALL = (l: ReturnType<typeof L>, code: string) => [l.grid, ...l.hidden].map((g) => simulate(code, g));
const HALL = 'while not at_goal():\n    if coin_here():\n        pick()\n    if front_clear():\n        move()\n    elif right_clear():\n        turn_right()\n    else:\n        turn_left()\n';

describe('robot academy (sandboxed Python)', () => {
  it('level 1: four moves reach the flag', () => { const r = simulate('move()\nmove()\nmove()\nmove()', L('l1').grid); expect(solved(r, L('l1'))).toBe(true); expect(r.acts.length).toBe(5); });
  it('level 1: too few moves does not reach the flag', () => { const r = simulate('move()\nmove()', L('l1').grid); expect(solved(r, L('l1'))).toBe(false); });
  it('driving into a wall is reported, not thrown', () => { const r = simulate('for i in range(20):\n    move()', L('l1').grid); expect(r.error).toMatch(/wall/); expect(r.acts[r.acts.length - 1].k).toBe('crash'); });
  it('level 2: a 2-line loop solves it within the 3-line limit', () => { const code = 'for i in range(13):\n    move()'; const r = simulate(code, L('l2').grid); expect(solved(r, L('l2'))).toBe(true); expect(countLines(code)).toBeLessThanOrEqual(L('l2').maxLines!); });
  it('level 3: loops and turns', () => { const code = 'for i in range(4):\n    move()\nturn_right()\nfor i in range(3):\n    move()\nturn_left()\nmove()\nmove()'; expect(solved(simulate(code, L('l3').grid), L('l3'))).toBe(true); });
  it('level 4: the sensing loop solves the visible AND both unseen maps', () => {
    const l = L('l4'); for (const r of ALL(l, HALL)) expect(solved(r, l)).toBe(true);
  });
  it('level 4: a hard-coded path that works on the visible map fails on an unseen one', () => {
    const l = L('l4'); const hard = 'for i in range(4):\n    move()\nturn_right()\nmove()\nmove()';
    const res = ALL(l, hard); expect(res.some((r) => !solved(r, l))).toBe(true);
  });
  it('level 5: collects every coin on every map with the coin-aware loop, but not without picking', () => {
    const l = L('l5'); for (const r of ALL(l, HALL)) expect(solved(r, l)).toBe(true);
    const noPick = HALL.replace('    if coin_here():\n        pick()\n', ''); expect(ALL(l, noPick).every((r) => !solved(r, l))).toBe(true);
  });
  it('an infinite loop is stopped by the resource limits', () => { const r = simulate('while True:\n    turn_left()', L('l1').grid); expect(r.error).toBeTruthy(); expect(r.acts.length).toBeLessThan(500); });
  it('student code cannot reach the host: no imports other than math/turtle, no eval', () => {
    expect(simulate('import os', L('l1').grid).error).toMatch(/ModuleNotFound/);
    expect(simulate('eval("1+1")', L('l1').grid).error).toBeTruthy();
    expect(simulate('open("x")', L('l1').grid).error).toBeTruthy();
  });
  it('syntax errors become messages', () => { expect(simulate('move(', L('l1').grid).error).toBeTruthy(); });
});

describe('algorithm factory', () => {
  it('inversions count equals bubble sort swaps', () => { for (const a of [[3, 1, 2], [5, 4, 3, 2, 1], [1, 2, 3], [2, 1, 4, 3, 6, 5, 8, 7]]) expect(bubbleSwaps(a)).toBe(inversions(a)); });
  it('one adjacent swap changes the inversion count by exactly one', () => { const a = [4, 2, 5, 1, 3]; for (let i = 0; i < a.length - 1; i++) expect(Math.abs(inversions(swapAt(a, i)) - inversions(a))).toBe(1); });
  it('isSorted', () => { expect(isSorted([1, 2, 2, 5])).toBe(true); expect(isSorted([2, 1])).toBe(false); });
  it('binary search probe budget', () => { expect(maxProbes(15)).toBe(4); expect(maxProbes(31)).toBe(5); expect(maxProbes(63)).toBe(6); });
  it('binary search never exceeds the budget for any target', () => {
    for (const n of [15, 31, 63]) { const a = Array.from({ length: n }, (_, i) => i * 3 + 1); for (const t of a) expect(binaryProbes(a, t).length).toBeLessThanOrEqual(maxProbes(n)); }
  });
  it('candidate range shrinks', () => { const a = [10, 20, 30, 40, 50, 60, 70]; expect(candidates(a, [3], 60)).toEqual([4, 6]); expect(candidates(a, [3, 5], 60)).toEqual([4, 6]); expect(candidates(a, [3, 5, 6], 60)).toEqual([4, 5]); });
});

describe('logic gates', () => {
  it('gate truth tables', () => {
    expect([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => gateOut('XOR', a, b))).toEqual([0, 1, 1, 0]);
    expect([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => gateOut('NAND', a, b))).toEqual([1, 1, 1, 0]);
    expect([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => gateOut('NOR', a, b))).toEqual([1, 0, 0, 0]);
    expect(gateOut('NOT', 1, 0)).toBe(0);
  });
  it('half adder adds two bits', () => {
    const net: Net = { ins: ['A', 'B'], nodes: [{ id: 'g0', a: 'A', b: 'B', x: 0, y: 0 }, { id: 'g1', a: 'A', b: 'B', x: 0, y: 0 }], outs: [{ name: 'S', node: 'g0' }, { name: 'C', node: 'g1' }] };
    for (const [a, b] of combosOf(2)) { const o = evalNet(net, ['XOR', 'AND'], [a, b]).outs; expect(o[0] + 2 * o[1]).toBe(a + b); }
  });
  it('door alarm: (door OR window) AND NOT key', () => {
    const net: Net = { ins: ['D', 'W', 'K'], nodes: [{ id: 'g0', a: 'D', b: 'W', x: 0, y: 0 }, { id: 'g1', a: 'K', x: 0, y: 0 }, { id: 'g2', a: 'g0', b: 'g1', x: 0, y: 0 }], outs: [{ name: 'ALARM', node: 'g2' }] };
    for (const [d, w, k] of combosOf(3)) expect(evalNet(net, ['OR', 'NOT', 'AND'], [d, w, k]).outs[0]).toBe(((d | w) && !k) ? 1 : 0);
  });
});
