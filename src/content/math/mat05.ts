import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, set, expr } from '../helpers';

// p(x) = coefficients high -> low
const evalP = (c: number[], x: number) => c.reduce((s, k) => s * x + k, 0);
const lin = (a: number) => (a === 0 ? 'x' : a > 0 ? `x-${a}` : `x+${-a}`);
const polyTex = (c: number[]) => c.map((k, i) => { const p = c.length - 1 - i; if (k === 0) return ''; const a = Math.abs(k); const co = a === 1 && p > 0 ? '' : String(a); const v = p === 0 ? '' : p === 1 ? 'x' : `x^{${p}}`; return `${k < 0 ? '-' : i === 0 ? '' : '+'}${co}${v}`; }).join('') || '0';

export default defineChapter({
  id: 'mat-05', subject: 'math', num: 5, title: 'Division of Polynomials', icon: '➗',
  blurb: 'Long and synthetic division, remainder theorem, factor theorem and rational roots.',
  boss: { name: 'Polynomial Hydra', emoji: '🐲', taunt: 'Cut one factor and two more grow back!' },
  topics: [
    { id: 't1', title: '5.1 Polynomials & division', ref: 'Unit 5 §5.1–5.2' },
    { id: 't2', title: '5.2 Remainder theorem', ref: 'Unit 5 §5.3' },
    { id: 't3', title: '5.3 Factor theorem & synthetic division', ref: 'Unit 5 §5.4–5.5' },
    { id: 't4', title: '5.4 Applications', ref: 'Unit 5 §5.6' },
  ],
  concepts: [
    { id: 'c-poly', topic: 't1', title: 'Polynomials and degree', sim: 'poly-lab',
      body: 'A polynomial $p(x)=a_nx^n+\\dots+a_1x+a_0$ has **degree** $n$ (highest power, $a_n\\ne0$). Division algorithm: $p(x)=d(x)q(x)+r(x)$ with $\\deg r<\\deg d$.' },
    { id: 'c-rem', topic: 't2', title: 'Remainder theorem', formulas: ['f-rem'], sim: 'poly-lab',
      body: 'When $p(x)$ is divided by $(x-a)$ the **remainder is $p(a)$**. For $(ax-b)$ the remainder is $p(b/a)$. No long division needed!' },
    { id: 'c-fac', topic: 't3', title: 'Factor theorem', formulas: ['f-fac'], sim: 'poly-lab',
      body: '$(x-a)$ is a **factor** of $p(x)$ if and only if $p(a)=0$. So to factorise a cubic, hunt for an integer root among the divisors of the constant term, then divide.' },
    { id: 'c-syn', topic: 't3', title: 'Synthetic division', sim: 'poly-lab',
      body: 'Write the coefficients, bring down the first, multiply by $a$, add to the next, and repeat. The last number is the **remainder**; the others are the quotient coefficients.',
      mistakes: ['Forgetting zero coefficients for missing powers, e.g. $x^3+1$ is $1,0,0,1$.'] },
    { id: 'c-rat', topic: 't4', title: 'Rational root & finding unknowns', formulas: ['f-rat'],
      body: 'Possible rational roots of $a_nx^n+\\dots+a_0$ are $\\pm p/q$ with $p\\mid a_0$ and $q\\mid a_n$. Use the factor or remainder theorem to find an unknown coefficient.' },
  ],
  formulas: [
    { id: 'f-rem', name: 'Remainder theorem', tex: 'p(x)\\div(x-a)\\Rightarrow R=p(a)' },
    { id: 'f-fac', name: 'Factor theorem', tex: '(x-a)\\mid p(x)\\iff p(a)=0' },
    { id: 'f-rat', name: 'Rational root test', tex: 'x=\\pm\\frac pq,\\ p\\mid a_0,\\ q\\mid a_n' },
  ],
  sims: ['poly-lab'], games: [],
  past: 'FBISE emphasis: find the remainder when p(x) is divided by a linear factor, show (x−a) is a factor, find k so that a given factor divides, use synthetic division.',
  questions: [
    num('c-poly', 1, 'What is the degree of $3x^4-2x^2+7$?', 4, undefined, 'The highest power of $x$ is 4.'),
    mcq('c-poly', 1, 'In $p(x)=d(x)q(x)+r(x)$ the degree of $r(x)$ is:', ['equal to $d$', 'greater than $d$', 'less than $d$', 'always 0'], 2, 'The remainder has smaller degree than the divisor.'),
    num('c-rem', 1, 'Find the remainder when $x^2+3x+1$ is divided by $x-2$.', 11, undefined, '$p(2)=4+6+1=11$.'),
    num('c-rem', 2, 'Find the remainder when $2x^3-x+4$ is divided by $x+1$.', 3, undefined, '$p(-1)=-2+1+4=3$.'),
    num('c-rem', 2, 'Remainder when $x^3-6x^2+11x-6$ is divided by $x-3$?', 0, undefined, '$27-54+33-6=0$ — so $x-3$ is a factor!'),
    mcq('c-rem', 2, 'The remainder when $p(x)$ is divided by $(2x-1)$ is:', ['$p(2)$', '$p(1/2)$', '$p(-1/2)$', '$p(1)$'], 1, 'Root of $2x-1=0$ is $x=1/2$.'),
    tf('c-rem', 1, 'If $p(3)=0$ then $(x-3)$ divides $p(x)$ exactly.', true, 'Remainder is $p(3)=0$.'),
    steps('c-fac', 3, 'Show $(x-2)$ is a factor of $x^3-2x^2-5x+10$ and find the quadratic factor.', [
      step.num('Evaluate p(2)', '$p(2)=8-8-10+10=$?', 0, undefined, 'Zero remainder ⇒ factor.'),
      step.num('Quadratic coefficient of x', 'Dividing: $x^3-2x^2-5x+10=(x-2)(x^2+bx+c)$. Matching the $x$ coefficient gives $c-2b=-5$ and $b-2=-2$ so $b=0$. Find $c$.', -5, undefined, '$c-2b=-5$ with $b=0$ ⇒ $c=-5$. Quotient $x^2-5$.'),
    ], 'Use the factor theorem, then divide.'),
    num('c-fac', 2, 'Find $k$ so that $(x-1)$ is a factor of $x^3+kx-5$.', 4, undefined, '$p(1)=1+k-5=0$ ⇒ $k=4$.'),
    num('c-fac', 2, 'If $(x+2)$ is a factor of $x^2+kx+6$, find $k$.', 5, undefined, '$p(-2)=4-2k+6=0$ ⇒ $k=5$.'),
    set('c-fac', 3, 'Find all roots of $x^3-6x^2+11x-6=0$.', [1, 2, 3], '$(x-1)(x-2)(x-3)$ — roots are 1, 2, 3.', { ph: 'e.g. 1, 2, 3' }),
    expr('c-fac', 3, 'Factorise: find the quotient when $x^3-1$ is divided by $x-1$.', 'x^2+x+1', 'Synthetic division of $1,0,0,-1$ by 1 gives $1,1,1$ remainder 0.'),
    steps('c-syn', 2, 'Divide $x^3-4x^2+x+6$ by $x-3$ synthetically.', [
      step.num('Bring down', 'Coefficients 1, −4, 1, 6. Bring down 1; multiply by 3 and add to −4. Next number?', -1, undefined, '$-4+3=-1$.'),
      step.num('Continue', 'Multiply −1 by 3, add to 1.', -2, undefined, '$1-3=-2$.'),
      step.num('Remainder', 'Multiply −2 by 3, add to 6: the remainder.', 0, undefined, '$6-6=0$. Quotient: $x^2-x-2$.'),
    ], 'Synthetic division is quicker than long division.'),
    fill('c-syn', 1, 'In synthetic division by $(x-a)$ we multiply each number by ___.', [['a']], 'The root $a$.'),
    mcq('c-syn', 2, 'To divide $x^3+1$ synthetically by $x+1$ the coefficient list is:', ['1, 1', '1, 0, 0, 1', '1, 0, 1', '1, 0, 0, −1'], 1, 'Missing powers need zero placeholders; and the root is −1.'),
    set('c-rat', 2, 'List the integer roots of $x^2-5x+6=0$.', [2, 3], '$(x-2)(x-3)=0$.'),
    mcq('c-rat', 2, 'A possible rational root of $2x^3+3x-4$ is:', ['$\\tfrac12$', '$\\tfrac32$', '$\\tfrac13$', '$\\tfrac14$'], 0, 'Numerator divides 4 (±1,2,4) and denominator divides 2 (1,2): $\\pm1/2$ is valid; 3/2 and 1/3 are not.'),
    match('c-rem', 2, 'Match the divisor with the number to substitute.', [['$x-4$', '4'], ['$x+4$', '−4'], ['$2x-4$', '2'], ['$3x+6$', '−2']], 'Solve divisor $=0$.'),
    order('c-fac', 2, 'Order the steps to factorise a cubic.', ['Test integer values for $p(a)=0$', 'Found root $a$ ⇒ $(x-a)$ is a factor', 'Divide to get a quadratic', 'Factorise the quadratic'], 'Factor theorem + division.'),
    steps('c-rat', 4, 'When $x^3+ax^2+bx-6$ is divided by $(x-1)$ and by $(x-2)$ the remainders are $-4$ and $0$. Find $a+b$.', [
      step.num('Equation 1', '$p(1)=1+a+b-6=-4$ ⇒ $a+b=$?', 1, undefined, '$a+b=1$.'),
      step.num('Equation 2', '$p(2)=8+4a+2b-6=0$ ⇒ $2a+b=$?', -1, undefined, '$4a+2b=-2$ ⇒ $2a+b=-1$.'),
      step.num('Solve a', 'Subtract: $a=$?', -2, undefined, '$(2a+b)-(a+b)=-2$.'),
      step.num('a + b', 'Therefore $a+b=$?', 1, undefined, 'Equation 1 already says $a+b=1$ (and $b=3$).'),
    ], 'Each remainder condition gives one equation.'),
    tf('c-fac', 2, 'If $p(-2)=0$ then $(x+2)$ is a factor of $p(x)$.', true, 'Factor theorem: $(x-a)$ with $a=-2$ is $(x+2)$.'),
  ],
  generators: [
    gen('c-rem', 1, (r) => { const c = [r.int(1, 3), r.int(-5, 5), r.int(-5, 5), r.int(-8, 8)], a = r.int(-3, 4); const v = evalP(c, a);
      return num('c-rem', 1, `Find the remainder when $${polyTex(c)}$ is divided by $${lin(a)}$.`, v, undefined, `$p(${a})=${v}$.`); }),
    gen('c-fac', 2, (r) => { const a = r.int(-4, 4) || 2, k = r.int(1, 6); const c0 = -(a ** 3) - k * a; // p(x)=x^3 + k x + c0 with p(a)=0
      return num('c-fac', 2, `If $(${lin(a)})$ is a factor of $x^3+${k}x+c$, find $c$.`, c0, undefined, `$p(${a})=${a ** 3}+${k * a}+c=0$ ⇒ $c=${c0}$.`); }),
    gen('c-rem', 2, (r) => { const a = r.int(1, 5), b = r.int(1, 5), c = r.int(1, 9), x0 = r.int(-3, 3);
      return num('c-rem', 2, `Find the remainder when $${a}x^2+${b}x+${c}$ is divided by $(${lin(x0)})$.`, a * x0 * x0 + b * x0 + c, undefined, `$p(${x0})=${a * x0 * x0 + b * x0 + c}$.`); }),
    gen('c-syn', 3, (r) => { const a = r.int(-3, 3) || 1, q = [1, r.int(-4, 4), r.int(-5, 5)]; const rem = r.int(-4, 4); // p = (x-a)(q) + rem
      const c = [q[0], q[1] - a * q[0], q[2] - a * q[1], rem - a * q[2]]; const v = evalP(c, a);
      return num('c-syn', 3, `Using synthetic division, find the remainder of $${polyTex(c)}$ ÷ $(${lin(a)})$.`, v, undefined, `Synthetic division with $a=${a}$ gives remainder $${v}$ (equals $p(${a})$).`); }),
    gen('c-rat', 3, (r) => { const a = r.int(1, 4), b = r.int(1, 4); // roots a, b => x^2 - (a+b)x + ab
      return num('c-rat', 3, `The roots of $x^2-${a + b}x+${a * b}=0$ are integers. Find the larger root.`, Math.max(a, b), undefined, `Factorise: $(x-${a})(x-${b})$.`); }),
  ],
});
void fx; void multi;
