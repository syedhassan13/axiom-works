import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, expr, build } from '../helpers';

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n: number, r: number) => fact(n) / (fact(r) * fact(n - r));

export default defineChapter({
  id: 'mat-07', subject: 'math', num: 7, title: 'Mathematical Induction and Binomial Theorem', icon: '🔺',
  blurb: 'Proof by induction, Pascal\'s triangle, the binomial theorem and general term.',
  boss: { name: 'Domino Dynast', emoji: '🁢', taunt: 'Knock down the first… and I\'ll show you the rest!' },
  topics: [
    { id: 't1', title: '7.1 Mathematical induction', ref: 'Unit 7 §7.1' },
    { id: 't2', title: '7.2 Binomial theorem (positive integer n)', ref: 'Unit 7 §7.2' },
    { id: 't3', title: '7.3 General term & binomial series', ref: 'Unit 7 §7.3' },
  ],
  concepts: [
    { id: 'c-ind', topic: 't1', title: 'Principle of mathematical induction', sim: 'pascal-lab',
      body: 'To prove $P(n)$ for all $n\\ge1$: **(1) Base case** — show $P(1)$ is true. **(2) Inductive step** — assume $P(k)$ is true (the *hypothesis*) and prove $P(k+1)$. Then $P(n)$ holds for all natural $n$, like toppling dominoes.',
      mistakes: ['Skipping the base case, or "proving" $P(k+1)$ without using $P(k)$.'] },
    { id: 'c-pas', topic: 't2', title: 'Pascal\'s triangle', sim: 'pascal-lab',
      body: 'Row $n$ of Pascal\'s triangle lists the coefficients of $(a+b)^n$: each entry is the sum of the two above it, ${}^nC_r={}^{n-1}C_{r-1}+{}^{n-1}C_r$. Row sums are $2^n$.' },
    { id: 'c-bin', topic: 't2', title: 'Binomial theorem', formulas: ['f-bin'], sim: 'pascal-lab',
      body: '$(a+b)^n=\\sum_{r=0}^{n}{}^nC_r\\,a^{n-r}b^r$ with $n+1$ terms. The coefficients are symmetric. For $(a-b)^n$ the signs alternate.' },
    { id: 'c-gen', topic: 't3', title: 'General term and middle term', formulas: ['f-gen'], sim: 'pascal-lab',
      body: 'The general term is $T_{r+1}={}^nC_r\\,a^{n-r}b^r$. If $n$ is even there is one middle term, $T_{n/2+1}$; if $n$ is odd, two middle terms. To find the term containing a given power of $x$, solve for $r$.' },
    { id: 'c-ser', topic: 't3', title: 'Binomial series for any index', formulas: ['f-ser'],
      body: 'For $|x|<1$ and any rational $n$: $(1+x)^n=1+nx+\\dfrac{n(n-1)}{2!}x^2+\\dfrac{n(n-1)(n-2)}{3!}x^3+\\cdots$. Used to approximate e.g. $\\sqrt{1.02}$.' },
  ],
  formulas: [
    { id: 'f-bin', name: 'Binomial theorem', tex: '(a+b)^n=\\sum_{r=0}^n{}^nC_r\\,a^{n-r}b^r' },
    { id: 'f-gen', name: 'General term', tex: 'T_{r+1}={}^nC_r\\,a^{n-r}b^r' },
    { id: 'f-ser', name: 'Binomial series', tex: '(1+x)^n=1+nx+\\frac{n(n-1)}{2!}x^2+\\cdots,\\ |x|<1' },
  ],
  sims: ['pascal-lab'], games: [],
  past: 'FBISE emphasis: prove a summation formula or divisibility statement by induction, expand (a+b)^n, find a specified term, the term independent of x, and approximate roots with the binomial series.',
  questions: [
    mcq('c-ind', 1, 'The first step of a proof by induction is to:', ['assume $P(k)$', 'verify the base case', 'prove $P(k+1)$', 'conclude'], 1, 'Base case first.'),
    tf('c-ind', 1, 'In the inductive step we assume $P(k)$ is true to prove $P(k+1)$.', true, 'That is the inductive hypothesis.'),
    order('c-ind', 2, 'Order the structure of an induction proof.', ['Check $P(1)$', 'Assume $P(k)$', 'Prove $P(k+1)$ using $P(k)$', 'Conclude $P(n)$ for all $n$'], 'Base, hypothesis, step, conclusion.'),
    steps('c-ind', 3, 'Prove $1+2+\\dots+n=\\tfrac{n(n+1)}2$. Complete the inductive step.', [
      step.num('Base case', 'For $n=1$ the right side gives…', 1, undefined, '$1\\cdot2/2=1$ ✓.'),
      step.choice('Hypothesis', 'Assuming $P(k)$, we add $(k+1)$ to both sides. Left side becomes…', ['$\\tfrac{k(k+1)}2+(k+1)$', '$\\tfrac{k(k+1)}2$', '$k+1$'], 0, 'Add the next term.'),
      step.num('Simplify', '$\\tfrac{k(k+1)}2+(k+1)=\\tfrac{(k+1)(k+2)}2$. At $k=3$, the value is…', 10, undefined, '$4\\cdot5/2=10$ ✓ matches $P(4)$.'),
    ], 'The result has the same form with $k+1$ in place of $n$.'),
    num('c-ind', 2, 'Show that $4^n-1$ is divisible by 3. What is the remainder when $4^1-1$ is divided by 3?', 0, undefined, '$4-1=3$ — divisible, so the base case holds.'),
    num('c-pas', 1, 'What is the sum of the entries in row $n=4$ of Pascal\'s triangle ($1,4,6,4,1$)?', 16, undefined, '$2^4=16$.'),
    mcq('c-pas', 1, 'The row of Pascal\'s triangle for $(a+b)^3$ is:', ['1 2 1', '1 3 3 1', '1 4 6 4 1', '1 3 1'], 1, 'Coefficients: 1, 3, 3, 1.'),
    num('c-pas', 2, 'Find ${}^7C_3$.', 35, undefined, '${}^7C_3=\\dfrac{7\\cdot6\\cdot5}{6}=35$.'),
    expr('c-bin', 2, 'Expand $(x+1)^3$.', 'x^3+3x^2+3x+1', 'Coefficients 1,3,3,1.'),
    expr('c-bin', 3, 'Expand $(x-2)^3$.', 'x^3-6x^2+12x-8', '$x^3-3x^2(2)+3x(4)-8$.'),
    num('c-bin', 1, 'How many terms are in the expansion of $(a+b)^9$?', 10, undefined, '$n+1=10$.'),
    num('c-bin', 2, 'Find the coefficient of $x^2$ in $(1+x)^6$.', 15, undefined, '${}^6C_2=15$.'),
    num('c-gen', 2, 'Find the 4th term coefficient of $(1+x)^7$.', 35, undefined, '$T_4={}^7C_3x^3$, coefficient 35.'),
    steps('c-gen', 3, 'Find the term independent of $x$ in $\\left(x+\\dfrac1x\\right)^{6}$.', [
      step.num('General term', '$T_{r+1}={}^6C_r\\,x^{6-r}x^{-r}=\\,{}^6C_rx^{6-2r}$. For $x^0$ set $6-2r=0$; $r=$?', 3, undefined, '$r=3$.'),
      step.num('Value', 'The coefficient is ${}^6C_3=$?', 20, undefined, '$20$.'),
    ], 'Set the exponent of $x$ equal to zero.', { src: 'FBISE Mathematics HSSC-I pattern' }),
    mcq('c-gen', 2, 'In the expansion of $(a+b)^{10}$ the middle term is:', ['$T_5$', '$T_6$', '$T_{10}$', '$T_{11}$'], 1, '$n/2+1=6$.'),
    mcq('c-gen', 2, 'How many middle terms does $(a+b)^9$ have?', ['1', '2', '3', '0'], 1, 'For odd $n$ there are two middle terms ($T_5$ and $T_6$).'),
    num('c-ser', 3, 'Using $(1+x)^{1/2}\\approx1+\\tfrac x2$, estimate $\\sqrt{1.04}$.', 1.02, undefined, '$1+0.04/2=1.02$.', { abs: 0.0005 }),
    num('c-ser', 3, 'Using the binomial series, the coefficient of $x^2$ in $(1+x)^{-1}$ is…', 1, undefined, '$\\dfrac{(-1)(-2)}{2!}=1$.'),
    fill('c-ser', 2, 'The binomial series $(1+x)^n$ for non-integer $n$ converges when $|x|$ is ___ 1.', [['less than', '<', 'less']], 'Need $|x|<1$.'),
    match('c-bin', 2, 'Match the item.', [['${}^nC_0$', '1'], ['${}^nC_1$', '$n$'], ['${}^nC_2$', '$\\dfrac{n(n-1)}2$'], ['${}^nC_n$', 'also 1 (end term)']], 'Edge coefficients are 1.'),
    build('c-gen', 3, 'Build the general term.', ['T_{r+1}', '=', '{}^nC_r', 'a^{n-r}b^r', 'a^rb^{n-r}'], [['T_{r+1}', '=', '{}^nC_r', 'a^{n-r}b^r']], '$a$ falls and $b$ rises.', { extra: ['a^rb^{n-r}'] }),
    steps('c-bin', 4, 'If the coefficients of the 5th and 6th terms of $(1+x)^n$ are equal, find $n$.', [
      step.choice('Set up', '${}^nC_4$ and ${}^nC_5$ equal means (by symmetry) that $4+5$ equals…', ['$n$', '$n+1$', '$2n$'], 0, '${}^nC_r={}^nC_{n-r}$ ⇒ $n=4+5=9$.'),
      step.num('Answer', '$n=$?', 9, undefined, '$9$.'),
    ], 'Use the symmetry of binomial coefficients.'),
  ],
  generators: [
    gen('c-pas', 1, (r) => { const n = r.int(5, 12), k = r.int(2, 4); return num('c-pas', 1, `Find ${'${}^{'}${n}}C_{${k}}$.`, C(n, k), undefined, `$${C(n, k)}$.`); }),
    gen('c-bin', 2, (r) => { const n = r.int(4, 10), k = r.int(2, 3); const m = r.int(2, 3); const v = C(n, k) * m ** k;
      return num('c-bin', 2, `Find the coefficient of $x^{${k}}$ in $(1+${m}x)^{${n}}$.`, v, undefined, `${'${}^{'}${n}}C_{${k}}\\cdot${m}^{${k}}=${C(n, k)}\\cdot${m ** k}=${v}$.`); }),
    gen('c-gen', 2, (r) => { const n = r.int(5, 11), t = r.int(2, 5); return num('c-gen', 2, `Find the coefficient of the ${t}th term in the expansion of $(1+x)^{${n}}$.`, C(n, t - 1), undefined, `$T_{${t}}={}^{${n}}C_{${t - 1}}x^{${t - 1}}$ ⇒ ${C(n, t - 1)}.`); }),
    gen('c-ind', 2, (r) => { const n = r.int(3, 15); const s = (n * (n + 1)) / 2; return num('c-ind', 2, `Using the proven formula $\\sum_{k=1}^{n}k=\\tfrac{n(n+1)}2$, find the sum $1+2+\\dots+${n}$.`, s, undefined, `${n}·${n + 1}/2 = ${s}.`); }),
    gen('c-ser', 3, (r) => { const k = r.int(1, 8); const x = k / 100; return num('c-ser', 3, `Estimate $\\sqrt{1+${fx(x, 2)}}$ using $1+\\tfrac x2$ (3 d.p.).`, 1 + x / 2, undefined, `$1+${fx(x / 2, 3)}=${fx(1 + x / 2, 3)}$.`, { abs: 0.0006 }); }),
    gen('c-gen', 3, (r) => { const n = r.pick([4, 6, 8, 10, 12]); const rr = n / 2; return num('c-gen', 3, `Find the term independent of $x$ in $\\left(x+\\tfrac1x\\right)^{${n}}$.`, C(n, rr), undefined, `$r=${rr}$ ⇒ ${'${}^{'}${n}}C_{${rr}}=${C(n, rr)}$.`); }),
  ],
});
void multi; void tf; void mcq;
