# Quality Audit

Method: every mission was **played** by scripted headless Chrome (`e2e/`): wrong attempt first, then the computed correct answer for each round, up to the results
screen. Screenshots were taken at desktop (1366×820), tablet (820×1180) and mobile (390×844) and reviewed by eye. Console errors are collected on every run.

## Results

| Check | Result |
|---|---|
| `tsc --noEmit` | clean |
| `vitest run` | 308 / 308 pass (models: measure 18, vehicle 13, physics 31, maths 23, CS 20; plus 203 engine/content) |
| All 40 missions reach "Mission complete" with computed answers | pass (after fixes below) |
| Wrong-answer feedback explains *why* and *what to change* | pass (read for each mission) |
| Runtime console errors during play-throughs | 0 (after fixes below) |
| Horizontal overflow at 390 / 820 / 1366 px (worlds, location, 4 game screens) | 0 px after fix |

## Defects found and fixed during this audit

| # | Sev | Defect | Fix |
|---|---|---|---|
| 1 | High | Switching rounds crashed games whose next round has a different parameter set (`undefined.toFixed`) — mass spectrometer round 3 | `RoundsMission` merges defaults for new params before the reset effect runs |
| 2 | High | Logic Foundry crashed on Run (negative clock index) | clamped and guarded the combo index |
| 3 | High | Cable round 3 unsolvable (needed 243 mm, slider max 120) | re-parameterised the round; slider max 150 mm |
| 4 | Med | Slide mission's oily-floor animation lasted ~12 s | animation time-scaled to ≤ 5.5 s |
| 5 | Med | Robot hallway maps had a dead end that broke the "follow the hallway" algorithm | maps redesigned and verified by test (visible + unseen) |
| 6 | Med | `<div>` inside `<p>` hydration warning in Sorting/Search panels | changed to `div` |
| 7 | Med | Tablet header overflowed 87 px | coin chip / level bar hidden below `xl`/`lg` |
| 8 | Low | Star field drawn as a diagonal line of dots | seeded pseudo-random star field |
| 9 | Low | Drone legend covered the landing pad; deflection labels overlapped plates; loop track tiny at low heights | moved legend; re-laid out; auto-scale |
| 10 | Low | Game loading screen was a lone bar | skeleton shaped like the HUD (`animate-pulse`) |

## Open issues (prioritised)

| Pri | Issue |
|---|---|
| P1 | **Not verified on a physical phone**: pointer-drag of vernier jaw / micrometer thimble tested only by emulated mouse/pointer events. |
| P1 | Coverage gaps are real (see `IMPLEMENTATION_PROGRESS.md`): Vectors (physics), induction, CS units 4–8 have no game; most chapters have 1–2 missions, not every subtopic. |
| P2 | On wide screens the scene occupies only the top ~55 % of the viewport in `RoundsMission` games (trial log fills part of the rest). A taller composition per scene would look richer. |
| P2 | On mobile Robot Academy the editor sits below the board and unseen maps; reorder so the code editor comes first. |
| P2 | Gate shapes are all the same "D" outline (label differs); proper OR/XOR/NOT symbols would read faster. |
| P2 | Several scenes (ramp, pendulum) have simpler art than the instruments; art polish is uneven. |
| P3 | Legacy practice pages still use the old visual style and emoji chapter icons. |
| P3 | No screen-reader walkthrough; sound untested across browsers; content not teacher-reviewed. |
| P3 | The Next.js dev "N" badge overlaps the mentor avatar in dev screenshots only (not in production). |
