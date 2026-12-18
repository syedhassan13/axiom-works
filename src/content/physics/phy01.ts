import { defineChapter, mcq, tf, num, fill, match, sort, steps, step, multi, gen, mcqShuffled, fx } from '../helpers';

export default defineChapter({
  id: 'phy-01', subject: 'physics', num: 1, title: 'Physical Quantities and Measurements', icon: '📏',
  blurb: 'Units, dimensions, precision, accuracy and the arithmetic of uncertainty.',
  boss: { name: 'The Uncertainty Wraith', emoji: '👻', taunt: 'Every measurement hides a ± … can you tame me?' },
  topics: [
    { id: 't1', title: '1.1 Estimation of physical quantities', ref: 'Unit 1 §1.1' },
    { id: 't2', title: '1.2 Derived units in terms of base units', ref: 'Unit 1 §1.2' },
    { id: 't3', title: '1.3 Dimensions & dimensional analysis', ref: 'Unit 1 §1.3' },
    { id: 't4', title: '1.4 Precision and accuracy', ref: 'Unit 1 §1.4' },
    { id: 't5', title: '1.5 Uncertainties', ref: 'Unit 1 §1.5' },
  ],
  concepts: [
    { id: 'c-si', topic: 't2', title: 'SI base & derived units', body: 'Every measurement = a **number** + a **unit**. The SI system has seven base units: metre (m), kilogram (kg), second (s), ampere (A), kelvin (K), mole (mol) and candela (cd).\n\n**Derived units** are built by multiplying/dividing base units, e.g. newton $N = kg\\,m\\,s^{-2}$, joule $J = kg\\,m^2\\,s^{-2}$, pascal $Pa = N/m^2 = kg\\,m^{-1}s^{-2}$, watt $W = J/s$.\n\nPrefixes scale units: nano $10^{-9}$, micro $10^{-6}$, milli $10^{-3}$, kilo $10^{3}$, mega $10^{6}$, giga $10^{9}$.', formulas: ['f-n', 'f-j'], mistakes: ['The kilogram (not the gram) is the SI base unit of mass.', 'Newton, joule and pascal are derived units, not base units.'], tip: 'Convert to base SI units *before* substituting into a formula.' },
    { id: 'c-est', topic: 't1', title: 'Estimation', body: 'An **estimation** is a rough, educated guess of a physical quantity based on prior experience and sound physical reasoning — not a random guess.\n\nUseful skill: pick familiar reference sizes (a door ≈ 2 m tall, an adult ≈ 70 kg, a heartbeat ≈ 1 s) and scale them. Answers are given as an *order of magnitude* ($10^n$).', mistakes: ['Estimation is reasoning with known reference values, not guessing.'] },
    { id: 'c-dim', topic: 't3', title: 'Dimensions of quantities', body: 'The **dimension** of a quantity describes its qualitative nature using the base symbols $[M]$ mass, $[L]$ length, $[T]$ time, $[I]$ (or $[A]$) current, $[\\Theta]$ temperature.\n\nExamples: velocity $[LT^{-1}]$, acceleration $[LT^{-2}]$, force $[MLT^{-2}]$, work/energy $[ML^2T^{-2}]$, pressure $[ML^{-1}T^{-2}]$, power $[ML^2T^{-3}]$.\n\nQuantities are classified as **dimensional variables** (length, force), **dimensional constants** (G, h, c), **dimensionless variables** (angle, strain) and **dimensionless constants** (pure numbers, e, π).', formulas: ['f-dimF', 'f-dimP'], mistakes: ['Dimensionless quantities (angle, strain, refractive index) still have units or ratios — "no dimensions" does not mean "no meaning".', 'Different quantities can share dimensions (work, energy and torque are all $ML^2T^{-2}$).'] },
    { id: 'c-dimuse', topic: 't3', title: 'Uses & limits of dimensional analysis', body: 'Dimensions behave like algebra. Dimensional analysis lets us:\n\n- **check homogeneity** — both sides of an equation must have identical dimensions, and only like quantities can be added;\n- **derive a possible formula** by assuming $x \\propto a^p b^q c^r$ and equating powers of $M, L, T$;\n- **determine units** of a quantity.\n\n**Limitations:** it cannot give dimensionless constants (like $2\\pi$ or ½), cannot handle trigonometric/exponential/log functions, cannot separate quantities with the same dimensions, and a dimensionally correct equation is not necessarily physically correct (but a dimensionally wrong one is certainly wrong).', mistakes: ['"Dimensionally correct ⇒ physically correct" is false.'] },
    { id: 'c-prec', topic: 't4', title: 'Precision vs accuracy', body: '**Precision**: how closely repeated measurements agree with each other (small spread). It depends on the **least count** of the instrument — the smaller the least count, the greater the precision — and is indicated by the **absolute uncertainty**.\n\n**Accuracy**: how close a measurement is to the true/standard value. It is indicated by the **fractional or percentage uncertainty** — the smaller it is, the greater the accuracy.\n\nA weighing of 170.1, 169.9, 170.0 lb for a true 160.0 lb is *precise but not accurate*.', mistakes: ['Precise ≠ accurate: readings can cluster tightly around the wrong value.'] },
    { id: 'c-unc', topic: 't5', title: 'Absolute, fractional & percentage uncertainty', body: 'Every measurement carries an **uncertainty**: the range in which the true value is likely to lie, e.g. $3.06 \\pm 0.02$ mm.\n\nFor a meter rule (least count 1 mm) the absolute uncertainty of one reading is ±0.05 cm at each end, so a length measured between two marks is $\\pm0.1$ cm.\n\n- Absolute uncertainty: $\\Delta x$\n- Fractional uncertainty: $\\Delta x / x$\n- Percentage uncertainty: $\\Delta x / x \\times 100\\%$', formulas: ['f-frac'], mistakes: ['Fractional/percentage uncertainty has **no unit**; absolute uncertainty has the unit of the quantity.'] },
    { id: 'c-prop', topic: 't5', title: 'Propagation of uncertainty', body: 'Rules for a result $z$ made from $x\\pm\\Delta x$ and $y\\pm\\Delta y$:\n\n- **Add / subtract:** add the *absolute* uncertainties: $\\Delta z = \\Delta x + \\Delta y$.\n- **Multiply / divide:** add the *percentage* uncertainties.\n- **Power** $z = x^n$: percentage uncertainty in $z$ = $n \\times$ percentage uncertainty in $x$.\n- **Average of several readings:** the *mean deviation* is the uncertainty.\n- **Timing:** for $n$ oscillations $T = t/n$ and $\\Delta T = \\text{(least count)}/n$.', formulas: ['f-padd', 'f-pmul', 'f-ppow', 'f-timing'], mistakes: ['Uncertainties are ADDED even when quantities are subtracted — they never cancel.', 'Do not add absolute uncertainties when multiplying; use percentage uncertainties.'], tip: 'Compute with symbols first, round once at the end.' },
  ],
  formulas: [
    { id: 'f-n', name: 'Newton in base units', tex: 'N = kg\\,m\\,s^{-2}' }, { id: 'f-j', name: 'Joule in base units', tex: 'J = kg\\,m^2\\,s^{-2}' },
    { id: 'f-dimF', name: 'Dimension of force', tex: '[F] = [MLT^{-2}]' }, { id: 'f-dimP', name: 'Dimension of pressure', tex: '[P] = [ML^{-1}T^{-2}]' },
    { id: 'f-frac', name: 'Fractional & percentage uncertainty', tex: '\\frac{\\Delta x}{x}\\ ,\\quad \\frac{\\Delta x}{x}\\times100\\%' },
    { id: 'f-padd', name: 'Sum / difference', tex: 'z = x\\pm y \\Rightarrow \\Delta z = \\Delta x + \\Delta y' },
    { id: 'f-pmul', name: 'Product / quotient', tex: 'z = xy \\text{ or } x/y \\Rightarrow \\%\\Delta z = \\%\\Delta x + \\%\\Delta y' },
    { id: 'f-ppow', name: 'Power', tex: 'z = x^n \\Rightarrow \\%\\Delta z = n\\,\\%\\Delta x' },
    { id: 'f-timing', name: 'Timing uncertainty', tex: 'T = \\frac{t}{n},\\quad \\Delta T = \\frac{\\text{L.C.}}{n}' },
  ],
  sims: ['uncertainty-lab'], games: ['dim-forge'],
  past: 'FBISE papers regularly test: dimensional formula/homogeneity (e.g. dimensions of k in Coulomb’s law), Pascal as N/m², precision vs accuracy and uncertainty in density or area.',
  questions: [
    mcq('c-si', 1, 'Which of the following is **not** an SI base unit?', ['kilogram', 'newton', 'ampere', 'kelvin'], 1, 'The newton is derived: $N = kg\\,m\\,s^{-2}$. The kilogram, ampere and kelvin are all base units.', { ref: 'Unit 1 §1.2', hints: ['Base units are the seven independent ones: m, kg, s, A, K, mol, cd.', 'Which option is a unit of force?'] }),
    match('c-si', 1, 'Match each base quantity with its SI unit.', [['Length', 'metre'], ['Mass', 'kilogram'], ['Time', 'second'], ['Electric current', 'ampere'], ['Temperature', 'kelvin']], 'These are five of the seven SI base quantities.'),
    sort('c-si', 2, 'Sort each unit into **Base** or **Derived**.', ['Base unit', 'Derived unit'], [['metre', 0], ['newton', 1], ['kilogram', 0], ['joule', 1], ['kelvin', 0], ['pascal', 1], ['mole', 0], ['watt', 1]], 'Base: m, kg, K, mol. Derived: N, J, Pa, W are combinations of base units.'),
    mcq('c-si', 2, 'Pascal (Pa) is equal to:', ['N/m', 'N/m²', 'kg/m', 'N·m'], 1, 'Pressure = force/area, so $Pa = N/m^2 = kg\\,m^{-1}s^{-2}$.', { src: 'FBISE Physics HSSC-I paper pattern', hints: ['Pressure = force per unit area.'] }),
    num('c-si', 1, 'Convert a speed of 72 km/h into m/s.', 20, 'm/s', '$72\\times\\frac{1000\\,m}{3600\\,s} = 20$ m/s. Divide km/h by 3.6.', { hints: ['1 km = 1000 m and 1 h = 3600 s.'] }),
    fill('c-si', 2, '1 nanometre = ___ metres (write as a power of ten, e.g. 10^-3).', [['10^-9', '1e-9', '10^(-9)', '0.000000001']], 'nano means $10^{-9}$.'),
    mcq('c-est', 1, 'Which is the most reasonable estimate for the height of a classroom door?', ['0.2 m', '2 m', '20 m', '200 m'], 1, 'Doors are slightly taller than a person: about 2 m.', { mis: 'Estimation is reasoning from familiar sizes — a person is ~1.7 m, a door a little more.' }),
    mcq('c-dim', 2, 'The dimensional formula of pressure is:', ['$ML^{-1}T^{-2}$', '$MLT^{-2}$', '$ML^{2}T^{-2}$', '$ML^{-2}T^{-2}$'], 0, '$P = F/A = [MLT^{-2}]/[L^2] = [ML^{-1}T^{-2}]$.', { hints: ['Pressure is force divided by area.', 'Force = $[MLT^{-2}]$, area = $[L^2]$.'] }),
    mcq('c-dim', 3, 'Which quantity has the same dimensions as energy?', ['Power', 'Torque', 'Momentum', 'Force'], 1, 'Work, energy and torque are all $[ML^2T^{-2}]$. This is exactly why dimensional analysis cannot tell them apart.', { ref: 'Unit 1 §1.3.2' }),
    mcq('c-dim', 4, 'Deduce the dimensions of $k$ in Coulomb\'s law $F = k\\,q_1 q_2 / r^2$ (charge $q = [AT]$).', ['$[ML^3T^{-4}A^{-2}]$', '$[ML^3T^{-2}A^{-2}]$', '$[ML^2T^{-4}A^{-2}]$', '$[MLT^{-4}A^{-2}]$'], 0, '$k = Fr^2/q^2 = [MLT^{-2}][L^2]/[A^2T^2] = [ML^3T^{-4}A^{-2}]$.', { src: 'FBISE Physics HSSC-I 2024 (Section B)', hints: ['Rearrange: $k = F r^2/(q_1q_2)$.'] }),
    tf('c-dimuse', 2, 'If an equation is dimensionally correct, it must also be physically correct.', false, 'Dimensional correctness is only a *necessary* test. E.g. $v = u + 2at$ vs $v=u+at$ are both dimensionally fine but only one is right; also dimensionless constants are invisible.', { mis: 'A dimensionally *wrong* equation is certainly wrong, but the converse is not true.' }),
    mcq('c-dimuse', 2, 'Here $x$ is distance, $t$ time, $v$ velocity. Which expression is dimensionally consistent with an **acceleration**?', ['$v/t^2$', '$v/x^2$', '$v^2/t$', '$v^2/x$'], 3, '$v^2/x = [L^2T^{-2}]/[L] = [LT^{-2}]$ ✓. The others give $LT^{-3}$, $L^{-1}T^{-1}$, $L^2T^{-3}$.', { ref: 'Assignment 1.2' }),
    steps('c-dimuse', 3, 'Derive the time period of a simple pendulum by dimensions: assume $T = k\\,l^{b}g^{d}$ ($l$ length, $g$ acceleration; mass cannot appear since no combination of $M$ is on the left).', [
      step.num('Powers of T', 'Equate powers of $T$: $[T^1] = [T^{-2}]^d$. Find $d$.', -0.5, undefined, '$-2d = 1 \\Rightarrow d = -\\tfrac12$.'),
      step.num('Powers of L', 'Equate powers of $L$: $0 = b + d$. Find $b$.', 0.5, undefined, '$b = -d = \\tfrac12$.'),
      step.choice('Result', 'So $T = k\\,l^{1/2}g^{-1/2}$. What is the experimentally found constant $k$?', ['$2\\pi$', '$\\pi$', '$1/2\\pi$', '$1$'], 0, 'Dimensional analysis cannot find $k$; experiment gives $2\\pi$.')
    ], 'Matching powers of M, L and T gives $T \\propto \\sqrt{l/g}$; the constant $2\\pi$ comes from experiment — a classic limitation.'),
    mcq('c-prec', 1, 'Scale A reads 170.1, 169.9 and 170.0 lb for a person whose true weight is 160.0 lb. Scale A is:', ['precise and accurate', 'precise but not accurate', 'accurate but not precise', 'neither precise nor accurate'], 1, 'The readings agree closely (precise) but are far from the true value (not accurate).', { ref: 'Unit 1 §1.4' }),
    tf('c-prec', 2, 'An instrument with a smaller least count gives a more precise measurement.', true, 'Precision is tied to the least count: smaller least count ⇒ smaller absolute uncertainty ⇒ more precise.'),
    num('c-unc', 2, 'A slab measures $37.5 \\pm 0.1$ cm. Find the fractional uncertainty.', 0.1 / 37.5, undefined, '$\\Delta x/x = 0.1/37.5 \\approx 0.0027$ (≈ 0.003).', { tol: 0.03, abs: 0.0004 }),
    multi('c-unc', 2, 'Which of these are sources of **error/uncertainty** in an experiment? (select all)', ['Personal negligence or inexperience', 'Using a faulty instrument', 'Using a suitable method with calibrated apparatus and reading carefully', 'Limits of the instrument\'s least count'], [0, 1, 3], 'Personal, systematic (faulty/limited apparatus) and random errors all contribute; careful use of a calibrated instrument reduces — but never eliminates — uncertainty.'),
    mcq('c-prop', 2, 'x = (24.0 ± 0.1) cm and y = (30.0 ± 0.1) cm. The difference y − x is:', ['6.0 ± 0.0 cm', '6.0 ± 0.1 cm', '6.0 ± 0.2 cm', '6.0 ± 0.02 cm'], 2, 'For subtraction the absolute uncertainties **add**: $0.1+0.1 = 0.2$ cm.', { mis: 'Uncertainties never cancel when subtracting.' }),
    num('c-prop', 3, 'Voltage $V = 7.3 \\pm 0.1$ V and current $I = 2.73 \\pm 0.05$ A. Find the **absolute uncertainty** $\\Delta R$ (in ohms) of $R = V/I$.', (7.3 / 2.73) * (0.1 / 7.3 + 0.05 / 2.73), 'Ω', '$R = 2.674\\ \\Omega$. %V = 1.37 %, %I = 1.83 %, total 3.2 % ⇒ $\\Delta R = 0.032\\times2.674 \\approx 0.086\\ \\Omega$. So $R=(2.67\\pm0.09)\\ \\Omega$.', { abs: 0.008, hints: ['For division add percentage uncertainties.', '%V = 0.1/7.3×100, %I = 0.05/2.73×100.'], ref: 'Example 1.3' }),
    num('c-prop', 3, 'A circular disc has radius $r = 2.25 \\pm 0.01$ cm. Find the uncertainty $\\Delta A$ in its area $A=\\pi r^2$ (in cm²).', Math.PI * 2.25 ** 2 * 2 * (0.01 / 2.25), 'cm²', 'Area = 15.90 cm². % uncertainty in r = 0.44 %, so in $r^2$ it is 2×0.44 = 0.89 % ⇒ $\\Delta A = 0.14$ cm².', { abs: 0.02, ref: 'Example 1.4', hints: ['For a power, multiply the % uncertainty by the power.'] }),
    num('c-prop', 2, 'A pendulum makes 20 vibrations in $t = 35.2$ s with a stopwatch of least count 0.1 s. Find the uncertainty $\\Delta T$ in the time period (s).', 0.005, 's', '$\\Delta T = \\text{L.C.}/n = 0.1/20 = 0.005$ s; $T = 1.76\\pm0.005$ s.', { abs: 0.0003, ref: 'Unit 1 §1.5.1(e)' }),
  ],
  generators: [
    gen('c-prop', 3, (r) => {
      const V = r.float(5, 15, 1), dV = r.pick([0.1, 0.2, 0.3]), I = r.float(1.5, 4.5, 2), dI = r.pick([0.02, 0.05, 0.1]);
      const R = V / I, dR = R * (dV / V + dI / I);
      return num('c-prop', 3, `A resistor has $V = ${V} \\pm ${dV}$ V and $I = ${I} \\pm ${dI}$ A. Calculate the absolute uncertainty in $R = V/I$ (in Ω).`, dR, 'Ω', `%V = ${fx((dV / V) * 100)}%, %I = ${fx((dI / I) * 100)}%. Sum = ${fx((dV / V + dI / I) * 100)}%. R = ${fx(R, 3)} Ω so ΔR = ${fx(dR, 3)} Ω.`, { tol: 0.04, abs: 0.004, hints: ['Divide ⇒ add percentage uncertainties.', 'Then ΔR = R × (total %)/100.'] });
    }),
    gen('c-prop', 3, (r) => {
      const rad = r.float(1.5, 9.5, 2), dr = r.pick([0.01, 0.02, 0.05]), n = r.pick([2, 3]);
      const x = Math.pow(rad, n), dx = x * n * (dr / rad);
      return num('c-prop', 3, `The edge of a cube-like quantity is measured as $r = ${rad} \\pm ${dr}$ cm. Find the absolute uncertainty in $r^{${n}}$ (cm^${n}).`, dx, `cm^${n}`, `% in r = ${fx((dr / rad) * 100, 3)}%, so % in r^${n} = ${n}× that = ${fx(((n * dr) / rad) * 100, 3)}%. r^${n} = ${fx(x, 3)}, Δ = ${fx(dx, 3)}.`, { tol: 0.04, abs: 0.01, hints: ['Power rule: multiply percentage uncertainty by the power.'] });
    }),
    gen('c-prop', 2, (r) => {
      const n = r.pick([10, 20, 25, 50]), t = r.float(15, 60, 1), lc = r.pick([0.1, 0.01]);
      return num('c-prop', 2, `A stopwatch (least count ${lc} s) records ${t} s for ${n} oscillations. Find the uncertainty in the time period ΔT (s).`, lc / n, 's', `ΔT = L.C./n = ${lc}/${n} = ${fx(lc / n, 5)} s.`, { tol: 0.03, abs: 1e-5, hints: ['ΔT = (least count) ÷ (number of oscillations).'] });
    }),
    gen('c-prop', 2, (r) => {
      const base = r.float(1.2, 4.8, 2); const d = r.pick([0.01, 0.02]);
      const a = +(base - d).toFixed(2), c = +(base + d).toFixed(2), b = base;
      const mean = (a + b + c) / 3; const md = (Math.abs(mean - a) + Math.abs(mean - b) + Math.abs(mean - c)) / 3;
      return num('c-prop', 2, `Three readings of a radius are ${a} cm, ${b} cm and ${c} cm. Find the **mean deviation** (the uncertainty in the average), in cm.`, md, 'cm', `Mean = ${fx(mean, 3)} cm. Deviations: ${fx(Math.abs(mean - a), 3)}, ${fx(Math.abs(mean - b), 3)}, ${fx(Math.abs(mean - c), 3)}. Their average = ${fx(md, 4)} cm.`, { tol: 0.06, abs: 0.0008 });
    }),
    gen('c-si', 1, (r) => {
      const v = r.int(2, 30) * 9; // multiples of 9 -> clean m/s
      return num('c-si', 1, `Express ${v} km/h in m/s.`, v / 3.6, 'm/s', `Divide by 3.6: ${v}/3.6 = ${fx(v / 3.6, 2)} m/s.`, { tol: 0.01 });
    }),
    gen('c-dim', 2, (r) => {
      const items: [string, string, string[]][] = [
        ['velocity', '$LT^{-1}$', ['$L^2T^{-1}$', '$LT^{-2}$', '$MLT^{-1}$']],
        ['acceleration', '$LT^{-2}$', ['$LT^{-1}$', '$L^2T^{-2}$', '$MLT^{-2}$']],
        ['force', '$MLT^{-2}$', ['$ML^2T^{-2}$', '$MLT^{-1}$', '$ML^{-1}T^{-2}$']],
        ['work', '$ML^2T^{-2}$', ['$MLT^{-2}$', '$ML^2T^{-3}$', '$ML^{-1}T^{-2}$']],
        ['power', '$ML^2T^{-3}$', ['$ML^2T^{-2}$', '$MLT^{-3}$', '$ML^{-2}T^{-3}$']],
        ['momentum', '$MLT^{-1}$', ['$MLT^{-2}$', '$ML^2T^{-1}$', '$MT^{-1}$']],
        ['density', '$ML^{-3}$', ['$ML^{-2}$', '$M^{-1}L^3$', '$ML^{3}$']],
      ];
      const [name, right, wrong] = r.pick(items);
      return mcqShuffled(r, 'c-dim', 2, `Choose the dimensional formula of **${name}**.`, right, wrong, `${name[0].toUpperCase() + name.slice(1)} has dimensions ${right}.`);
    }),
  ],
});
