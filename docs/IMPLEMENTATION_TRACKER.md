# Implementation tracker (honest status)

Verification legend: **T** = covered by automated tests · **B** = exercised in a headless Chrome run (all routes load, sessions play, all 40 sims render and respond, 0 runtime errors) · **—** = implemented, not separately tested.

## Done
| Item | Verification |
|---|---|
| Engine: grading for all 16 question types, Python sandbox, scoring, mastery | T (engine.test.ts) |
| 31 chapters (14 physics, 9 maths, 8 CS) with concepts, formulas, questions, generators, bosses | T (content.test.ts: 203 tests incl. 60 seeds per generator) |
| 40 simulations with missions | B (render + mission check on all) |
| Modes: Adventure/Learn/Practice/Challenge/Exam/Daily/Revision/Weakness/Simulation | B (all routes load; level session played end-to-end) |
| XP, levels, coins, streaks, achievements, shop, dashboard, mistake notebook, export/import | B (partial: XP/streak/mastery observed updating); — for shop/import |
| Light/dark, mute, reduced motion, large text, keyboard-operable controls | — |
| Static build (`next build`) and typecheck | T |

## Known gaps / limitations (please read)
- **Not human-reviewed.** Content was authored and machine-validated (answers are checked by the engine, explanations are present) but has not been proof-read by a teacher; typos or ambiguous wording are possible. Textbooks had no text layer, so they were OCR’d; chapter structure follows the book tables of contents, but coverage of every sub-paragraph is not guaranteed.
- **Past papers** inform the per-chapter focus notes and style; the app does not reproduce full papers.
- **Chrome-extension testing was unavailable**; browser checks were done with scripted headless Chrome (Playwright), not by hand. No visual QA on phones/tablets beyond responsive CSS; no screen-reader audit.
- Sound is synthesised via WebAudio (no recorded assets); not tested across browsers.
- Some CS sims (blockchain hash, cipher) are teaching toys, not real cryptography. The Python interpreter supports a *subset* (no classes, dictionaries beyond basics may be limited, no imports beyond math/turtle/random).
- Progress is local to one browser; no cross-device sync or accounts by design.
- No dedicated unit tests for UI components or sims’ internal maths; sims are checked only by rendering and mission-check smoke tests.
- Physics sims use simplified models (e.g. stress–strain curve is schematic).
