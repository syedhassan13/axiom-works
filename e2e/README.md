# End-to-end play-throughs

These scripts *play the games* in headless Chrome (Playwright). Each one opens a mission, makes a deliberately wrong first attempt (to check the failure
feedback), then computes the correct answer from the same scientific/mathematical formulas as the tests and plays every round to the results screen.

```
npm ci
npx next dev -p 3200                     # in the repository root (use NODE_OPTIONS=--max-old-space-size=3072 on small machines)
cd e2e
CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" BASE=http://localhost:3200 node pa.mjs
```

| Script | Covers |
|---|---|
| `v2.mjs` `m2.mjs` `g3.mjs` `p5.mjs` `a6.mjs` `d7.mjs` | Precision Laboratory: vernier, micrometer, quality gate, pendulum, panel, density |
| `h8.mjs` `h9.mjs` | Proving Ground (brake, chase, ramp) |
| `n1.mjs` `n2.mjs` | landing → worlds → location navigation |
| `pa.mjs` | Coaster Yard, Floating Harbour, Signal Station, Ion Lab |
| `pm.mjs [game:mission,…]` | Mission Control, Crane Yard, Heat Lab, Relativity Bay, Hadron Foundry, Electronics Bench, Isotope Lab + all 9 Mathematics games |
| `pc.mjs [robot|logic|algo]` | Robot Academy (incl. the unseen-map checks), Logic Foundry, Algorithm Factory |

Screenshots are written to `e2e/shots/`. **Do not edit source files while a script is running** — the dev server hot-reloads and the briefing dialog reappears.
