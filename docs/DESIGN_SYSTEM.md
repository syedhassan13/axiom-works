# Axiom Works arcade redesign

The landing page pairs Axi, a headphone-wearing star on a pencil, with three illustrated subject covers. The covers repeat in the world picker, location header and mission briefing. Students can enter a display name or open a subject directly. Progress stays in the current browser.

## Visual language

- Archivo Variable for titles and Space Grotesk Variable for interface copy. Both ship locally through Fontsource.
- Cream paper and ink outlines in light mode. Existing dark-mode preferences remain in effect. The game bench stays dark in either mode.
- Lavender for Physics, tangerine for Mathematics and mint for Computer Science. Use dark type on these backgrounds. Lime marks the main action.
- Keep the subject name and chapter count readable independently of the artwork. Use the bottom navigation below 1024 CSS pixels.
- Preserve instrument scales and feedback colors. Keep decorative motion optional.

## Files and verification

Edit the overrides in `src/app/arcade.css` after the base utilities in `globals.css`. Axi lives in `public/axi.svg`, the mark in `public/icon.svg` and subject illustrations in `src/components/Covers.tsx`.

Run `npm run build`, serve `out` on port 3471 and run `node e2e/redesign.mjs`. Set BASE and CHROME for a different origin or browser executable. Set SHOTS=1 to capture screenshots.

## Archived workshop design

The following original notes document the underlying instrument system. The arcade rules above supersede the old shell, palette and art guidance.

## 1. Principles

1. **The concept is the object.** Screens show the instrument, the machine or the plot — not a card that *talks about* it.
2. **Two modes, one palette.**
   - *Non-gameplay* (landing, world map, location, base, profile, practice): premium SaaS shell — flat panels, hairline borders, 8 px radius,
     generous spacing, one accent colour per subject.
   - *Gameplay* (`/game`): full-screen HUD — dark bench, instrument art, a slim top bar and a mentor line at the bottom. No site navigation.
3. **Flat, with materials only where realism needs them.** No glow, no neon, no decorative gradients. Linear gradients are used *only* on
   steel, brass and glass in instruments so a caliper looks like a caliper.
4. **No emoji as graphics.** All icons are stroke SVG (`src/components/Icons.tsx`); all pictures are bespoke SVG (`WorldArt`, `Mentor`,
   instruments, scenes).
5. **Gestalt.** Proximity groups controls with the thing they control (sliders sit in a "Controls" tray beside the scene, objective chips
   cluster in the HUD); similarity — every instrument value is `mono`, every call-to-action is the same filled button; closure — trays
   and benches have a single hairline frame; figure/ground — the scene is lighter than the bench around it.
6. **Colour carries meaning, never decoration.** See tokens.

## 2. Colour tokens (semantic)

Theme variables are space-separated RGB triples so Tailwind can add alpha (`rgb(var(--phy) / .4)`).

| Token | Dark value | Meaning |
|---|---|---|
| `--bg` / `--panel` / `--panel2` | `20 25 30` / `29 36 43` / `40 49 58` | page, surface, raised surface |
| `--line` | `64 78 90` | hairlines |
| `--ink` / `--mute` | light slate / mid slate | text / secondary text |
| `--phy` | `76 201 224` (cyan) | Physics world accent |
| `--mat` | `240 180 76` (amber) | Mathematics world accent |
| `--cs` | `110 214 140` (green) | Computer Science world accent |
| `--brand` | = `--phy` | primary action |
| `--gold` | `201 162 74` | XP / stars / brass |

Inside `.game-root` (gameplay) the bench palette adds: `--bench`, `--bench2`, `--bench3`, `--rule`, `--paper`, `--brass`, `--steel`, and the
four **signal colours**, whose meaning is fixed everywhere:

| Signal | Meaning |
|---|---|
| `--sig-ok` green | correct / safe / balanced / passed |
| `--sig-bad` red-orange | wrong / unsafe / burnt-out / failed |
| `--sig-amber` | *your* value (the thing you are tuning) |
| `--sig-cyan` | the *target* value (what you must match) |

In every scene: **amber = what you control, cyan dashed = the target, green = success.** A learner can read any game without text.

## 3. Typography

System UI stack for text; `ui-monospace / Consolas` for **every number the learner reads from or enters into an instrument**
(class `mono`). Tracking-wide 11 px caps for section labels (`tray-title`). Formulas are real typeset maths via KaTeX (`RichText`/`Md`).

## 4. Components (`.game-root`)

| Class / component | Use |
|---|---|
| `.hud-bar` | the single top bar of a mission: Leave · location · title · objective chips · Notebook · Calculator · Sound |
| `.tray`, `.tray-title` | a framed region (scene, controls) |
| `.gbtn` (+ `primary`, `ok`, `warn`, `sel`) | buttons; 40 px min height, 44 px on touch |
| `.gfield` | numeric/text input styled as a stamped field |
| `.paper`, `.blueprint`, `.bench-wood` | surfaces: report sheet, drawing, workbench |
| `.obj-chip` | an objective in the HUD; `data-done` flips it to ticked |
| `Sheet` / `NumField` / `Md` (`games/core/gui.tsx`) | report-style panel, labelled numeric input, markdown+KaTeX text |
| `GameShell` | HUD, mentor line, notebook, calculator, briefing and results modals — **every** mission uses it |
| `RoundsMission` | a reusable *predict → run → see the consequence* loop with rounds, sliders/option buttons and a formula card |

## 5. Motion & sound

- Motion explains: a jaw slides, a ball rolls, a wave draws, a clock ticks. It is never decorative.
- `prefers-reduced-motion` disables shake and reduces transitions.
- Sound is procedural Web-Audio (`src/lib/sound.ts`): click, ratchet tick (micrometer), success, failure. A **mute** button is in every HUD and the
  setting is persisted.

## 6. Layout & responsiveness

- Gameplay: scene column (flexible) + 360 px controls column at ≥ 1280 px; stacked below that. Instruments can be scrolled or zoomed inside their tray.
- Hit targets ≥ 40 px; draggable instruments also have **keyboard** controls (arrow keys) and ± buttons.
- Skeletons: lazy game bundles show a structure-shaped `animate-pulse` placeholder — there is **no** global full-page loader.

## 7. Accessibility

Every SVG scene has `role="img"` and an `aria-label`; objective chips carry state in text; colours are never the only signal (labels + shapes
accompany green/red); contrast on the dark bench ≥ 4.5:1 for body text.
