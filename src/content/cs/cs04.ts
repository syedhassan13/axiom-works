import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, sort, predict, code } from '../helpers';

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export default defineChapter({
  id: 'cs-04', subject: 'cs', num: 4, title: 'Data and Analysis', icon: '📊',
  blurb: 'Statistical modelling, experimental design, summary statistics and data visualisation.',
  boss: { name: 'The Outlier', emoji: '👽', taunt: 'I skew every average. Can you tame me?' },
  topics: [
    { id: 't1', title: '4.1 Statistical modelling', ref: 'Unit 4 §4.1' },
    { id: 't2', title: '4.2 Experimental design', ref: 'Unit 4 §4.2' },
    { id: 't3', title: '4.3 Summary statistics', ref: 'Unit 4 §4.3' },
    { id: 't4', title: '4.4 Data visualisation', ref: 'Unit 4 §4.3' },
  ],
  concepts: [
    { id: 'c-model', topic: 't1', title: 'Populations, samples and variables', sim: 'stats-lab',
      body: 'A **population** is the whole group of interest; a **sample** is the part we actually measure. Samples should be **random** and large enough to avoid **bias**. Variables are **categorical** (colour, grade) or **numerical** — **discrete** (counts) or **continuous** (height). A **statistical model** describes the relationship between variables, e.g. a line of best fit predicting marks from study hours. **Correlation** (positive, negative, none) is not the same as **causation**.',
      mistakes: ['Concluding that A causes B just because they are correlated.'] },
    { id: 'c-exp', topic: 't2', title: 'Experimental design', sim: 'stats-lab',
      body: 'A good experiment tests a **hypothesis** by changing the **independent variable**, measuring the **dependent variable** and keeping **controlled variables** constant. Use a **control group** for comparison, **random assignment**, and **repeat** trials to improve reliability. Collect data ethically with consent.' },
    { id: 'c-sum', topic: 't3', title: 'Mean, median, mode, range', formulas: ['f-mean'], sim: 'stats-lab',
      body: '**Mean** = sum ÷ count. **Median** = middle value of the sorted data (average of the two middle values if the count is even). **Mode** = most frequent value. **Range** = max − min. The **mean** is pulled by outliers; the **median** is resistant. Standard deviation measures spread around the mean.' },
    { id: 'c-vis', topic: 't4', title: 'Choosing charts', sim: 'survey-lab',
      body: '**Bar chart**: compare categories. **Pie chart**: parts of a whole (percent shares). **Line graph**: change over time. **Histogram**: distribution of a continuous variable in bins. **Scatter plot**: relationship between two numeric variables (correlation). Always label axes, give a title and units and avoid misleading scales.' },
  ],
  formulas: [{ id: 'f-mean', name: 'Mean', tex: '\\bar x=\\frac{\\sum x}{n}' }],
  sims: ['stats-lab', 'survey-lab'], games: [],
  past: 'FBISE emphasis: mean/median/mode/range from a data set, choose an appropriate chart, identify independent/dependent/controlled variables, sampling and bias.',
  questions: [
    mcq('c-model', 1, 'The entire group you want to study is the:', ['sample', 'population', 'variable', 'outlier'], 1, 'Population.'),
    sort('c-model', 2, 'Classify the data type.', ['Categorical', 'Discrete numerical', 'Continuous numerical'], [['Eye colour', 0], ['Number of siblings', 1], ['Height in cm', 2], ['Favourite subject', 0], ['Goals scored', 1]], 'Counts are discrete; measurements are continuous.'),
    tf('c-model', 2, 'If two variables are correlated, one must cause the other.', false, 'Correlation does not imply causation.'),
    mcq('c-model', 3, 'A survey about school lunches only asks students in the canteen queue. This sample is:', ['random', 'biased', 'a census', 'continuous'], 1, 'It excludes students who bring lunch ⇒ sampling bias.'),
    mcq('c-exp', 1, 'The variable that the experimenter deliberately changes is the:', ['dependent variable', 'independent variable', 'control variable', 'outcome'], 1, 'Independent.'),
    sort('c-exp', 2, 'In an experiment on plant growth with different amounts of water, classify each.', ['Independent', 'Dependent', 'Controlled'], [['Amount of water', 0], ['Plant height after 2 weeks', 1], ['Type of soil', 2], ['Amount of sunlight', 2]], 'Change one thing, measure one thing, keep the rest fixed.'),
    tf('c-exp', 2, 'Repeating an experiment several times makes its results more reliable.', true, 'It reduces the effect of random error.'),
    fill('c-exp', 2, 'A group that does NOT receive the treatment, used for comparison, is called the ___ group.', [['control']], 'Control group.'),
    num('c-sum', 1, 'Find the mean of 4, 8, 6, 2.', 5, undefined, '$20/4=5$.'),
    num('c-sum', 1, 'Find the median of 3, 9, 4, 7, 1.', 4, undefined, 'Sorted: 1, 3, 4, 7, 9 ⇒ 4.'),
    num('c-sum', 2, 'Find the median of 2, 4, 6, 10.', 5, undefined, '(4+6)/2 = 5.'),
    num('c-sum', 1, 'Find the mode of 2, 3, 3, 5, 3, 7.', 3, undefined, '3 appears three times.'),
    num('c-sum', 1, 'Find the range of 12, 5, 20, 8.', 15, undefined, '20 − 5 = 15.'),
    steps('c-sum', 3, 'Scores: 40, 45, 50, 55, 100. Compare the mean and median.', [
      step.num('Mean', 'Mean = ?', 58, undefined, '290/5 = 58.'),
      step.num('Median', 'Median = ?', 50, undefined, 'Middle value.'),
      step.choice('Which is more typical?', 'The outlier 100 affects the…', ['median more', 'mean more', 'neither'], 1, 'The mean is pulled up by the outlier; the median is resistant.'),
    ], 'Outliers distort the mean.'),
    predict('c-sum', 2, 'What does this program print?', 'data = [4, 8, 6, 2]\nprint(sum(data) / len(data))', '5.0', '20 / 4 = 5.0.'),
    code('c-sum', 3, 'Write `data_range(nums)` returning max minus min (without using max or min).', 'def data_range(nums):\n    pass', [{ call: 'data_range([4, 9, 2])', expected: '7' }, { call: 'data_range([5])', expected: '0' }], 'def data_range(nums):\n    lo = nums[0]\n    hi = nums[0]\n    for n in nums:\n        if n < lo:\n            lo = n\n        if n > hi:\n            hi = n\n    return hi - lo', 'Track the lowest and highest.', { fn: 'data_range' }),
    code('c-sum', 4, 'Write `median(nums)` returning the median of a **sorted** list.', 'def median(nums):\n    pass', [{ call: 'median([1, 3, 5])', expected: '3' }, { call: 'median([2, 4, 6, 8])', expected: '5.0' }], 'def median(nums):\n    n = len(nums)\n    m = n // 2\n    if n % 2 == 1:\n        return nums[m]\n    return (nums[m - 1] + nums[m]) / 2', 'Odd → middle; even → average of the two middle.', { fn: 'median' }),
    match('c-vis', 1, 'Match each chart to the best use.', [['Bar chart', 'compare categories'], ['Pie chart', 'parts of a whole'], ['Line graph', 'trend over time'], ['Scatter plot', 'relationship between two numbers']], 'Choose by purpose.'),
    mcq('c-vis', 2, 'Which chart best shows monthly temperature over a year?', ['Pie chart', 'Line graph', 'Bar of one value', 'Table only'], 1, 'Line graphs show change over time.'),
    mcq('c-vis', 2, 'A scatter plot whose points rise from bottom-left to top-right shows:', ['negative correlation', 'positive correlation', 'no correlation', 'a pie'], 1, 'As x increases, y increases.'),
    multi('c-vis', 3, 'Which make a chart misleading?', ['Truncated y-axis', 'Missing axis labels', 'Clear title and units', 'Inconsistent scales'], [0, 1, 3], 'Honest charts have complete labels and fair scales.'),
    order('c-exp', 2, 'Order the steps of the scientific method.', ['Ask a question', 'Form a hypothesis', 'Run the experiment', 'Analyse the data', 'Draw a conclusion'], 'Standard process.'),
    steps('c-sum', 4, 'Six test marks are 70, 80, 90, 80, 60, 100. Find mean, median and mode.', [
      step.num('Mean', 'Mean?', 80, undefined, '480/6 = 80.'),
      step.num('Median', 'Sorted: 60, 70, 80, 80, 90, 100 ⇒ median?', 80, undefined, '(80+80)/2.'),
      step.num('Mode', 'Mode?', 80, undefined, '80 appears twice.'),
    ], 'Here the three averages coincide.'),
  ],
  generators: [
    gen('c-sum', 1, (r) => { const a = Array.from({ length: r.int(4, 7) }, () => r.int(1, 20)); return num('c-sum', 1, `Find the mean of ${a.join(', ')} (2 d.p. if needed).`, mean(a), undefined, `Sum = ${a.reduce((s, x) => s + x, 0)}, n = ${a.length} ⇒ ${fx(mean(a))}.`, { abs: 0.01 }); }),
    gen('c-sum', 2, (r) => { const a = Array.from({ length: r.pick([5, 6, 7]) }, () => r.int(1, 30)); return num('c-sum', 2, `Find the median of ${a.join(', ')}.`, median(a), undefined, `Sort: ${[...a].sort((x, y) => x - y).join(', ')} ⇒ ${median(a)}.`); }),
    gen('c-sum', 1, (r) => { const a = Array.from({ length: r.int(5, 8) }, () => r.int(1, 50)); return num('c-sum', 1, `Find the range of ${a.join(', ')}.`, Math.max(...a) - Math.min(...a), undefined, `${Math.max(...a)} − ${Math.min(...a)}.`); }),
    gen('c-sum', 2, (r) => { const a = Array.from({ length: 5 }, () => r.int(1, 9)); const s = a.reduce((x, y) => x + y, 0); return predict('c-sum', 2, 'What does this program print?', `data = [${a.join(', ')}]\nprint(sum(data), len(data))`, `${s} 5`, `The sum is ${s} and there are 5 items.`); }),
    gen('c-sum', 3, (r) => { const m = r.int(10, 30), n = r.int(4, 8); const add = r.int(50, 200); const a = Array.from({ length: n }, () => m); const mm = (m * n + add) / (n + 1); return num('c-sum', 3, `${n} values each equal ${m} are joined by one outlier ${add}. Find the new mean (2 d.p.).`, mm, undefined, `(${m * n}+${add})/${n + 1} = ${fx(mm)}. (Median stays ${m}: ${a[0]}).`, { abs: 0.01 }); }),
  ],
});
void tf;
