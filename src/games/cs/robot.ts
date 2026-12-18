import { PyError, runPython } from '@/engine/pyinterp';

/** Robot Academy: pure, sandboxed simulation. Student code runs in the project's own Python-subset interpreter
 *  (no eval/Function, step-limited, no I/O except these robot commands). */
export type Dir = 0 | 1 | 2 | 3; // 0 east, 1 south, 2 west, 3 north  (screen coordinates: y grows downward)
export const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
export interface Act { k: 'start' | 'move' | 'left' | 'right' | 'pick' | 'crash'; x: number; y: number; d: Dir; coins: number }
export interface SimResult { acts: Act[]; reached: boolean; coinsLeft: number; coinsTotal: number; error?: string; lines: number; steps: number }
export interface Level { id: string; title: string; story: string; grid: string[]; hidden: string[][]; par: number; maxLines?: number; starter: string; hint: string; needCoins?: boolean; allow: string[] }
export const MAX_ACTIONS = 400;

export const countLines = (code: string) => code.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#')).length;

export function parseGrid(grid: string[]) {
  let sx = 0, sy = 0, d: Dir = 0; const walls = new Set<string>(), coins = new Set<string>(); let gx = -1, gy = -1;
  grid.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '#') walls.add(`${x},${y}`); else if (c === 'G') { gx = x; gy = y; } else if (c === 'o') coins.add(`${x},${y}`);
    else if ('S>v<^'.includes(c)) { sx = x; sy = y; d = c === 'v' ? 1 : c === '<' ? 2 : c === '^' ? 3 : 0; }
  }));
  return { walls, coins, gx, gy, sx, sy, d, w: grid[0].length, h: grid.length };
}

export function simulate(code: string, grid: string[]): SimResult {
  const M = parseGrid(grid); let x = M.sx, y = M.sy, d: Dir = M.d; const coins = new Set(M.coins); const total = coins.size; const acts: Act[] = [{ k: 'start', x, y, d, coins: coins.size }];
  const blocked = (nx: number, ny: number) => M.walls.has(`${nx},${ny}`) || nx < 0 || ny < 0 || nx >= M.w || ny >= M.h;
  const free = (dd: number) => !blocked(x + DX[(d + dd + 4) % 4], y + DY[(d + dd + 4) % 4]);
  const push = (k: Act['k']) => { if (acts.length > MAX_ACTIONS) throw new PyError('RobotError', 'too many commands (the battery ran out) — is there an infinite loop?'); acts.push({ k, x, y, d, coins: coins.size }); };
  const builtins = {
    move: () => { if (!free(0)) { push('crash'); throw new PyError('RobotError', `the robot drove into a wall at column ${x}, row ${y}`); } x += DX[d]; y += DY[d]; push('move'); return null; },
    turn_left: () => { d = ((d + 3) % 4) as Dir; push('left'); return null; },
    turn_right: () => { d = ((d + 1) % 4) as Dir; push('right'); return null; },
    front_clear: () => free(0), left_clear: () => free(3), right_clear: () => free(1),
    at_goal: () => x === M.gx && y === M.gy,
    coin_here: () => coins.has(`${x},${y}`),
    pick: () => { coins.delete(`${x},${y}`); push('pick'); return null; },
  };
  let error: string | undefined; let steps = 0;
  try {
    const r = runPython(code, { maxSteps: 30000, builtins: Object.fromEntries(Object.entries(builtins).map(([k, f]) => [k, () => f()])) });
    steps = r.steps; if (r.error) error = r.error;
  } catch (e) { error = (e as Error).message; }
  return { acts, reached: x === M.gx && y === M.gy, coinsLeft: coins.size, coinsTotal: total, error, lines: countLines(code), steps };
}
export const solved = (r: SimResult, lvl: Level) => !r.error && r.reached && (!lvl.needCoins || r.coinsLeft === 0);

const ALLOW_BASIC = ['move()', 'turn_left()', 'turn_right()'];
const ALLOW_SENSE = ['front_clear()', 'left_clear()', 'right_clear()', 'at_goal()'];
export const LEVELS: Level[] = [
  { id: 'l1', title: 'Hello, Robot', story: 'Programs are **instructions executed in order**. Drive the rover to the flag.', allow: ALLOW_BASIC, par: 4,
    grid: ['#######', '#S...G#', '#######'], hidden: [], hint: 'The flag is 4 squares ahead: call move() four times.', starter: '# one command per line\nmove()\n' },
  { id: 'l2', title: 'Say it with a loop', story: 'The corridor is long and the memory chip holds only **3 lines**. Repetition is what **loops** are for.', allow: [...ALLOW_BASIC, 'for i in range(n):'], par: 2, maxLines: 3,
    grid: ['################', '#S............G#', '################'], hidden: [], hint: 'for i in range(13):\n    move()', starter: '' },
  { id: 'l3', title: 'Around the corner', story: 'Turn the rover through the bends. Use a loop for each straight run.', allow: [...ALLOW_BASIC, 'for i in range(n):'], par: 6, maxLines: 8,
    grid: ['#########', '#S....###', '#####.###', '#####.###', '#####..G#', '#########'], hidden: [], hint: 'East 4, turn_right(), south 3, turn_left(), east 2.', starter: '' },
  { id: 'l4', title: 'Follow the hallway', story: 'This program will be **tested on hallways you have never seen**. Don’t count steps — **sense** the walls and decide. The robot must reach the flag on every map.', allow: [...ALLOW_BASIC, ...ALLOW_SENSE, 'while condition:', 'if / elif / else:'], par: 7, maxLines: 9,
    grid: ['###########', '#S....#####', '#####.#####', '#####....##', '########.##', '########G##', '###########'],
    hidden: [
      ['#########', '#S..#####', '###.#####', '###.....#', '#######.#', '#######G#', '#########'],
      ['############', '#S........##', '#########.##', '#####.....##', '#####.######', '#####G######', '############'],
    ], hint: 'while not at_goal():\n    if front_clear():\n        move()\n    elif right_clear():\n        turn_right()\n    else:\n        turn_left()', starter: 'while not at_goal():\n    pass\n' },
  { id: 'l5', title: 'Collect, then go', story: 'Pick up **every coin** on the way to the flag. Coins are in different places on the unseen maps.', allow: [...ALLOW_BASIC, ...ALLOW_SENSE, 'coin_here()', 'pick()'], par: 9, maxLines: 12, needCoins: true,
    grid: ['###########', '#S.o..#####', '#####.#####', '#####o..o##', '########.##', '########G##', '###########'],
    hidden: [
      ['#########', '#So.#####', '###.#####', '###..o.o#', '#######.#', '#######G#', '#########'],
      ['############', '#S..o.....##', '#########.##', '#####o.o..##', '#####.######', '#####G######', '############'],
    ], hint: 'Same hallway loop, but at every square: if coin_here(): pick()', starter: 'while not at_goal():\n    pass\n' },
];
