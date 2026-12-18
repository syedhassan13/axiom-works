# Architecture

Next.js (App Router, **static export**) is the *application framework* only — routing, bundling, deployment. It is **not** the game engine.
Every game chooses the rendering technology that fits it. Rendering, content, logic and progression are separate layers.

```
src/
  engine/       pure TS, no React. types, seeded RNG, answer grading (check.ts), scoring, mastery,
                pyinterp.ts — sandboxed Python-subset interpreter (also runs the Robot Academy programs)
  content/      pure data for the legacy chapter notes + practice engine (physics/ math/ cs/)
  sims/         the 40 stand-alone simulations (kept; linked from chapter pages)
  games/        ── THE GAME PLATFORM ──
    registry.ts   metadata only (GameDef/MissionDef): place, mentor, refs, objectives. No component imports.
    components.ts lazy loaders: game id → () => import('./…') — a mission's code is fetched only when it opens
    core/         GameShell (HUD, briefing, notebook, calculator, results), Rounds (generic game loop),
                  gui (Sheet, NumField, Md, starsFor), sim (clock, Graph), Mentor, types
    precision/    measure.ts (pure model) + Vernier / Micrometer / Instruments / MeasureStation / PrecisionLab (SVG + pointer events)
    vehicle/      physics.ts (pure) + VehicleLab (SVG scenes, live graphs)
    physics/      models.ts (pure: energy, fluids, waves, electrostatics, circuits, magnetism, orbits, solids, heat, relativity, quarks)
                  PhysicsGamesA/B.tsx (scenes + configs), art.tsx (shared SVG helpers)
    maths/        models.ts (pure) + MathGames.tsx
    cs/           logic.ts, algo.ts, robot.ts (pure, tested) + CsGames / RobotAcademy / AlgoFactory / CsMissions (UI)
  store/        zustand, persisted in localStorage (xp, mastery, streak, missions{stars,best,plays,done})
  components/   Shell (site chrome; hidden during gameplay), Icons, WorldArt (SVG skylines), ui, QuestionView, Charts, RichText
  app/          routes: / (landing) · /worlds · /location?g= · /game?g=&m= · /home · /play · /chapter · /sim · /progress · /profile …
tests/          *.test.ts — engine, content, measure, vehicle, physicsModels, mathModels, cs
```

## Layer rules

| Layer | May import | Must not import |
|---|---|---|
| `*/models.ts`, `measure.ts`, `physics.ts`, `logic.ts`, `algo.ts`, `robot.ts` (**logic**) | other pure modules, `engine/*` | React, DOM, the store |
| Scene components (**rendering**) | logic modules, `core/*`, `art.tsx` | the store directly (progress goes through `useGame()`) |
| `core/GameShell` (**progression bridge**) | store, `registry` | specific games |
| `registry.ts` (**content metadata**) | types only | any component |

This is why every formula can be unit-tested in Node and why a game can be rewritten (say, SVG → canvas) without touching grading or progress.

## Rendering technology per game

| Game | Technology | Why |
|---|---|---|
| Vernier / micrometer | hand-built **SVG** with pointer events, steel gradients, a zoom lens | crisp at any zoom; the scale lines must be exact geometry |
| Vehicle labs, physics & maths scenes | **SVG** driven by an rAF clock (`useClock`) | simple models; accessible (`role="img"`, labels); no engine needed |
| Orbits | **Velocity-Verlet** integration in `models.ts`, drawn as SVG | trajectories must be physically right |
| Robot Academy | SVG grid + student **Python** in `pyinterp.ts` | the interpreter *is* the game rules |
| Sorting / search | DOM + CSS transitions | the interaction is clicking items |
| (not used) canvas / WebGL / matter.js | — | no current game needs them; `Scene` is just a React component, so one can be added per game |

## The mission lifecycle

1. `/game/?g=<game>&m=<mission>` reads the registry, lazy-loads `SCENE_LOADERS[g]()` → `{ [missionId]: Component }`.
2. The page wraps the component in **`GameShell`**, which owns: seed (changes on Replay), attempt counter, objective ticks, mentor line, notebook, calculator,
   briefing modal and results modal. The scene talks to it through `useGame()`: `tick(objective)`, `say(text, tone)`, `log(line)`, `finish({stars, discoveries})`.
3. `finish` calls `store.completeMission(key, stars, xp, score)`; the first completion pays full XP, a replay pays only the star improvement + 2 XP.

### `RoundsMission<R>` — the reusable loop

A game supplies a **config**: `rounds(rng)` (seeded situations), `params(R)` (sliders / option buttons / hidden params), `evaluate(R, p)` → `{ ok, T, msg }`,
`Scene(props)` (pure function of `R, p, t, phase`), an optional `readout`, `formulas`, `discoveries`. The loop handles rounds, the animation clock, the trial log,
failure counting and stars. Most missions are configs of this shape; the others (instrument stations, vehicle scenes, robot editor, sorting belt, search)
are bespoke components using the same `GameShell`.

## Safe execution of student code

`pyinterp.ts` tokenises, parses and *interprets* a Python subset; it never uses `eval`, `Function`, `import()` or the DOM. Limits: step budget
(`maxSteps`), recursion guard, no file/network access, only the modules `math` and `turtle`. Games inject **host functions** through `RunOptions.builtins`
(Robot Academy: `move`, `turn_left`, `front_clear`, `pick`, …); those functions mutate only a simulated grid and are capped at 400 actions.
`tests/cs.test.ts` verifies infinite loops are stopped, `import os` / `eval` / `open` fail, and wall crashes are reported as messages.

## Performance

- Each game family is its own dynamic-import chunk; the landing, map and location pages contain no game code.
- No global full-page loading state: the game page shows a skeleton shaped like the HUD (`animate-pulse`) while its chunk loads.
- Static export + trailing slashes → any static host / CDN; first game load is HTML + shared chunk + one game chunk.
- Scenes are cheap SVGs (< 600 nodes); the heaviest compute is the orbit integrator (≤ 2 000 Verlet steps) and runs only on a parameter change.

## Persistence & progression

`zustand` + `localStorage` key `axiom-quest-v1` (kept so existing progress survives). `missions: Record<"game:mission", {stars, best, plays, done}>`.
No server, no accounts. Seeds make every replay different but deterministic per attempt.

## Routing

Output is a static export; dynamic data is passed by query string and read with `useSearchParams` inside `Suspense`.
