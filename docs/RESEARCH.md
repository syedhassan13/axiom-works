# Research notes and design decisions

Design is informed by general knowledge of these products and the FBISE material; no external code or assets were copied. (An earlier web-search pass was limited; the notes below are principles I applied, not citations.)

| Source | Idea adopted |
|---|---|
| Duolingo | Short lessons, streak with freezes, XP/levels, forgiving wrong-answer flow, daily goal |
| Brilliant | Learn-by-doing; interactive sims before formulas; multi-step problems |
| Khan Academy | Per-skill mastery, hints, worked explanations, practice at several difficulty levels |
| Prodigy / CodeCombat | Story/boss framing, themed worlds per subject, code as the “spell” |
| Kahoot / Quizizz | Timed challenge mode — but speed never raises the correctness score |
| PhET | Explorable sims with sliders, readouts and a goal to test understanding |
| FBISE past papers | Question styles (numericals, short derivations, identify/define), per-chapter “past-paper focus” notes |

Pedagogy rules enforced in code: no XP for speed; wrong answers earn effort XP and trigger explanation + retry; hints cost a fraction of XP, never block; mistakes go to a notebook and re-appear in Revision/Weakness modes.
