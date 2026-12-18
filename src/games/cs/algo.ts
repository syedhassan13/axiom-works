/** Pure helpers for the Algorithm Factory games (unit-tested). */
export const inversions = (a: number[]) => { let n = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) n++; return n; };
export const isSorted = (a: number[]) => a.every((v, i) => i === 0 || a[i - 1] <= v);
export const swapAt = (a: number[], i: number) => { const r = [...a]; [r[i], r[i + 1]] = [r[i + 1], r[i]]; return r; };
/** Bubble sort using only adjacent swaps: returns the number of swaps it performs (= number of inversions). */
export function bubbleSwaps(a: number[]) { const r = [...a]; let s = 0; for (let n = r.length; n > 1; n--) for (let i = 0; i < n - 1; i++) if (r[i] > r[i + 1]) { [r[i], r[i + 1]] = [r[i + 1], r[i]]; s++; } return s; }
/** Max probes binary search ever needs on n sorted items. */
export const maxProbes = (n: number) => Math.floor(Math.log2(n)) + 1;
/** Binary search: the indices probed (always the middle of the remaining range). */
export function binaryProbes(sorted: number[], target: number) {
  let lo = 0, hi = sorted.length - 1; const probes: number[] = [];
  while (lo <= hi) { const mid = (lo + hi) >> 1; probes.push(mid); if (sorted[mid] === target) break; if (sorted[mid] < target) lo = mid + 1; else hi = mid - 1; }
  return probes;
}
/** Remaining candidate range after a set of probes (inclusive); lo > hi means nothing is left. */
export function candidates(sorted: number[], probed: number[], target: number) {
  let lo = 0, hi = sorted.length - 1;
  probed.forEach((i) => { if (sorted[i] < target) lo = Math.max(lo, i + 1); else if (sorted[i] > target) hi = Math.min(hi, i - 1); });
  return [lo, hi] as const;
}
