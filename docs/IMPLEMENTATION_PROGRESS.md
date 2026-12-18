# Implementation Progress

Last updated at the end of the "games rebuild". Legend — **T** unit-tested · **E** played end-to-end by a scripted headless-Chrome run that computes the
correct answer for every round *and* tries wrong attempts first · **S** screenshot-reviewed · **—** not done.

## Phase log

| Phase | Result |
|---|---|
| 0. Analyse textbooks & past papers, research educational-game design | done → `RESEARCH.md`, `GAME_DESIGN.md` |
| 1. Identity & design system ("Axiom Works") | done → `DESIGN_SYSTEM.md`; landing, world map, location, base, HUD |
| 2. Core infrastructure: registry, lazy loaders, `GameShell`, `RoundsMission`, store (`missions`) | done → `ARCHITECTURE.md` |
| 3. **Benchmark chapter**: Physics Unit 1 *Measurements & Uncertainty* — Precision Laboratory | done, 6 missions |
| 4. Scale: remaining Physics chapters (all but Vectors) | done, 22 missions |
| 5. Scale: all 9 Mathematics chapters | done, 9 missions (induction not gamified) |
| 6. Scale: Computer Science units 1, 2, 3 | done, 6 missions |
| 7. Responsive pass, audit, redeploy | see `QUALITY_AUDIT.md` |

## What is playable now — 25 locations · 40 missions

| Subject | Locations (missions) | Models tested | Played E2E |
|---|---|---|---|
| Physics (U1) | Precision Laboratory (6) | **T** `measure.test.ts` (18) | **E S** every mission |
| Physics (U3) | Proving Ground (3) | **T** `vehicle.test.ts` (13) | **E S** (brake, ramp; chase driven with a wrong parse earlier, ran) |
| Physics (U4–U14) | Mission Control (1) · Coaster Yard (2) · Floating Harbour (1) · Crane Yard (1) · Heat Lab (1) · Signal Station (2) · Ion Lab (2) · Electronics Bench (2) · Isotope Lab (1) · Relativity Bay (2) · Hadron Foundry (1) | **T** `physicsModels.test.ts` (31) | **E** all 16 missions; **S** most |
| Mathematics (U1–U9) | Argand Harbour · Matrix Studio · Drone Depot · Sequence Yard · Arch Workshop · The Vault · Pascal Tunnels · Radian Fairground · Wave Works (1 each) | **T** `mathModels.test.ts` (23) | **E** all 9; **S** several |
| Computer Science | Robot Academy (2 missions / 5 levels) · Logic Foundry (2) · Algorithm Factory (2) | **T** `cs.test.ts` (20) | **E** see audit |

Whole suite: **308 tests passing** (203 pre-existing engine/content tests + 105 new game-model tests). `tsc --noEmit` clean.

## Honest list of what is *not* done

- **Physics Unit 2 (Vectors)** has no game location (it is simulation + practice; Mathematics *Drone Depot* trains the same vector addition).
- **Mathematical induction** (Maths 7.1) is not gamified — only the binomial half of the chapter is.
- **CS units 4–8** (Data & analysis, Applications, Impacts, Digital literacy, Entrepreneurship) are discussion/knowledge topics with simulations and practice, **no games**.
- Each location has 1–3 missions; they cover the **core mechanics** of a chapter, not every sub-topic (e.g. Fluids: Archimedes yes, Bernoulli/viscosity no;
  Heat: calorimetry yes, gas laws/entropy no; Waves: intensity and Doppler yes, superposition/standing waves/polarisation no). The sub-topic list per chapter is in
  `CURRICULUM_COVERAGE.md`; the notes, simulations and practice sets cover the rest.
- Mobile/tablet: layouts are responsive and were screenshot-reviewed (see audit), but **touch dragging on the vernier / micrometer was tested only with
  emulated pointer events**, not on a physical phone.
- Not reviewed by a teacher. Sound is synthesised, not tested across browsers. No screen-reader pass beyond semantic labels.
- Legacy practice screens (`/play`, `/chapter`, `/modes`) still use the older visual style and some emoji in chapter icons; they are optional revision tools.

## Verification commands

```
npx tsc --noEmit
npx vitest run                 # 308 tests
npm run coverage               # regenerates CURRICULUM_COVERAGE.md from content + game registry
npx next dev -p 3200           # then run the scripted play-throughs (kept in the session scratch dir, summarised in QUALITY_AUDIT.md)
```
