# Axiom Works — Product Specification

## 1. Vision

**Axiom Works** is a browser-based educational game platform for the FBISE HSSC-I (Class 11) syllabus in **Physics, Mathematics and
Computer Science**. A student does not answer questions *about* a concept and then get points. They are dropped into an environment where the concept
**is the mechanic**:

- to read a vernier caliper they have to *operate* one — drag the jaw, find the coincident line, notice a zero error;
- to learn that a cable stretches, they choose its material and diameter and watch it stretch (or snap);
- to learn loops, they write a program that must drive a robot through a hallway it has never seen.

Quizzes still exist, but only as optional **revision practice** after the missions. They are not the way the platform teaches.

## 2. Audience & context

| | |
|---|---|
| Learner | FBISE HSSC-I student, 16–17, mostly on a phone or a school laptop, often on weak connectivity |
| Goal | understand the syllabus well enough to do the exams, and *enjoy* doing it |
| Constraints | no accounts, no server, no payment; works offline after first load; Urdu/English exam vocabulary is English |
| Teacher | can read the curriculum map (`GAME_DESIGN.md`, `CURRICULUM_COVERAGE.md`) to see which textbook section each mission trains |

## 3. Product principles

1. **Environment before question.** A mission never opens with a quiz item. The student always has something to *do* first; formal
   quantities (least count, uncertainty, hexadecimal…) are introduced when the world demands them.
2. **The model is the teacher.** Each game runs on a correct, tested scientific/mathematical model. The feedback the learner gets is the consequence of
   physics or logic (the ball falls off the loop, the barge sinks, the program crashes into a wall) — plus a mentor line that names the idea.
3. **Predict → try → see → name.** Free trial runs. Wrong attempts cost nothing but stars; the explanation always says *why* and *what to change*.
4. **Accuracy is non-negotiable.** Every formula behind a game lives in a pure module with unit tests (`tests/*.test.ts`).
5. **Honest coverage.** A chapter is "playable" only if its game exists and is tested. Everything else is listed as such in `CURRICULUM_COVERAGE.md`.
6. **Original design.** The platform has its own identity (see `DESIGN_SYSTEM.md`): no borrowed characters, brand colours or assets.

## 4. Experience structure

```
Landing  →  Worlds (3 regions: Physics / Mathematics / Computer Science)
                └─ Location (a place with 1–3 missions; mission trail; mentor; textbook references)
                        └─ Mission (full-screen game: briefing → play in rounds → results & discoveries)
Base (home)  : resume, XP/level, locations, optional practice
Practice     : daily set, weak-spot set, all modes (the legacy quiz engine; optional)
Progress/Me  : stars per mission, XP, streak, achievements, cosmetics
```

### Mission flow (all missions, via `GameShell`)

1. **Briefing** (modal): story hook + objectives + "Start mission".
2. **Play**: HUD with objective chips, scene, controls, mentor line, Notebook (auto-logged observations), Calculator, Sound.
3. **Rounds**: each round is a new situation (different numbers/maps); the learner may run trials freely; success ticks an objective.
4. **Results**: stars (1–3, by number of failed attempts), XP, and **"What you discovered"** — the formulas/ideas the learner just used, typeset.
5. **Next**: next mission in the location, replay, or back to the map. Replays pay only the star improvement.

## 4b. Progression model

- **Stars** per mission (1–3): 3★ ≈ nearly first-try, decreasing with failed submissions. Stars are *not* a quiz score.
- **XP / levels / ranks** are cosmetic recognition; **nothing is locked behind them** (a student can enter any mission).
- **Streaks and daily set** support habit, but are secondary to missions.

## 5. Scope (what exists, what does not)

Current build: see `IMPLEMENTATION_PROGRESS.md` for live numbers and `CURRICULUM_COVERAGE.md` for per-chapter status.

Out of scope (deliberately): user accounts/cloud sync, multiplayer, teacher dashboards, 3-D graphics, AI tutor. The architecture does not preclude
them (progress is a plain JSON store), but they would dilute quality now.

## 6. Success criteria

| Criterion | How it is checked |
|---|---|
| Games are correct | unit tests on every model (`tests/measure`, `vehicle`, `physicsModels`, `mathModels`, `cs`) |
| Games are playable end-to-end | Playwright scripts drive each mission to completion with computed solutions and with deliberately wrong attempts |
| Looks like a product | screenshot review at desktop / tablet / mobile widths (`QUALITY_AUDIT.md`) |
| Fast | each game is a lazy chunk; no global loading screens; static export (`out/`) deployed on Vercel |
| Honest | coverage matrix distinguishes *playable game* / *simulation only* / *notes + practice only* |
