# Axiom Works

[Play the live app](https://app-neon-six-83.vercel.app/) ? [Curriculum coverage](docs/CURRICULUM_COVERAGE.md) ? [Architecture](docs/ARCHITECTURE.md)

I built Axiom Works while teaching an FBISE HSSC-I student. The goal is to help students move beyond rote memorization by applying what they learn. Students can measure a bearing with a virtual caliper, match a sine wave, or write a Python loop to move a robot.

The app includes 40 playable missions across 25 locations and practice material for all 31 chapters. Students can open any chapter without unlocking earlier levels.

![Axiom Works subject picker](docs/arcade-previews/landing1360.png)

Next.js 15 (App Router, static export) · React 19 · TypeScript · Tailwind · zustand · mathjs · KaTeX · framer-motion · vitest.

## Run it

```bash
npm ci
npm run dev          # http://localhost:3100
npm test             # 308 automated tests (engine + content validation of all 31 chapters)
npm run typecheck
npm run build        # static export to ./out
npm start            # serve ./out on :3100
npm run coverage     # regenerate docs/CURRICULUM_COVERAGE.md
```

Progress is stored in the browser (`localStorage`, key `axiom-quest-v1`); Profile → Export/Import gives a JSON backup. There is no server, account or paid AI service.

## What is in it

| Area | Status |
|---|---|
| Curriculum | 31 units (Physics 14, Maths 9, CS 8), each with concept lessons, formula sheet, topics, boss, past-paper notes |
| Questions | 695 hand-written + 162 parameterised generators; MCQ, multi-select, T/F, fill-blank, numeric, algebraic expression (symbolic-equivalence), root sets, matrices, ordering, matching, sorting, formula builder, multi-step, Python predict-the-output, Python code with tests |
| Difficulty | 4 levels (Beginner → Expert); adaptive selection and automatic easier warm-ups after repeated misses |
| Simulations | 40 interactive sims / mini-games, each with a goal “Mission” that awards XP |
| Modes | Adventure (chapter map + levels + boss), Learn, Practice, Challenge (timed, no speed bonus on correctness), Exam, Daily, Revision, Weakness Training, Simulation |
| Progression | XP, levels, stars, coins, streak (with freezes), 25 achievements, cosmetics shop, per-concept mastery, dashboard + analytics |
| Feedback | Deterministic: per-question explanation, hints (cost a little XP), misconception notes, retry-then-reveal, mistake notebook |
| Code | Own sandboxed Python-subset interpreter (no `eval`), step-limited, with `turtle`, `math`, `random` |
| UX | Light/dark theme, mute control, reduced-motion and large-text settings, keyboard-accessible controls, responsive layout |

See `docs/ARCHITECTURE.md`, `docs/CURRICULUM_COVERAGE.md`, `docs/IMPLEMENTATION_TRACKER.md`, `docs/RESEARCH.md`, `docs/DEPLOYMENT.md`.

## Adding content

Create `src/content/<subject>/<id>.ts` using `defineChapter` (see any existing chapter), register it in `src/content/index.ts`, then run `npm test`. The content test-suite checks every static question and 60 seeds of every generator: answer accepted, wrong answer rejected, explanations present, Python answers match the interpreter, concepts covered, all four difficulty levels present.

Authoring note: LaTeX goes inside `$…$` in TypeScript strings, so backslashes must be doubled (`'\\frac{a}{b}'`).


## Repository history

The first commits organize an existing working application by feature. They were created during the GitHub import and do not reconstruct the original development timeline. Use the latest main branch for the complete app.
