import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, expr, build, sort } from '../helpers';

const dr = (d: number) => (d * Math.PI) / 180;

export default defineChapter({
  id: 'mat-08', subject: 'math', num: 8, title: 'Fundamentals of Trigonometry', icon: '⭕',
  blurb: 'Radians, allied angles, compound angle, double/half angle and sum/product identities.',
  boss: { name: 'The Sine Sorcerer', emoji: '🧙', taunt: 'Prove my identity, if you can!' },
  topics: [
    { id: 't1', title: '8.1 Angles, radians & distance formula', ref: 'Unit 8 §8.1' },
    { id: 't2', title: '8.2 Compound & allied angles', ref: 'Unit 8 §8.2–8.3' },
    { id: 't3', title: '8.3 Double, half and triple angles', ref: 'Unit 8 §8.5' },
    { id: 't4', title: '8.4 a sinθ + b cosθ & sum–product', ref: 'Unit 8 §8.4, 8.6' },
  ],
  concepts: [
    { id: 'c-rad', topic: 't1', title: 'Degrees, radians and the unit circle', formulas: ['f-conv', 'f-arc'], sim: 'trig-lab',
      body: '$\\pi\\text{ rad}=180^\\circ$, so $1^\\circ=\\dfrac{\\pi}{180}$ rad. Arc length $s=r\\theta$ and sector area $A=\\tfrac12r^2\\theta$ (with $\\theta$ in radians). On the unit circle $(\\cos\\theta,\\sin\\theta)$ is the point at angle $\\theta$. The Pythagorean identity: $\\sin^2\\theta+\\cos^2\\theta=1$.' },
    { id: 'c-allied', topic: 't2', title: 'Allied angles and signs (ASTC)', sim: 'trig-lab',
      body: 'Reduce angles to the first quadrant. **ASTC**: All positive in Q1, Sine in Q2, Tangent in Q3, Cosine in Q4. Examples: $\\sin(180^\\circ-\\theta)=\\sin\\theta$, $\\cos(180^\\circ-\\theta)=-\\cos\\theta$, $\\sin(90^\\circ-\\theta)=\\cos\\theta$.' },
    { id: 'c-comp', topic: 't2', title: 'Compound angle formulas', formulas: ['f-sum'], sim: 'trig-lab',
      body: '$\\sin(A\\pm B)=\\sin A\\cos B\\pm\\cos A\\sin B$; $\\cos(A\\pm B)=\\cos A\\cos B\\mp\\sin A\\sin B$; $\\tan(A\\pm B)=\\dfrac{\\tan A\\pm\\tan B}{1\\mp\\tan A\\tan B}$.',
      mistakes: ['$\\sin(A+B)\\ne\\sin A+\\sin B$. Trig functions are not linear.'] },
    { id: 'c-dbl', topic: 't3', title: 'Double and half angle identities', formulas: ['f-dbl', 'f-half'], sim: 'trig-lab',
      body: '$\\sin2\\theta=2\\sin\\theta\\cos\\theta$; $\\cos2\\theta=\\cos^2\\theta-\\sin^2\\theta=2\\cos^2\\theta-1=1-2\\sin^2\\theta$; $\\tan2\\theta=\\dfrac{2\\tan\\theta}{1-\\tan^2\\theta}$. Half-angle: $\\sin^2\\tfrac\\theta2=\\dfrac{1-\\cos\\theta}2$.' },
    { id: 'c-harm', topic: 't4', title: 'Harmonic form and sum–product', formulas: ['f-rs', 'f-sp'], sim: 'trig-lab',
      body: '$a\\sin\\theta+b\\cos\\theta=r\\sin(\\theta+\\phi)$ with $r=\\sqrt{a^2+b^2}$, $\\tan\\phi=b/a$; its maximum is $r$, minimum $-r$. Sum-to-product: $\\sin A+\\sin B=2\\sin\\tfrac{A+B}2\\cos\\tfrac{A-B}2$.' },
  ],
  formulas: [
    { id: 'f-conv', name: 'Degree–radian', tex: '\\theta_{rad}=\\theta^\\circ\\times\\frac{\\pi}{180}' },
    { id: 'f-arc', name: 'Arc and sector', tex: 's=r\\theta,\\quad A=\\tfrac12r^2\\theta' },
    { id: 'f-sum', name: 'sin(A+B)', tex: '\\sin(A+B)=\\sin A\\cos B+\\cos A\\sin B' },
    { id: 'f-dbl', name: 'Double angle', tex: '\\sin2\\theta=2\\sin\\theta\\cos\\theta,\\ \\cos2\\theta=1-2\\sin^2\\theta' },
    { id: 'f-half', name: 'Half angle', tex: '\\cos^2\\frac\\theta2=\\frac{1+\\cos\\theta}2' },
    { id: 'f-rs', name: 'Harmonic form', tex: 'a\\sin\\theta+b\\cos\\theta=r\\sin(\\theta+\\phi),\\ r=\\sqrt{a^2+b^2}' },
    { id: 'f-sp', name: 'Sum to product', tex: '\\sin A+\\sin B=2\\sin\\frac{A+B}2\\cos\\frac{A-B}2' },
  ],
  sims: ['trig-lab'], games: [],
  past: 'FBISE emphasis: convert degrees↔radians, arc length/sector area, prove an identity, evaluate sin75° or cos15°, express a sinθ + b cosθ as r sin(θ+φ), sum/product transformations.',
  questions: [
    num('c-rad', 1, 'Convert $180^\\circ$ to radians; enter the value of $\\theta/\\pi$.', 1, undefined, '$180^\\circ=\\pi$ rad.'),
    num('c-rad', 1, 'Convert $90^\\circ$ to radians (decimal, 3 d.p.).', Math.PI / 2, 'rad', '$90\\times\\pi/180=\\pi/2\\approx1.571$.', { abs: 0.002 }),
    num('c-rad', 2, 'A circle of radius 6 cm: find the arc length for $\\theta=\\tfrac{\\pi}3$ (decimal).', 2 * Math.PI, 'cm', '$s=r\\theta=6\\cdot\\pi/3=2\\pi\\approx6.283$.', { abs: 0.01 }),
    num('c-rad', 2, 'Find the area of a sector with $r=4$ and $\\theta=\\tfrac{\\pi}2$.', 4 * Math.PI, 'cm²', '$\\tfrac12\\cdot16\\cdot\\pi/2=4\\pi\\approx12.57$.', { abs: 0.02 }),
    mcq('c-rad', 1, '$\\sin^2\\theta+\\cos^2\\theta=$', ['0', '1', '$2$', '$\\tan\\theta$'], 1, 'Pythagorean identity.'),
    num('c-allied', 2, 'Find $\\sin150^\\circ$ (decimal).', 0.5, undefined, '$\\sin(180^\\circ-30^\\circ)=\\sin30^\\circ=0.5$.'),
    num('c-allied', 2, 'Find $\\cos120^\\circ$.', -0.5, undefined, '$\\cos(180^\\circ-60^\\circ)=-\\cos60^\\circ=-0.5$.'),
    sort('c-allied', 2, 'In which quadrant(s) is each trig function positive?', ['Q1', 'Q2', 'Q3', 'Q4'], [['all positive', 0], ['only sin positive', 1], ['only tan positive', 2], ['only cos positive', 3]], 'ASTC rule.'),
    mcq('c-allied', 2, '$\\sin(90^\\circ-\\theta)=$', ['$\\sin\\theta$', '$\\cos\\theta$', '$-\\cos\\theta$', '$\\tan\\theta$'], 1, 'Complementary angle.'),
    steps('c-comp', 3, 'Find the exact-ish value of $\\sin75^\\circ$ using $75^\\circ=45^\\circ+30^\\circ$.', [
      step.num('Term 1', '$\\sin45^\\circ\\cos30^\\circ=\\dfrac{\\sqrt2}2\\cdot\\dfrac{\\sqrt3}2=$ (decimal)', 0.6124, undefined, '$\\sqrt6/4\\approx0.6124$.', 0.01),
      step.num('Term 2', '$\\cos45^\\circ\\sin30^\\circ=\\dfrac{\\sqrt2}2\\cdot\\dfrac12=$', 0.3536, undefined, '$\\sqrt2/4\\approx0.3536$.', 0.01),
      step.num('Sum', '$\\sin75^\\circ=$?', 0.9659, undefined, '$0.6124+0.3536=0.9660$.', 0.005),
    ], '$\\sin75^\\circ=\\dfrac{\\sqrt6+\\sqrt2}{4}$.'),
    tf('c-comp', 1, '$\\sin(A+B)=\\sin A+\\sin B$.', false, 'Trig functions are not linear.', { mis: 'Do not distribute sine over a sum.' }),
    expr('c-comp', 2, 'Simplify $\\sin x\\cos y+\\cos x\\sin y$ as $\\sin$ of something.', 'sin(x+y)', 'Compound angle identity.', { vars: ['x', 'y'] }),
    num('c-comp', 3, 'Find $\\cos(A-B)$ if $\\cos A=\\tfrac35$, $\\sin A=\\tfrac45$, $\\cos B=\\tfrac{5}{13}$, $\\sin B=\\tfrac{12}{13}$ (decimal, 4 d.p.).', (3 * 5 + 4 * 12) / 65, undefined, '$\\cos A\\cos B+\\sin A\\sin B=\\tfrac{15+48}{65}=\\tfrac{63}{65}\\approx0.9692$.', { abs: 0.001 }),
    expr('c-dbl', 2, 'Write $2\\sin x\\cos x$ as a single function.', 'sin(2x)', 'Double angle.'),
    num('c-dbl', 2, 'If $\\sin\\theta=\\tfrac35$ with $\\theta$ acute, find $\\sin2\\theta$.', 24 / 25, undefined, '$\\cos\\theta=4/5$ ⇒ $2\\cdot\\tfrac35\\cdot\\tfrac45=\\tfrac{24}{25}$.', { abs: 0.001 }),
    num('c-dbl', 3, 'Find $\\cos2\\theta$ if $\\cos\\theta=\\tfrac13$ (decimal).', -7 / 9, undefined, '$2\\cos^2\\theta-1=\\tfrac29-1=-\\tfrac79$.', { abs: 0.002 }),
    mcq('c-dbl', 2, 'Which is NOT a form of $\\cos2\\theta$?', ['$\\cos^2\\theta-\\sin^2\\theta$', '$2\\cos^2\\theta-1$', '$1-2\\sin^2\\theta$', '$2\\sin\\theta\\cos\\theta$'], 3, 'That last one is $\\sin2\\theta$.'),
    steps('c-harm', 3, 'Express $3\\sin\\theta+4\\cos\\theta$ as $r\\sin(\\theta+\\phi)$.', [
      step.num('r', '$r=\\sqrt{3^2+4^2}=$?', 5, undefined, '$5$.'),
      step.num('φ', '$\\tan\\phi=4/3$ ⇒ $\\phi\\approx$ (degrees)?', 53.13, '°', '$\\tan^{-1}(4/3)=53.13^\\circ$.', 0.01),
      step.num('Max value', 'The maximum value of the expression is…', 5, undefined, 'The maximum of $\\sin$ is 1, so the max is $r=5$.'),
    ], 'Always try $r=\\sqrt{a^2+b^2}$.'),
    num('c-harm', 2, 'Find the maximum value of $\\sin x+\\cos x$ (decimal).', Math.SQRT2, undefined, '$r=\\sqrt{1+1}=\\sqrt2\\approx1.414$.', { abs: 0.003 }),
    expr('c-harm', 3, 'Express $\\sin3x+\\sin x$ as a product.', '2*sin(2x)*cos(x)', '$2\\sin\\tfrac{3x+x}{2}\\cos\\tfrac{3x-x}{2}=2\\sin2x\\cos x$.'),
    match('c-allied', 2, 'Match the identity.', [['$\\sin(180^\\circ+\\theta)$', '$-\\sin\\theta$'], ['$\\cos(360^\\circ-\\theta)$', '$\\cos\\theta$'], ['$\\tan(180^\\circ-\\theta)$', '$-\\tan\\theta$'], ['$\\cos(90^\\circ+\\theta)$', '$-\\sin\\theta\\ (\\text{via ASTC})$']], 'Use ASTC.'),
    order('c-dbl', 3, 'Order the steps to prove $\\dfrac{\\sin2x}{1+\\cos2x}=\\tan x$.', ['Expand $\\sin2x=2\\sin x\\cos x$', 'Expand $1+\\cos2x=2\\cos^2x$', 'Cancel $2\\cos x$', 'Left with $\\sin x/\\cos x=\\tan x$'], 'Work on the LHS only.'),
    steps('c-comp', 4, 'Given $\\tan A=\\tfrac12$ and $\\tan B=\\tfrac13$, find $A+B$ (degrees).', [
      step.num('tan(A+B)', '$\\dfrac{\\tfrac12+\\tfrac13}{1-\\tfrac16}=$?', 1, undefined, '$\\dfrac{5/6}{5/6}=1$.'),
      step.num('Angle', 'So $A+B=$ (acute, degrees)?', 45, '°', '$\\tan^{-1}1=45^\\circ$.'),
    ], 'Use the tangent compound formula.'),
    build('c-dbl', 3, 'Build the double angle identity for sine.', ['\\sin2\\theta', '=', '2\\sin\\theta\\cos\\theta', '2\\sin\\theta+2\\cos\\theta'], [['\\sin2\\theta', '=', '2\\sin\\theta\\cos\\theta']], 'Product, not sum.', { extra: ['2\\sin\\theta+2\\cos\\theta'] }),
    fill('c-rad', 1, '$\\pi$ radians equals ___ degrees.', [['180']], 'Half a revolution.'),
  ],
  generators: [
    gen('c-rad', 1, (r) => { const d = r.pick([30, 45, 60, 90, 120, 135, 150, 180, 270, 360]); return num('c-rad', 1, `Convert $${d}^\\circ$ to radians (decimal, 3 d.p.).`, dr(d), 'rad', `$${d}\\times\\pi/180=${fx(dr(d), 3)}$.`, { abs: 0.002 }); }),
    gen('c-rad', 2, (r) => { const rad = r.int(2, 12), t = r.pick([0.5, 1, 1.5, 2, 2.5]); return num('c-rad', 2, `Find the arc length of a sector with radius ${rad} cm and angle ${t} rad.`, rad * t, 'cm', `$s=r\\theta=${rad}\\times${t}=${fx(rad * t)}$.`); }),
    gen('c-allied', 2, (r) => { const a = r.pick([30, 45, 60]); const q = r.pick([[180, -1, 's'], [360, -1, 'c']] as unknown as [number, number, string][]); void q; const f = r.pick(['sin', 'cos']); const sign = r.pick([[180 - a, f === 'sin' ? 1 : -1, `${f}(180^\\circ-${a}^\\circ)`], [180 + a, -1, `${f}(180^\\circ+${a}^\\circ)`]] as [number, number, string][]);
      const base = f === 'sin' ? Math.sin(dr(a)) : Math.cos(dr(a)); const ans = sign[1] * base; return num('c-allied', 2, `Evaluate $${sign[2]}$ (decimal, 3 d.p.).`, ans, undefined, `Reduce to the first quadrant: $${fx(sign[1] * base, 3)}$.`, { abs: 0.002 }); }),
    gen('c-dbl', 2, (r) => { const trip = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]); const s = trip[0] / trip[2], c = trip[1] / trip[2];
      return num('c-dbl', 2, `If $\\sin\\theta=\\tfrac{${trip[0]}}{${trip[2]}}$ and $\\theta$ is acute, find $\\sin2\\theta$ (3 d.p.).`, 2 * s * c, undefined, `$\\cos\\theta=\\tfrac{${trip[1]}}{${trip[2]}}$ ⇒ $2sc=${fx(2 * s * c, 3)}$.`, { abs: 0.002 }); }),
    gen('c-harm', 2, (r) => { const t = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]); return num('c-harm', 2, `Find the maximum value of $${t[0]}\\sin x+${t[1]}\\cos x$.`, t[2], undefined, `$r=\\sqrt{${t[0] ** 2}+${t[1] ** 2}}=${t[2]}$.`); }),
    gen('c-comp', 3, (r) => { const a = r.pick([15, 30, 45, 60]), b = r.pick([15, 30, 45]); return num('c-comp', 3, `Evaluate $\\sin${a}^\\circ\\cos${b}^\\circ+\\cos${a}^\\circ\\sin${b}^\\circ$ (3 d.p.).`, Math.sin(dr(a + b)), undefined, `$=\\sin${a + b}^\\circ=${fx(Math.sin(dr(a + b)), 3)}$.`, { abs: 0.002 }); }),
  ],
});
void multi; void tf;
