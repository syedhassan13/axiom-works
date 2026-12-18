# Axiom Works — Game Design & Curriculum-to-Game Map

Every game below is a *place* with a *mentor* and 1–3 *missions*. A mission is 2–4 rounds or levels. This file records, for each one:
the textbook source, the **mechanic** (what the learner physically does), the **concept discovered**, and the **model** that guarantees correctness.

Research notes that shaped the designs are in `RESEARCH.md`. In short: simulation-first learning (PhET-style *interaction before explanation*),
construction/“engineering” framings instead of drill, **productive failure** (a wrong attempt shows its consequence), seeded variation so
replays are never identical, and — for programming — *unseen test inputs* so a program must generalise.

## Common game loop (`RoundsMission`)

```
briefing → round n: info (givens) + controls (sliders / option buttons) + live readout
         → Run (animated consequence) → mentor explains what happened
         → success? tick objective, "Next round" : adjust and run again (free)
         → results: stars, XP, "What you discovered" (typeset formulas)
```

Missions that need richer interaction have bespoke scenes (instrument drag, Robot code editor, sorting belt, search shelves).

---

## PHYSICS — 14 chapters, 14 locations with missions

### Unit 1 · Physical Quantities & Measurements → **Precision Laboratory** (6 missions — the quality benchmark)
Source: Unit 1 §1.4 *Precision and accuracy*, §1.5 *Uncertainties* (absolute / fractional / percentage; propagation rules; mean deviation; ΔT = LC/n).

| Mission | Mechanic | Concept |
|---|---|---|
| First Light: the Vernier caliper | Pick up a ball bearing, drag the jaw (mouse/touch/keys), zoom a lens along the scale, read main + vernier, find the least count, detect and subtract zero error, report d ± Δd | least count, vernier coincidence, zero error |
| Hair's-breadth: the screw gauge | Turn the thimble (ratchet clicks), read sleeve + thimble, 3 spots on a wire, mean ± mean deviation, choose the right die | micrometer, repeated measurement |
| The Quality Gate | Five shafts vs 12.00 ± 0.05 mm: choose ruler / vernier / micrometer, certify / reject / “can't tell”, install a passing part | tolerance vs least count; right instrument |
| Pendulum Timekeeper | Time swings with a human reaction delay; learn why timing *n* swings gives ΔT = LC/n; g ± Δg | uncertainty in time, propagation (T²) |
| Heat-Sink Plate Check | Measure length and width; the *uncertainty corner* of the area rectangle is drawn; area ± ΔA, fit verdict | percentage uncertainties add under multiplication |
| Mystery Metals | Mass + diameter + length → density ± uncertainty → identify (Al, Ti, steel, brass, Cu, Pb); close pairs need better instruments | propagation, precision decides conclusions |

Model: `games/precision/measure.ts` — 18 tests.

### Unit 3 · Translatory Motion → **Proving Ground** (3 missions)
| Mission | Mechanic | Concept |
|---|---|---|
| Brake Check | choose brake point and force; dry / wet / reaction time; live v–t and x–t graphs | v² = u² + 2as, a = μg, reaction distance |
| Catch the Convoy | tune car acceleration to meet a truck at the gate | uniform vs accelerated motion, meeting condition |
| Stunt Ramp | speed + angle to land on level, raised, lowered platforms | projectile components, range, time of flight |
Model: `games/vehicle/physics.ts` — 13 tests.

### Other physics locations (all built on `RoundsMission`, models in `games/physics/models.ts` — 31 tests)
| Unit | Location · mission | Mechanic | Concept discovered |
|---|---|---|---|
| 4 Rotational & circular | **Mission Control** · Launch Window | choose launch speed / orbital radius; Verlet-integrated path | v = √(GM/r), T² ∝ r³, elliptical orbit, geostationary radius |
| 5 Work & energy | **Coaster Yard** · Loop the Loop; Rough Landing | choose release height for 3 loop radii; stop a crate on rough floors | energy conservation, h_min = 2.5 r; work–energy with friction d = h/μ |
| 6 Fluid mechanics | **Floating Harbour** · Load to the Line | load a barge to a draft band in sea / river / brine | upthrust = weight, draft = M/(ρwL) |
| 7 Solids | **Crane Yard** · The Right Cable | pick material + diameter: safe, not stretchy, light | stress, strain, Young's modulus, yield, safety factor |
| 8 Heat | **Heat Lab** · Hit the Temperature | choose water mass so a hot block + water end at a target | Q = mcΔT, calorimetry |
| 9 Waves | **Signal Station** · Safe Listening; The Passing Siren | place the listener by intensity; set siren speed for a heard pitch | I = P/4πr², Doppler approach/recede |
| 10 Electrostatics | **Ion Lab** · Balancing Charge; Steer the Beam | find the force-balance point; set plate voltage for a slot | Coulomb 1/r², E = V/d, parabolic deflection |
| 11 Electricity | **Electronics Bench** · Lamp Budget; Balance the Bridge | choose series resistor for 1/2/3 parallel lamps; null the galvanometer | series/parallel, internal resistance, Wheatstone bridge |
| 12 Magnetism | **Isotope Lab** · Land in the Slot | tune B (or V) so ions land on the detector | qvB = mv²/r |
| 13 Relativity | **Relativity Bay** · The Long Trip; Will It Fit? | choose speed for ship-time; contract a ship to fit a dock | time dilation, length contraction, γ |
| 14 Particle physics | **Hadron Foundry** · Assemble the Hadron | choose quarks to match charge / baryon no. / strangeness | quark model, baryons vs mesons |
| 2 Vectors | *(no location yet — covered by the Mathematics Drone Depot and by simulations)* | | |

## MATHEMATICS — 9 chapters, 9 locations (models in `games/maths/models.ts` — 23 tests)

| Unit | Location · mission | Mechanic | Concept discovered |
|---|---|---|---|
| 1 Complex numbers | **Argand Harbour** · Dock by Multiplication | steer on the Argand plane by multiplying with |m|∠θ; includes division | modulus/argument, rotation and scaling |
| 2 Matrices | **Matrix Studio** · Fit the House | 4 sliders carry a house onto a target outline | columns = images of î, ĵ; determinant = area factor |
| 3 Vectors | **Drone Depot** · Land on the Pad | airspeed + heading against a wind to land on a pad | vector addition, components, magnitude & direction |
| 4 Sequences | **Sequence Yard** · Build to Target | choose d or r: AP stairs, GP crates, infinite bouncing ball | AP/GP sums, S∞ = a/(1−r) |
| 5 Polynomials | **Arch Workshop** · Factor the Arch | choose k so a cubic has a root / given remainder | remainder & factor theorems, synthetic division |
| 6 Counting & probability | **Code Vault** · Crack the Count | lock size, committee size, red-ball count | P(n,r) vs C(n,r), symmetry, probability |
| 7 Binomial theorem | **Pascal Tunnels** · Find the Coefficient | pick row/position in Pascal's triangle; scaled terms | C(n,k), general term |
| 8 Trig fundamentals | **Radian Fairground** · Sweep the Sector | set angle in radians for an arc, a sector area, a conversion | s = rθ, A = ½r²θ, π rad = 180° |
| 9 Trig functions | **Wave Works** · Match the Signal | tune A, B, φ until the wave covers the target | amplitude, period 2π/B, phase |
Mathematical induction (Unit 7 §7.1) is **not** yet a game — see coverage.

## COMPUTER SCIENCE — 3 of 8 chapters have games

| Unit | Location · mission | Mechanic | Concept discovered |
|---|---|---|---|
| 3 Programming (Python) | **Robot Academy** · Basics (3 levels); Sensors (2 levels) | *write real Python* to drive a rover; line budget forces loops; hallways **the robot has never seen** test generality | sequence, loops, while/if/elif, sensing, generalisation |
| 1 Computer systems | **Logic Foundry** · Gates; Bit Repair | choose gates to match a truth table (staircase light, alarm, half adder); flip 8 bit-switches to decimal / hex / ASCII | gates, truth tables, binary place value, hex, ASCII |
| 2 Algorithms | **Algorithm Factory** · Sorting Belt; Binary Search | sort crates with adjacent swaps only (counter shows inversions); find a parcel in ≤ ⌊log₂n⌋+1 probes | bubble sort & inversions; binary search halving |

Units 4–8 (Data & analysis, Applications, Impacts of computing, Digital literacy, Entrepreneurship) are knowledge/discussion topics.
They have notes, simulations and practice but **no game** — we do not fake one.

## Scene conventions (so any game can be read without text)

Amber = what you tune · cyan dashed = the target · green = success · red = failure/unsafe. See `DESIGN_SYSTEM.md`.
