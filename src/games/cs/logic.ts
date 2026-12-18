/** Pure logic-gate model (unit-tested). */
export type GateName = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR' | 'NOT';
export const GATES: GateName[] = ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'NOT'];
export const gateOut = (g: GateName, a: number, b: number) => (g === 'AND' ? a & b : g === 'OR' ? a | b : g === 'XOR' ? a ^ b : g === 'NAND' ? 1 - (a & b) : g === 'NOR' ? 1 - (a | b) : 1 - a);
export interface Net { ins: string[]; nodes: { id: string; a: string; b?: string; x: number; y: number }[]; outs: { name: string; node: string }[] }
/** Evaluate every output of the network for one input combination. */
export function evalNet(net: Net, gates: GateName[], combo: number[]) {
  const v: Record<string, number> = {}; net.ins.forEach((n, i) => (v[n] = combo[i]));
  net.nodes.forEach((nd, i) => { v[nd.id] = gateOut(gates[i], v[nd.a], nd.b ? v[nd.b] : 0); });
  return { v, outs: net.outs.map((o) => v[o.node]) };
}
export const combosOf = (n: number) => Array.from({ length: 1 << n }, (_, i) => Array.from({ length: n }, (_, j) => (i >> (n - 1 - j)) & 1));
