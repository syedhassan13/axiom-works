import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, sort, build } from '../helpers';

export default defineChapter({
  id: 'mat-04', subject: 'math', num: 4, title: 'Sequences and Series', icon: '🪜',
  blurb: 'Arithmetic, geometric and harmonic sequences, their means and sums, and infinite geometric series.',
  boss: { name: 'The Infinite Serpent', emoji: '🐍', taunt: 'I never end… but can you sum me?' },
  topics: [
    { id: 't1', title: '4.1 Sequences', ref: 'Unit 4 §4.1' },
    { id: 't2', title: '4.2 Arithmetic sequence & series', ref: 'Unit 4 §4.2–4.3' },
    { id: 't3', title: '4.3 Geometric sequence & series', ref: 'Unit 4 §4.4–4.6' },
    { id: 't4', title: '4.4 Harmonic & miscellaneous series', ref: 'Unit 4 §4.7–4.9' },
  ],
  concepts: [
    { id: 'c-seq', topic: 't1', title: 'What is a sequence?', sim: 'sequence-lab',
      body: 'A **sequence** is a function from the natural numbers: $a_1,a_2,a_3,\\dots$ with general term $a_n$. A **series** is the sum of terms. A sequence can be defined by a formula (e.g. $a_n=n^2$) or recursively.' },
    { id: 'c-ap', topic: 't2', title: 'Arithmetic progression (AP)', formulas: ['f-apn', 'f-aps', 'f-am'], sim: 'sequence-lab',
      body: 'Consecutive terms differ by a **common difference** $d$: $a_n=a_1+(n-1)d$. The sum of the first $n$ terms is $S_n=\\tfrac n2[2a_1+(n-1)d]=\\tfrac n2(a_1+a_n)$. The **arithmetic mean** of $a,b$ is $\\dfrac{a+b}2$.' },
    { id: 'c-gp', topic: 't3', title: 'Geometric progression (GP)', formulas: ['f-gpn', 'f-gps', 'f-gm'], sim: 'sequence-lab',
      body: 'Consecutive terms have a common **ratio** $r$: $a_n=a_1r^{n-1}$ and $S_n=\\dfrac{a_1(r^n-1)}{r-1}$ ($r\\ne1$). The **geometric mean** of $a,b$ is $\\pm\\sqrt{ab}$.' },
    { id: 'c-inf', topic: 't3', title: 'Infinite geometric series', formulas: ['f-inf'], sim: 'sequence-lab',
      body: 'If $|r|<1$ the sum to infinity converges: $S_\\infty=\\dfrac{a_1}{1-r}$. If $|r|\\ge1$ it diverges. Recurring decimals like $0.\\overline3$ are infinite GPs.',
      mistakes: ['Using $S_\\infty$ when $|r|\\ge1$.'] },
    { id: 'c-hp', topic: 't4', title: 'Harmonic sequence and means', formulas: ['f-hm'], sim: 'sequence-lab',
      body: 'A sequence is **harmonic** if the reciprocals of its terms form an AP. The harmonic mean of $a,b$ is $H=\\dfrac{2ab}{a+b}$. For positive numbers $A\\ge G\\ge H$ and $G^2=AH$.' },
    { id: 'c-sig', topic: 't4', title: 'Sigma notation and special sums', formulas: ['f-nat'],
      body: '$\\sum_{k=1}^{n}k=\\dfrac{n(n+1)}2$, $\\sum k^2=\\dfrac{n(n+1)(2n+1)}6$, $\\sum k^3=\\left[\\dfrac{n(n+1)}2\\right]^2$.' },
  ],
  formulas: [
    { id: 'f-apn', name: 'nth term of AP', tex: 'a_n=a_1+(n-1)d' },
    { id: 'f-aps', name: 'Sum of AP', tex: 'S_n=\\frac n2[2a_1+(n-1)d]' },
    { id: 'f-am', name: 'Arithmetic mean', tex: 'A=\\frac{a+b}{2}' },
    { id: 'f-gpn', name: 'nth term of GP', tex: 'a_n=a_1r^{n-1}' },
    { id: 'f-gps', name: 'Sum of GP', tex: 'S_n=\\frac{a_1(r^n-1)}{r-1}' },
    { id: 'f-gm', name: 'Geometric mean', tex: 'G=\\sqrt{ab}' },
    { id: 'f-inf', name: 'Infinite GP', tex: 'S_\\infty=\\frac{a_1}{1-r},\\ |r|<1' },
    { id: 'f-hm', name: 'Harmonic mean', tex: 'H=\\frac{2ab}{a+b}' },
    { id: 'f-nat', name: 'Sum of first n naturals', tex: '\\sum_{k=1}^n k=\\frac{n(n+1)}{2}' },
  ],
  sims: ['sequence-lab'], games: [],
  past: 'FBISE emphasis: find the nth term / sum of an AP or GP, insert means, sum to infinity, recurring decimal as a fraction, relation between A, G and H.',
  questions: [
    mcq('c-seq', 1, 'The next term of $2, 6, 18, 54, \\dots$ is:', ['72', '108', '162', '216'], 2, 'Multiply by 3: $54\\times3=162$.'),
    num('c-seq', 1, 'If $a_n=n^2+1$, find $a_5$.', 26, undefined, '$25+1=26$.'),
    mcq('c-seq', 2, 'Which is a geometric sequence?', ['1, 4, 9, 16', '2, 4, 6, 8', '3, 6, 12, 24', '1, 2, 4, 7'], 2, 'Ratio 2 each time.'),
    num('c-ap', 1, 'Find the 10th term of the AP $3, 7, 11, \\dots$', 39, undefined, '$a_{10}=3+9\\cdot4=39$.'),
    num('c-ap', 2, 'Find $S_{20}$ of $5, 8, 11, \\dots$', 670, undefined, '$S_{20}=\\tfrac{20}2[2(5)+19(3)]=10[10+57]=670$.'),
    steps('c-ap', 3, 'An AP has $a_3=10$ and $a_7=22$. Find $a_{15}$.', [
      step.num('Common difference', '$a_7-a_3=4d$. So $d=$?', 3, undefined, '$12/4=3$.'),
      step.num('First term', '$a_1=a_3-2d=$?', 4, undefined, '$10-6=4$.'),
      step.num('a15', '$a_{15}=a_1+14d=$?', 46, undefined, '$4+42=46$.'),
    ], 'Two terms of an AP determine it completely.'),
    num('c-ap', 2, 'Find the arithmetic mean of 12 and 30.', 21, undefined, '$(12+30)/2=21$.'),
    fill('c-ap', 1, 'In an AP the difference between consecutive terms is called the ___.', [['common difference', 'difference', 'd']], 'Denoted by $d$.'),
    num('c-gp', 1, 'Find the 6th term of the GP $2, 6, 18, \\dots$', 486, undefined, '$2\\cdot3^5=486$.'),
    num('c-gp', 2, 'Find $S_5$ of the GP $1, 2, 4, \\dots$', 31, undefined, '$\\dfrac{2^5-1}{2-1}=31$.'),
    num('c-gp', 2, 'Find the positive geometric mean of 4 and 25.', 10, undefined, '$\\sqrt{100}=10$.'),
    steps('c-gp', 3, 'The 2nd term of a GP is 6 and the 5th is 162. Find the common ratio and first term.', [
      step.num('Ratio cubed', '$a_5/a_2=r^3=$?', 27, undefined, '$162/6=27$.'),
      step.num('r', '$r=$?', 3, undefined, '$\\sqrt[3]{27}=3$.'),
      step.num('a1', '$a_1=a_2/r=$?', 2, undefined, '$6/3=2$.'),
    ], 'Divide two terms to isolate a power of r.'),
    num('c-inf', 1, 'Find the sum to infinity of $1+\\tfrac12+\\tfrac14+\\cdots$', 2, undefined, '$\\dfrac{1}{1-\\frac12}=2$.'),
    num('c-inf', 2, 'Write $0.\\overline{3}$ as a fraction; enter its value in decimal rounded to 4 d.p.', 0.3333, undefined, '$\\dfrac{0.3}{1-0.1}=\\dfrac13$.', { abs: 0.0002 }),
    tf('c-inf', 2, 'The geometric series $1+2+4+8+\\cdots$ has a finite sum to infinity.', false, '$|r|=2\\ge1$: diverges.'),
    steps('c-inf', 3, 'Express $0.\\overline{27}$ as a fraction in lowest terms; find the denominator.', [
      step.num('First term', 'Write $0.27+0.0027+\\cdots$. First term $a=$?', 0.27, undefined, '$0.27$.'),
      step.num('Ratio', 'Common ratio $r=$?', 0.01, undefined, '$0.0027/0.27=0.01$.'),
      step.num('Denominator', '$S=\\dfrac{0.27}{0.99}=\\dfrac{27}{99}=\\dfrac{3}{11}$. The denominator is…', 11, undefined, 'Lowest terms $3/11$.'),
    ], 'Recurring decimals are infinite GPs.'),
    num('c-hp', 2, 'Find the harmonic mean of 3 and 6.', 4, undefined, '$\\dfrac{2\\cdot18}{9}=4$.'),
    mcq('c-hp', 2, 'For positive unequal numbers, which ordering is true?', ['$A<G<H$', '$A>G>H$', '$G>A>H$', '$H>A>G$'], 1, 'AM ≥ GM ≥ HM.'),
    mcq('c-hp', 3, 'If $1/a,1/b,1/c$ are in AP then $a,b,c$ are in:', ['AP', 'GP', 'HP', 'none'], 2, 'That is the definition of a harmonic progression.'),
    num('c-sig', 1, 'Compute $\\sum_{k=1}^{10}k$.', 55, undefined, '$10\\cdot11/2=55$.'),
    num('c-sig', 2, 'Compute $\\sum_{k=1}^{5}k^2$.', 55, undefined, '$1+4+9+16+25=55$.'),
    sort('c-seq', 2, 'Classify each sequence.', ['AP', 'GP', 'HP'], [['$2,5,8,11$', 0], ['$3,6,12,24$', 1], ['$1,\\tfrac12,\\tfrac13,\\tfrac14$', 2], ['$10,7,4,1$', 0], ['$81,27,9,3$', 1]], 'Check differences, ratios, or reciprocals.'),
    match('c-ap', 2, 'Match formula with name.', [['$a_1+(n-1)d$', 'nth term of AP'], ['$a_1r^{n-1}$', 'nth term of GP'], ['$\\dfrac{a}{1-r}$', 'infinite GP sum'], ['$\\dfrac{2ab}{a+b}$', 'harmonic mean']], 'Learn each formula\'s role.'),
    build('c-ap', 3, 'Build the sum of an AP.', ['S_n', '=', '\\frac n2', '[2a_1+(n-1)d]', '(a_1 d)'], [['S_n', '=', '\\frac n2', '[2a_1+(n-1)d]']], 'Half the count times the sum of first and last.', { extra: ['(a_1 d)'] }),
    steps('c-gp', 4, 'A ball dropped from 16 m rebounds to $\\tfrac34$ of its previous height each time. Total distance travelled before stopping (down + up)?', [
      step.num('Downward total', 'Downward distances form a GP: $16, 12, 9,\\dots$. Sum to infinity?', 64, 'm', '$16/(1-0.75)=64$.'),
      step.num('Upward total', 'Upward distances: $12, 9, \\dots$; sum?', 48, 'm', '$12/(1-0.75)=48$.'),
      step.num('Total', 'Add them.', 112, 'm', '$64+48=112$ m.'),
    ], 'Split into the downward and upward infinite GPs.'),
    order('c-ap', 2, 'Order the steps to find $S_n$ of an AP given $a_1$, $d$, $n$.', ['Identify $a_1$, $d$, $n$', 'Substitute into $S_n=\\tfrac n2[2a_1+(n-1)d]$', 'Simplify inside the bracket', 'Multiply by $n/2$'], 'Straight substitution.'),
  ],
  generators: [
    gen('c-ap', 1, (r) => { const a = r.int(1, 12), d = r.int(2, 9), n = r.int(5, 25); const v = a + (n - 1) * d;
      return num('c-ap', 1, `Find the ${n}th term of the AP ${a}, ${a + d}, ${a + 2 * d}, …`, v, undefined, `$a_{${n}}=${a}+${n - 1}\\cdot${d}=${v}$.`); }),
    gen('c-ap', 2, (r) => { const a = r.int(2, 10), d = r.int(1, 6), n = r.int(6, 30); const S = (n / 2) * (2 * a + (n - 1) * d);
      return num('c-ap', 2, `Find the sum of the first ${n} terms of the AP with first term ${a} and common difference ${d}.`, S, undefined, `$S_{${n}}=\\tfrac{${n}}2[${2 * a}+${(n - 1) * d}]=${S}$.`); }),
    gen('c-gp', 2, (r) => { const a = r.int(1, 5), q = r.pick([2, 3, 4]), n = r.int(4, 8); const v = a * q ** (n - 1);
      return num('c-gp', 2, `Find the ${n}th term of the GP ${a}, ${a * q}, ${a * q * q}, …`, v, undefined, `$a_n=${a}\\cdot${q}^{${n - 1}}=${v}$.`); }),
    gen('c-inf', 2, (r) => { const a = r.int(1, 12), den = r.pick([2, 3, 4, 5]); const s = a / (1 - 1 / den);
      return num('c-inf', 2, `Find the sum to infinity of the GP with first term ${a} and common ratio $\\frac1${den}$.`, s, undefined, `$S_\\infty=\\dfrac{${a}}{1-1/${den}}=${fx(s)}$.`); }),
    gen('c-hp', 2, (r) => { const a = r.int(2, 12), b = r.int(2, 12) + 13; const h = (2 * a * b) / (a + b);
      return num('c-hp', 2, `Find the harmonic mean of ${a} and ${b} (3 d.p.).`, h, undefined, `$H=\\dfrac{2(${a})(${b})}{${a + b}}=${fx(h, 3)}$.`, { abs: 0.002 }); }),
    gen('c-sig', 2, (r) => { const n = r.int(5, 20); const v = (n * (n + 1) * (2 * n + 1)) / 6;
      return num('c-sig', 2, `Find $\\sum_{k=1}^{${n}}k^2$.`, v, undefined, `$\\dfrac{n(n+1)(2n+1)}6=\\dfrac{${n}\\cdot${n + 1}\\cdot${2 * n + 1}}6=${v}$.`); }),
  ],
});
