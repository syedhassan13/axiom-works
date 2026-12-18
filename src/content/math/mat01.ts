import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, set, sort, build } from '../helpers';

export default defineChapter({
  id: 'mat-01', subject: 'math', num: 1, title: 'Complex Numbers', icon: '🧮',
  blurb: 'The imaginary unit, operations, conjugates, modulus, complex roots and polar form.',
  boss: { name: 'Imaginary Wraith', emoji: '👻', taunt: 'I do not exist on the real line… can you still find me?' },
  topics: [
    { id: 't1', title: '1.1 Complex numbers & powers of i', ref: 'Unit 1 §1.1' },
    { id: 't2', title: '1.2 Operations on complex numbers', ref: 'Unit 1 §1.2' },
    { id: 't3', title: '1.3 Conjugate & modulus', ref: 'Unit 1 §1.3–1.4' },
    { id: 't4', title: '1.4 Equations & complex roots', ref: 'Unit 1 §1.6–1.7' },
    { id: 't5', title: '1.5 Polar form', ref: 'Unit 1 §1.9' },
  ],
  concepts: [
    { id: 'c-i', topic: 't1', title: 'The imaginary unit and powers of i', formulas: ['f-i'], sim: 'complex-plane',
      body: 'We define $i = \\sqrt{-1}$ so that $i^2=-1$. A **complex number** is $z = a + bi$ with $a, b\\in\\mathbb R$; $a=\\text{Re}(z)$ and $b=\\text{Im}(z)$.\n\nPowers of $i$ repeat in a cycle of four: $i, -1, -i, 1$. To evaluate $i^n$, divide $n$ by 4 and use the remainder.',
      mistakes: ['Writing $\\sqrt{-a}\\sqrt{-b} = \\sqrt{ab}$. Convert to $i$ first: $\\sqrt{-4}\\sqrt{-9} = (2i)(3i) = -6$.'], tip: 'Remainder 0→1, 1→i, 2→−1, 3→−i.' },
    { id: 'c-ops', topic: 't2', title: 'Adding, subtracting, multiplying and dividing', formulas: ['f-mul', 'f-div'], sim: 'complex-plane',
      body: 'Add or subtract **real and imaginary parts separately**. Multiply like binomials and replace $i^2$ by $-1$:\n\n$(a+bi)(c+di) = (ac-bd) + (ad+bc)i$.\n\nTo divide, multiply the numerator and denominator by the **conjugate of the denominator**, making the denominator real.',
      mistakes: ['Forgetting that $i^2 = -1$ when multiplying: $(2+i)(3+i) = 6+2i+3i+i^2 = 5+5i$.'] },
    { id: 'c-conj', topic: 't3', title: 'Conjugate and modulus', formulas: ['f-conj', 'f-mod'], sim: 'complex-plane',
      body: 'The **conjugate** of $z=a+bi$ is $\\bar z = a-bi$ (reflect in the real axis). Then $z\\bar z = a^2+b^2$, a real number.\n\nThe **modulus** $|z| = \\sqrt{a^2+b^2}$ is the distance from the origin on the Argand plane. Also $|z_1z_2| = |z_1||z_2|$ and $\\overline{z_1z_2} = \\bar z_1\\bar z_2$.' },
    { id: 'c-eq', topic: 't4', title: 'Complex roots of quadratics', formulas: ['f-quad'], sim: 'poly-lab',
      body: 'When the discriminant $D=b^2-4ac<0$, the quadratic $ax^2+bx+c=0$ has two **complex conjugate roots** $x = \\dfrac{-b\\pm i\\sqrt{-D}}{2a}$.\n\nTwo complex numbers are equal only if both real parts and both imaginary parts are equal — this lets us solve for unknown $x,y$ in $x+iy = \\dots$.' },
    { id: 'c-polar', topic: 't5', title: 'Polar form', formulas: ['f-polar'], sim: 'complex-plane',
      body: 'Write $z = r(\\cos\\theta + i\\sin\\theta)$ where $r=|z|$ and $\\theta=\\arg z$ with $\\tan\\theta=b/a$ (choose the quadrant from the signs of $a$ and $b$). In multiplication, **moduli multiply and arguments add**.',
      mistakes: ['Using $\\tan^{-1}(b/a)$ blindly: for $-1+i$ the angle is $135^\\circ$, not $-45^\\circ$.'] },
  ],
  formulas: [
    { id: 'f-i', name: 'Powers of i', tex: 'i^2=-1,\\ i^3=-i,\\ i^4=1' },
    { id: 'f-mul', name: 'Product', tex: '(a+bi)(c+di)=(ac-bd)+(ad+bc)i' },
    { id: 'f-div', name: 'Quotient', tex: '\\frac{a+bi}{c+di}=\\frac{(a+bi)(c-di)}{c^2+d^2}' },
    { id: 'f-conj', name: 'Conjugate product', tex: 'z\\bar z=a^2+b^2' },
    { id: 'f-mod', name: 'Modulus', tex: '|z|=\\sqrt{a^2+b^2}' },
    { id: 'f-quad', name: 'Quadratic formula', tex: 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
    { id: 'f-polar', name: 'Polar form', tex: 'z=r(\\cos\\theta+i\\sin\\theta),\\ r=\\sqrt{a^2+b^2}' },
  ],
  sims: ['complex-plane'], games: [],
  past: 'FBISE emphasis: evaluate powers of i, simplify a complex fraction, find modulus/conjugate, solve for real x and y from an equality, and roots of quadratics with D<0.',
  questions: [
    mcq('c-i', 1, 'The value of $i^2$ is:', ['1', '−1', 'i', '−i'], 1, 'By definition $i=\\sqrt{-1}$ so $i^2 = -1$.'),
    mcq('c-i', 2, 'What is $i^{27}$?', ['1', '−1', 'i', '−i'], 3, '$27 = 4(6)+3$, so $i^{27}=i^3=-i$.', { src: 'FBISE Mathematics HSSC-I pattern' }),
    tf('c-i', 1, '$\\sqrt{-16} = 4i$.', true, '$\\sqrt{-16}=\\sqrt{16}\\sqrt{-1}=4i$.'),
    num('c-i', 2, 'Evaluate $i^{100}$ (enter the real number).', 1, undefined, '$100=4\\cdot 25$, so $i^{100}=1$.'),
    fill('c-i', 1, 'In $z = 3 - 5i$ the real part is ___ and the imaginary part is ___.', ['3', '-5'], 'The imaginary part is the coefficient of $i$, which is $-5$ (not $-5i$).'),
    steps('c-ops', 2, 'Simplify $\\dfrac{3+2i}{1-i}$.', [
      step.choice('Choose multiplier', 'What do we multiply the top and bottom by?', ['$1-i$', '$1+i$', '$i$'], 1, 'The conjugate of the denominator $1-i$ is $1+i$.'),
      step.num('Denominator', 'Compute $(1-i)(1+i)$.', 2, undefined, '$1 - i^2 = 1+1 = 2$.'),
      step.num('Numerator real part', 'Real part of $(3+2i)(1+i)$ is…', 1, undefined, '$3+3i+2i+2i^2 = (3-2)+5i = 1+5i$.'),
      step.num('Imaginary part of result', 'The result is $\\frac{1+5i}{2}$. What is the imaginary part?', 2.5, undefined, '$5/2 = 2.5$.'),
    ], 'Always rationalise a complex denominator with its conjugate.'),
    mcq('c-ops', 1, '$(2+3i)+(4-5i) =$', ['$6-2i$', '$6+8i$', '$-2+8i$', '$6+2i$'], 0, 'Add real parts: 2+4=6; imaginary: 3−5=−2.'),
    mcq('c-ops', 2, '$(1+i)^2 =$', ['$2$', '$2i$', '$1+2i$', '$0$'], 1, '$1+2i+i^2 = 1+2i-1 = 2i$.'),
    num('c-ops', 2, 'If $z=(2+i)(3+i)$, find $\\text{Re}(z)$.', 5, undefined, '$6+2i+3i+i^2 = 5+5i$, so the real part is 5.'),
    tf('c-ops', 2, 'The sum of two complex numbers is always a real number.', false, 'Only if the imaginary parts cancel, e.g. $(1+i)+(1-i)=2$.'),
    match('c-conj', 1, 'Match each number with its conjugate.', [['$3+4i$', '$3-4i$'], ['$-2i$', '$2i$'], ['$5$', '$5$'], ['$-1-i$', '$-1+i$']], 'Flip the sign of the imaginary part only.'),
    num('c-conj', 1, 'Find the modulus of $3+4i$.', 5, undefined, '$\\sqrt{9+16}=5$.'),
    num('c-conj', 2, 'Find $|{-5}+12i|$.', 13, undefined, '$\\sqrt{25+144}=\\sqrt{169}=13$.'),
    mcq('c-conj', 2, '$z\\bar z$ for $z=2-3i$ equals:', ['13', '$-5$', '$4+9i$', '$-13$'], 0, '$z\\bar z = a^2+b^2 = 4+9 = 13$.'),
    multi('c-conj', 3, 'Which statements are always true?', ['$z\\bar z$ is real', '$\\overline{z_1+z_2}=\\bar z_1+\\bar z_2$', '$|z_1z_2|=|z_1||z_2|$', '$\\bar z = z$'], [0, 1, 2], '$\\bar z=z$ only when $z$ is real.'),
    set('c-eq', 2, 'Solve $x^2 - 4x + 3 = 0$. Enter both real roots.', [1, 3], '$(x-1)(x-3)=0$.', { ph: 'e.g. 1, 3' }),
    mcq('c-eq', 2, 'The roots of $x^2+4=0$ are:', ['$\\pm 2$', '$\\pm 2i$', '$\\pm 4i$', '$2\\pm i$'], 1, '$x^2=-4$ so $x=\\pm 2i$.', { src: 'FBISE Mathematics HSSC-I pattern' }),
    steps('c-eq', 3, 'Solve $x^2 - 2x + 5 = 0$.', [
      step.num('Discriminant', 'Compute $D=b^2-4ac$.', -16, undefined, '$4-20=-16$.'),
      step.num('Imag part', '$\\sqrt{D}= i\\sqrt{16}=4i$. So $x = \\frac{2\\pm 4i}{2}$. What is the imaginary part of one root (positive)?', 2, undefined, '$4/2 = 2$.'),
      step.num('Real part', 'And the real part of the roots is…', 1, undefined, '$2/2=1$, so $x=1\\pm 2i$.'),
    ], 'Complex roots of real quadratics come in conjugate pairs.'),
    num('c-eq', 3, 'If $x+iy=(2+3i)(1-i)$ with real $x,y$, find $x+y$.', 6, undefined, '$(2+3i)(1-i)=2-2i+3i-3i^2=5+i$. So $x=5,y=1$ and $x+y=6$.'),
    num('c-polar', 1, 'Find $\\arg(1+i)$ in degrees.', 45, '°', '$\\tan\\theta=1$ and the point is in Q1, so $\\theta=45^\\circ$.'),
    num('c-polar', 2, 'Find $\\arg(-1+i)$ in degrees.', 135, '°', 'Point is in Q2: $180^\\circ-45^\\circ=135^\\circ$.'),
    mcq('c-polar', 2, 'In which quadrant is $-3-2i$?', ['I', 'II', 'III', 'IV'], 2, 'Both parts negative → quadrant III.'),
    sort('c-polar', 2, 'Sort each number by quadrant of the Argand plane.', ['Q1', 'Q2', 'Q3', 'Q4'], [['$2+i$', 0], ['$-2+i$', 1], ['$-2-i$', 2], ['$2-i$', 3]], 'Signs of (Re, Im): (+,+) Q1, (−,+) Q2, (−,−) Q3, (+,−) Q4.'),
    order('c-i', 2, 'Put the powers of $i$ in the order of the 4-cycle starting from $i^1$.', ['$i$', '$-1$', '$-i$', '$1$'], '$i^1=i,\\ i^2=-1,\\ i^3=-i,\\ i^4=1$.'),
    steps('c-polar', 4, 'Find the product $(1+i)(\\sqrt3+i)$ in polar form.', [
      step.num('Modulus 1', '$|1+i|=$?', Math.SQRT2, undefined, '$\\sqrt2\\approx1.414$.'),
      step.num('Modulus 2', '$|\\sqrt3+i|=$?', 2, undefined, '$\\sqrt{3+1}=2$.'),
      step.num('Modulus of product', 'Moduli multiply. $|z_1z_2|=$?', 2 * Math.SQRT2, undefined, '$\\sqrt2\\times2\\approx2.83$.'),
      step.num('Argument of product', 'Arguments add: $45^\\circ+30^\\circ=$?', 75, '°', 'The product has $\\arg=75^\\circ$.'),
    ], 'Multiply moduli, add arguments — polar form turns multiplication into addition.'),
    build('c-conj', 3, 'Build the formula for the modulus of $a+bi$.', ['|z|', '=', '\\sqrt{', 'a^2+b^2', '}', 'a+b'], [['|z|', '=', '\\sqrt{', 'a^2+b^2', '}']], 'Distance from origin on the Argand plane.', { extra: ['a+b'] }),
  ],
  generators: [
    gen('c-i', 1, (r) => { const n = r.int(5, 99); const rem = n % 4; const ans = ['1', 'i', '−1', '−i'][rem]; const opts = ['1', 'i', '−1', '−i'];
      return mcq('c-i', 1, `Evaluate $i^{${n}}$.`, opts, opts.indexOf(ans), `${n} = 4(${Math.floor(n / 4)}) + ${rem}, so $i^{${n}} = i^{${rem}} = ${ans.replace('−', '-')}$.`); }),
    gen('c-ops', 2, (r) => { const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), d = r.int(1, 6); const re = a * c - b * d, im = a * d + b * c;
      return num('c-ops', 2, `Multiply $(${a}+${b}i)(${c}+${d}i)$. Enter the **imaginary part** of the product.`, im, undefined, `$(${a}${c} - ${b}${d}) + (${a}${d}+${b}${c})i = ${re} + ${im}i$.`); }),
    gen('c-conj', 1, (r) => { const a = r.pick([3, 5, 8, 6, 9, 12, 20]); const [b, h] = ({ 3: [4, 5], 5: [12, 13], 8: [15, 17], 6: [8, 10], 9: [12, 15], 12: [16, 20], 20: [21, 29] } as Record<number, number[]>)[a];
      return num('c-conj', 1, `Find $|${a}+${b}i|$.`, h, undefined, `$\\sqrt{${a * a}+${b * b}}=\\sqrt{${h * h}}=${h}$.`); }),
    gen('c-ops', 3, (r) => { const a = r.int(1, 5), b = r.int(1, 5); const re = a * 1 + b * 1, den = 2; // (a+bi)/(1-i) = ((a-b)... computed below
      const nr = a - b, ni = a + b; // (a+bi)(1+i)=(a-b)+(a+b)i
      void re; return num('c-ops', 3, `Simplify $\\dfrac{${a}+${b}i}{1-i}$ and enter the **imaginary part**.`, ni / den, undefined, `Multiply by $(1+i)$: numerator $=${nr}+${ni}i$, denominator $=2$. Imaginary part $=${fx(ni / den)}$.`); }),
    gen('c-eq', 3, (r) => { const p = r.int(1, 6), q = r.int(2, 9); const c = p * p + q * q; // roots p ± qi : x^2 - 2p x + c
      return num('c-eq', 3, `The roots of $x^2 - ${2 * p}x + ${c} = 0$ are $p \\pm qi$ with $q>0$. Find $q$.`, q, undefined, `$D=${4 * p * p}-${4 * c}=${4 * p * p - 4 * c}$, so $q=\\sqrt{${-(4 * p * p - 4 * c)}}/2=${q}$.`); }),
    gen('c-polar', 2, (r) => { const k = r.int(1, 8); const t = r.pick([30, 45, 60]); const a = t === 45 ? k : t === 30 ? k * Math.sqrt(3) : k; const b = t === 45 ? k : t === 30 ? k : k * Math.sqrt(3);
      return num('c-polar', 2, `Find $\\arg(${fx(a, 3)} + ${fx(b, 3)}i)$ in degrees.`, t, '°', `$\\tan\\theta=b/a=${fx(b / a, 3)}$ ⇒ $\\theta=${t}^\\circ$.`, { abs: 0.5 }); }),
  ],
});
