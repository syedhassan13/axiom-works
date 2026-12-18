import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, sort, predict, code } from '../helpers';

const bubblePasses = (a: number[]) => { const x = [...a]; let swaps = 0; for (let i = 0; i < x.length - 1; i++) for (let j = 0; j < x.length - 1 - i; j++) if (x[j] > x[j + 1]) { [x[j], x[j + 1]] = [x[j + 1], x[j]]; swaps++; } return swaps; };
const binSteps = (n: number, t: number) => { let lo = 0, hi = n - 1, c = 0; while (lo <= hi) { const m = (lo + hi) >> 1; c++; if (m === t) return c; if (m < t) lo = m + 1; else hi = m - 1; } return c; };

export default defineChapter({
  id: 'cs-02', subject: 'cs', num: 2, title: 'Computational Thinking and Algorithms', icon: '🧩',
  blurb: 'Decomposition, abstraction, flowcharts, pseudocode, searching and sorting algorithms.',
  boss: { name: 'The Logic Labyrinth', emoji: '🌀', taunt: 'Find your way out — in the fewest steps!' },
  topics: [
    { id: 't1', title: '2.1 Computational artifacts & thinking', ref: 'Unit 2 §2.1' },
    { id: 't2', title: '2.2 Searching algorithms', ref: 'Unit 2 §2.2' },
    { id: 't3', title: '2.3 Sorting algorithms', ref: 'Unit 2 §2.2' },
  ],
  concepts: [
    { id: 'c-ct', topic: 't1', title: 'The four pillars of computational thinking', sim: 'code-lab',
      body: '- **Decomposition** — break a big problem into smaller parts.\n- **Pattern recognition** — spot similarities and repeats.\n- **Abstraction** — ignore irrelevant detail, keep what matters.\n- **Algorithm design** — write clear step-by-step instructions.\n\nAn **algorithm** is a finite, ordered, unambiguous list of steps that solves a problem.' },
    { id: 'c-rep', topic: 't1', title: 'Flowcharts and pseudocode', sim: 'code-lab',
      body: 'Flowchart symbols: **oval** = start/stop, **rectangle** = process, **parallelogram** = input/output, **diamond** = decision (yes/no). Pseudocode uses plain words such as `INPUT`, `IF … THEN … ELSE`, `WHILE`, `FOR`, `OUTPUT`. A good algorithm has sequence, selection (decisions) and iteration (loops).' },
    { id: 'c-lin', topic: 't2', title: 'Linear search', sim: 'search-viz',
      body: 'Check each element in turn until the target is found or the list ends. Works on **any** list, but in the worst case needs $n$ comparisons.' },
    { id: 'c-bin', topic: 't2', title: 'Binary search', formulas: ['f-log'], sim: 'search-viz',
      body: 'Requires a **sorted** list. Compare with the middle element; discard the half that cannot contain the target; repeat. Needs at most $\\lceil\\log_2 n\\rceil+1$ comparisons — far faster than linear search for large $n$.',
      mistakes: ['Using binary search on an unsorted list.'] },
    { id: 'c-sort', topic: 't3', title: 'Bubble, selection and insertion sort', sim: 'sort-viz',
      body: '**Bubble sort** repeatedly swaps adjacent out-of-order pairs; after each pass the largest unsorted item "bubbles" to the end. **Selection sort** finds the smallest remaining item and places it at the front. **Insertion sort** takes each item and inserts it into its place in the sorted part. All take about $n^2$ steps for $n$ items; they are simple but slow for large lists.' },
  ],
  formulas: [{ id: 'f-log', name: 'Binary search bound', tex: '\\text{comparisons}\\le\\lceil\\log_2 n\\rceil+1' }],
  sims: ['search-viz', 'sort-viz', 'code-lab'], games: [],
  past: 'FBISE emphasis: draw a flowchart / write pseudocode for a simple task, trace bubble sort passes, explain linear vs binary search, define algorithm and its properties.',
  questions: [
    match('c-ct', 1, 'Match the pillar to its meaning.', [['Decomposition', 'break a problem into parts'], ['Abstraction', 'hide irrelevant detail'], ['Pattern recognition', 'find similarities'], ['Algorithm design', 'step-by-step instructions']], 'The four pillars.'),
    mcq('c-ct', 1, 'Which is NOT a property of a good algorithm?', ['finite', 'unambiguous', 'infinite loop', 'ordered steps'], 2, 'An algorithm must terminate.'),
    sort('c-ct', 2, 'Which pillar is each action?', ['Decomposition', 'Abstraction', 'Pattern recognition'], [['Split a game into menu, levels and scoring', 0], ['Ignore the colour of a map when finding distance', 1], ['Notice every level uses the same enemy movement', 2], ['Break an essay into introduction, body and conclusion', 0]], 'Match action to pillar.'),
    mcq('c-rep', 1, 'In a flowchart a decision is shown by a:', ['rectangle', 'oval', 'diamond', 'parallelogram'], 2, 'Diamond = yes/no decision.'),
    match('c-rep', 1, 'Match the flowchart symbol.', [['Oval', 'start / end'], ['Rectangle', 'process'], ['Parallelogram', 'input / output'], ['Diamond', 'decision']], 'Standard symbols.'),
    order('c-rep', 2, 'Arrange the pseudocode to output the larger of two numbers.', ['INPUT a, b', 'IF a > b THEN', 'OUTPUT a', 'ELSE OUTPUT b'], 'Sequence then selection.'),
    predict('c-rep', 2, 'What does this algorithm print?', 'total = 0\nfor i in range(1, 6):\n    total = total + i\nprint(total)', '15', '1+2+3+4+5 = 15.'),
    num('c-lin', 1, 'How many comparisons does linear search need to find 9 in [4, 7, 9, 12]?', 3, undefined, 'It checks 4, 7, then 9.'),
    num('c-lin', 2, 'Worst case: how many comparisons does linear search need on a list of 100 items?', 100, undefined, 'The target is last (or absent).'),
    tf('c-lin', 2, 'Linear search requires the list to be sorted.', false, 'It works on any list.'),
    mcq('c-bin', 1, 'Binary search requires the list to be:', ['unsorted', 'sorted', 'numeric only', 'short'], 1, 'The halving logic needs order.'),
    num('c-bin', 2, 'About how many comparisons (maximum) does binary search need for 1000 items? (⌈log₂1000⌉ + 1)', 11, undefined, '$\\log_21000\\approx9.97$ ⇒ 10, +1 = 11.', { abs: 1 }),
    steps('c-bin', 3, 'Search for 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91] with binary search (indices 0–9).', [
      step.num('Middle 1', 'First middle index = ⌊(0+9)/2⌋ = ?', 4, undefined, 'Index 4 holds 16.'),
      step.choice('Decision', '23 > 16, so we search the…', ['left half', 'right half', 'stop'], 1, 'Discard indices 0–4.'),
      step.num('Middle 2', 'New range 5–9: middle index?', 7, undefined, '⌊(5+9)/2⌋ = 7, which holds 56.'),
      step.num('Found at', 'After searching 5–6, the target 23 is at index…', 5, undefined, 'Index 5.'),
    ], 'Each step halves the search space.'),
    predict('c-bin', 3, 'What does this binary search print?', 'data = [1, 3, 5, 7, 9, 11]\nlo = 0\nhi = len(data) - 1\ntarget = 7\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if data[mid] == target:\n        print(mid)\n        break\n    elif data[mid] < target:\n        lo = mid + 1\n    else:\n        hi = mid - 1', '3', 'mid=2 (5) → lo=3; mid=4 (9) → hi=3; mid=3 (7) → found at index 3.'),
    steps('c-sort', 3, 'Trace the first pass of bubble sort on [5, 1, 4, 2].', [
      step.num('Compare 5 and 1', 'After swapping, the first element is?', 1, undefined, '[1, 5, 4, 2].'),
      step.num('Compare 5 and 4', 'After swapping, the second element is?', 4, undefined, '[1, 4, 5, 2].'),
      step.num('Compare 5 and 2', 'After the first pass, the last element is?', 5, undefined, '[1, 4, 2, 5] — the largest bubbled to the end.'),
    ], 'One pass places the largest item at the end.'),
    mcq('c-sort', 2, 'Which sort repeatedly selects the smallest remaining element?', ['Bubble', 'Selection', 'Insertion', 'Binary'], 1, 'Selection sort.'),
    mcq('c-sort', 2, 'A bubble sort pass on an already sorted list performs how many swaps?', ['n', '0', 'n²', '1'], 1, 'No pair is out of order.'),
    predict('c-sort', 3, 'What does this program print?', 'a = [3, 1, 2]\nfor i in range(len(a)):\n    for j in range(len(a) - 1 - i):\n        if a[j] > a[j + 1]:\n            t = a[j]\n            a[j] = a[j + 1]\n            a[j + 1] = t\nprint(a)', '[1, 2, 3]', 'Bubble sort leaves the list ascending.'),
    code('c-lin', 2, 'Write a function `find_max(nums)` that returns the largest number in a list (without using `max`).', 'def find_max(nums):\n    # your code here\n    pass', [{ call: 'find_max([3, 9, 2])', expected: '9' }, { call: 'find_max([-5, -1, -8])', expected: '-1' }], 'def find_max(nums):\n    best = nums[0]\n    for n in nums:\n        if n > best:\n            best = n\n    return best', 'Track the best value seen so far.', { fn: 'find_max' }),
    code('c-lin', 3, 'Write `linear_search(items, target)` returning the index of `target` or -1 if absent.', 'def linear_search(items, target):\n    pass', [{ call: 'linear_search([4, 7, 9], 9)', expected: '2' }, { call: 'linear_search([4, 7, 9], 5)', expected: '-1' }], 'def linear_search(items, target):\n    for i in range(len(items)):\n        if items[i] == target:\n            return i\n    return -1', 'Loop through indices; return when found.', { fn: 'linear_search' }),
    code('c-sort', 4, 'Write `count_swaps(a)` that performs bubble sort on a list and returns the number of swaps.', 'def count_swaps(a):\n    pass', [{ call: 'count_swaps([3, 2, 1])', expected: '3' }, { call: 'count_swaps([1, 2, 3])', expected: '0' }], 'def count_swaps(a):\n    swaps = 0\n    for i in range(len(a)):\n        for j in range(len(a) - 1 - i):\n            if a[j] > a[j + 1]:\n                t = a[j]\n                a[j] = a[j + 1]\n                a[j + 1] = t\n                swaps = swaps + 1\n    return swaps', 'The number of swaps equals the number of inversions.', { fn: 'count_swaps' }),
    tf('c-ct', 2, 'Abstraction means adding as much detail as possible.', false, 'It means removing unnecessary detail.'),
    fill('c-ct', 1, 'Breaking a complex problem into smaller manageable parts is called ___.', [['decomposition']], 'First pillar of computational thinking.'),
    multi('c-sort', 3, 'Which are true of bubble sort?', ['Compares adjacent items', 'Fast for very large lists', 'Is a simple comparison sort', 'Works only on numbers'], [0, 2], 'It is simple but takes ~n² steps and works on any comparable items.'),
  ],
  generators: [
    gen('c-lin', 1, (r) => { const n = r.int(5, 12); const list = Array.from({ length: n }, () => r.int(1, 50)); const t = r.int(0, n - 1); const uniq = [...new Set(list)]; const li = uniq; const target = li[Math.min(t, li.length - 1)]; const idx = li.indexOf(target) + 1;
      return num('c-lin', 1, `How many comparisons does linear search need to find ${target} in [${li.join(', ')}]?`, idx, undefined, `${target} is the ${idx}th item.`); }),
    gen('c-bin', 2, (r) => { const n = r.pick([7, 15, 31, 63, 127, 255]); return num('c-bin', 2, `The maximum number of comparisons for binary search on a sorted list of ${n} items is?`, Math.log2(n + 1), undefined, `${n} = 2^${Math.log2(n + 1)} − 1 ⇒ at most ${Math.log2(n + 1)} comparisons.`); }),
    gen('c-sort', 2, (r) => { const a = Array.from({ length: 5 }, () => r.int(1, 9)); const s = bubblePasses(a); return num('c-sort', 2, `How many swaps does bubble sort make on [${a.join(', ')}]?`, s, undefined, `Count the swaps made while bubbling: ${s}.`); }),
    gen('c-bin', 3, (r) => { const n = r.int(10, 40); const t = r.int(0, n - 1); return num('c-bin', 3, `A sorted list has ${n} items at indices 0–${n - 1}. Using mid = (lo+hi)//2, how many comparisons does binary search need to find the item at index ${t}?`, binSteps(n, t), undefined, `Simulating the halving gives ${binSteps(n, t)} comparisons.`); }),
    gen('c-rep', 2, (r) => { const n = r.int(3, 9), m = r.int(2, 5); let s = 0; for (let i = 1; i <= n; i++) s += i * m;
      return predict('c-rep', 2, 'What does this program print?', `total = 0\nfor i in range(1, ${n + 1}):\n    total = total + i * ${m}\nprint(total)`, String(s), `${m} × (1+…+${n}) = ${s}.`); }),
  ],
});
void fx;
