import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, sort, build } from '../helpers';

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const P = (n: number, r: number) => fact(n) / fact(n - r);
const C = (n: number, r: number) => fact(n) / (fact(r) * fact(n - r));

export default defineChapter({
  id: 'mat-06', subject: 'math', num: 6, title: 'Permutation, Combination and Probability', icon: '🎰',
  blurb: 'Rule of product, factorials, permutations, combinations and basic probability.',
  boss: { name: 'The Dice Lord', emoji: '🎲', taunt: 'Order matters… or does it? Count carefully!' },
  topics: [
    { id: 't1', title: '6.1 Rule of product & factorials', ref: 'Unit 6 §6.1–6.2' },
    { id: 't2', title: '6.2 Permutations', ref: 'Unit 6 §6.3' },
    { id: 't3', title: '6.3 Combinations', ref: 'Unit 6 §6.4' },
    { id: 't4', title: '6.4 Probability', ref: 'Unit 6 §6.5' },
  ],
  concepts: [
    { id: 'c-rule', topic: 't1', title: 'Rule of product and factorial', formulas: ['f-fact'], sim: 'counting-lab',
      body: 'If one task can be done in $m$ ways and **then** another in $n$ ways, together they can be done in $m\\times n$ ways (rule of product). Rule of sum: *either/or* tasks add. $n!=n(n-1)\\cdots2\\cdot1$ and $0!=1$.' },
    { id: 'c-perm', topic: 't2', title: 'Permutations (order matters)', formulas: ['f-perm', 'f-rep'], sim: 'counting-lab',
      body: '${}^nP_r=\\dfrac{n!}{(n-r)!}$ counts ordered selections of $r$ from $n$ distinct objects. All $n$ objects: $n!$. If some objects repeat: $\\dfrac{n!}{n_1!\\,n_2!\\cdots}$. Circular arrangements of $n$ people: $(n-1)!$.',
      mistakes: ['Using a permutation when the problem asks only for a *group* or committee.'] },
    { id: 'c-comb', topic: 't3', title: 'Combinations (order does not matter)', formulas: ['f-comb', 'f-sym'], sim: 'counting-lab',
      body: '${}^nC_r=\\dfrac{n!}{r!(n-r)!}=\\dfrac{{}^nP_r}{r!}$. Symmetry: ${}^nC_r={}^nC_{n-r}$. Pascal: ${}^nC_r+{}^nC_{r-1}={}^{n+1}C_r$.' },
    { id: 'c-prob', topic: 't4', title: 'Probability', formulas: ['f-prob'], sim: 'counting-lab',
      body: 'For equally likely outcomes $P(E)=\\dfrac{n(E)}{n(S)}$. $0\\le P\\le1$, $P(E^c)=1-P(E)$, and $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$. For mutually exclusive events the last term is 0.' },
  ],
  formulas: [
    { id: 'f-fact', name: 'Factorial', tex: 'n!=n(n-1)(n-2)\\cdots1' },
    { id: 'f-perm', name: 'Permutation', tex: '{}^nP_r=\\frac{n!}{(n-r)!}' },
    { id: 'f-rep', name: 'Repeated objects', tex: '\\frac{n!}{n_1!\\,n_2!\\cdots n_k!}' },
    { id: 'f-comb', name: 'Combination', tex: '{}^nC_r=\\frac{n!}{r!(n-r)!}' },
    { id: 'f-sym', name: 'Symmetry', tex: '{}^nC_r={}^nC_{n-r}' },
    { id: 'f-prob', name: 'Probability', tex: 'P(E)=\\frac{n(E)}{n(S)}' },
  ],
  sims: ['counting-lab'], games: [],
  past: 'FBISE emphasis: arrangements of letters of a word (with repeated letters), committees (combinations), restrictions (always together / never together), probability with cards and dice.',
  questions: [
    num('c-rule', 1, 'How many outfits from 4 shirts and 3 trousers?', 12, undefined, 'Rule of product: $4\\times3=12$.'),
    num('c-rule', 1, 'Evaluate $5!$.', 120, undefined, '$5\\cdot4\\cdot3\\cdot2\\cdot1=120$.'),
    num('c-rule', 2, 'Evaluate $\\dfrac{8!}{6!}$.', 56, undefined, '$8\\cdot7=56$.'),
    tf('c-rule', 1, '$0! = 0$.', false, '$0!=1$ by definition (one way to arrange nothing).'),
    num('c-perm', 1, 'Find ${}^5P_2$.', 20, undefined, '$5\\cdot4=20$.'),
    num('c-perm', 2, 'In how many ways can the letters of the word MATH be arranged?', 24, undefined, '$4!=24$.'),
    steps('c-perm', 3, 'How many distinct arrangements of the letters of BALLOON?', [
      step.num('Total letters', 'BALLOON has how many letters?', 7, undefined, 'B-A-L-L-O-O-N.'),
      step.num('Repeats', 'L repeats twice and O twice. The denominator is $2!\\times2!=$?', 4, undefined, '$2\\cdot2=4$.'),
      step.num('Answer', '$\\dfrac{7!}{4}=$?', 1260, undefined, '$5040/4=1260$.'),
    ], 'Divide by the factorial of each repeat count.', { src: 'FBISE Mathematics HSSC-I pattern' }),
    num('c-perm', 3, 'In how many ways can 5 people sit around a circular table?', 24, undefined, '$(5-1)!=24$.'),
    mcq('c-perm', 2, 'How many 3-digit numbers can be formed from 1,2,3,4,5 without repetition?', ['10', '60', '125', '15'], 1, '${}^5P_3=60$.'),
    num('c-comb', 1, 'Find ${}^6C_2$.', 15, undefined, '$\\dfrac{6\\cdot5}{2}=15$.'),
    num('c-comb', 2, 'A committee of 3 is chosen from 8 people. How many ways?', 56, undefined, '${}^8C_3=56$.'),
    mcq('c-comb', 2, '${}^{10}C_7=$', ['${}^{10}C_3$', '${}^{10}C_4$', '${}^{10}P_3$', '$10!$'], 0, '${}^nC_r={}^nC_{n-r}$.'),
    steps('c-comb', 3, 'A committee of 2 men and 2 women is formed from 5 men and 4 women. Count the ways.', [
      step.num('Choose men', '${}^5C_2=$?', 10, undefined, '$5\\cdot4/2=10$.'),
      step.num('Choose women', '${}^4C_2=$?', 6, undefined, '$4\\cdot3/2=6$.'),
      step.num('Combine', 'Multiply.', 60, undefined, 'Rule of product: $10\\times6=60$.'),
    ], 'Independent choices multiply.'),
    mcq('c-comb', 1, 'For a *committee* you should use:', ['permutations', 'combinations', 'factorials only', 'neither'], 1, 'Order does not matter in a committee.'),
    num('c-prob', 1, 'A fair die is rolled. Find $P(\\text{even})$ as a decimal.', 0.5, undefined, '$3/6=0.5$.'),
    num('c-prob', 2, 'A card is drawn from a standard deck. Find $P(\\text{heart or king})$ (decimal, 4 d.p.).', 16 / 52, undefined, '$13+4-1=16$ ⇒ $16/52=0.3077$.', { abs: 0.0005 }),
    num('c-prob', 2, 'Two coins are tossed. Find $P(\\text{at least one head})$.', 0.75, undefined, '$1-P(TT)=1-\\tfrac14=0.75$.'),
    mcq('c-prob', 1, 'Which cannot be a probability?', ['0', '0.5', '1', '1.2'], 3, 'Probabilities lie in [0, 1].'),
    match('c-comb', 2, 'Match the value.', [['${}^5C_0$', '1'], ['${}^5C_1$', '5'], ['${}^5C_2$', '10'], ['${}^5C_5$', '1 (the whole set)']], '$^5C_0={}^5C_5=1$.'),
    sort('c-perm', 2, 'Does order matter?', ['Order matters', 'Order does not matter'], [['Forming a 4-digit PIN', 0], ['Choosing 3 pizza toppings', 1], ['Seating 5 people in a row', 0], ['Picking a committee of 4', 1]], 'Permutation vs combination.'),
    order('c-comb', 2, 'Order the steps to count a committee problem.', ['Decide order does not matter', 'Identify $n$ and $r$', 'Write ${}^nC_r$', 'Compute using factorials'], 'Combinations.'),
    build('c-comb', 3, 'Build the combination formula.', ['{}^nC_r', '=', '\\frac{n!}{r!(n-r)!}', '\\frac{n!}{(n-r)!}'], [['{}^nC_r', '=', '\\frac{n!}{r!(n-r)!}']], 'The extra $r!$ removes the orderings.', { extra: ['\\frac{n!}{(n-r)!}'] }),
    steps('c-perm', 4, 'How many arrangements of the letters of MISSISSIPPI?', [
      step.num('Letters', 'Total letters?', 11, undefined, 'M-I-S-S-I-S-S-I-P-P-I.'),
      step.num('Denominator', 'I×4, S×4, P×2 ⇒ $4!\\,4!\\,2!=$?', 1152, undefined, '$24\\cdot24\\cdot2=1152$.'),
      step.num('Result', '$11!/1152=$?', 34650, undefined, '$39916800/1152=34650$.'),
    ], 'A classic repeated-letters problem.'),
  ],
  generators: [
    gen('c-perm', 1, (r) => { const n = r.int(5, 10), k = r.int(2, 4); return num('c-perm', 1, `Find ${'${}^{'}${n}}P_{${k}}$.`, P(n, k), undefined, `$\\dfrac{${n}!}{${n - k}!}=${P(n, k)}$.`); }),
    gen('c-comb', 1, (r) => { const n = r.int(6, 14), k = r.int(2, 4); return num('c-comb', 1, `Find ${'${}^{'}${n}}C_{${k}}$.`, C(n, k), undefined, `$\\dfrac{${n}!}{${k}!\\,${n - k}!}=${C(n, k)}$.`); }),
    gen('c-comb', 2, (r) => { const m = r.int(4, 8), w = r.int(3, 7), a = r.int(2, 3), b = r.int(1, 3); const v = C(m, a) * C(w, b);
      return num('c-comb', 2, `From ${m} men and ${w} women, how many ways to form a team of ${a} men and ${b} women?`, v, undefined, `${'${}^{'}${m}}C_{${a}}\\times{}^{${w}}C_{${b}}=${C(m, a)}\\times${C(w, b)}=${v}$.`); }),
    gen('c-perm', 2, (r) => { const w = r.pick([['LEVEL', 5, 2 * 2], ['APPLE', 5, 2], ['TOOTH', 5, 4], ['BANANA', 6, 12], ['COOKIE', 6, 2]] as [string, number, number][]);
      return num('c-perm', 2, `How many distinct arrangements of the letters of ${w[0]}?`, fact(w[1]) / w[2], undefined, `$${w[1]}!/${w[2]}=${fact(w[1]) / w[2]}$.`); }),
    gen('c-prob', 2, (r) => { const k = r.int(1, 5); const t = r.pick([2, 3, 4]); // roll sum probability two dice
      const target = r.int(3, 11); let cnt = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === target) cnt++; void k; void t;
      return num('c-prob', 2, `Two fair dice are rolled. Find $P(\\text{sum}=${target})$ as a decimal (4 d.p.).`, cnt / 36, undefined, `${cnt} favourable of 36 ⇒ ${fx(cnt / 36, 4)}.`, { abs: 0.0005 }); }),
    gen('c-rule', 1, (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); return num('c-rule', 1, `A menu has ${a} starters, ${b} mains and ${c} desserts. How many 3-course meals are possible?`, a * b * c, undefined, `${a}×${b}×${c}=${a * b * c}.`); }),
  ],
});
void multi; void tf;
