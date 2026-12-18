import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, sort, predict } from '../helpers';

export default defineChapter({
  id: 'cs-07', subject: 'cs', num: 7, title: 'Digital Literacy and Research', icon: '📋',
  blurb: 'Data collection strategies and presenting data to answer research questions.',
  boss: { name: 'The Survey Sphinx', emoji: '🦁', taunt: 'Ask the right question, in the right way!' },
  topics: [
    { id: 't1', title: '7.1 Data collection strategies', ref: 'Unit 7 §7.1' },
    { id: 't2', title: '7.2 Presenting data', ref: 'Unit 7 §7.2' },
  ],
  concepts: [
    { id: 'c-method', topic: 't1', title: 'Methods of collecting data', sim: 'survey-lab',
      body: '**Questionnaires/surveys** (many people, quick, structured), **interviews** (deep detail, time-consuming), **observation** (real behaviour, observer effect), **experiments** (control variables), **existing/secondary data** (cheap, may not fit your question). Online forms are fast but can exclude people without internet.' },
    { id: 'c-types', topic: 't1', title: 'Quantitative vs qualitative data', sim: 'survey-lab',
      body: '**Quantitative** data are numbers (marks, heights); **qualitative** data are descriptions or opinions (comments, interview answers). **Closed questions** give fixed options (easy to analyse); **open questions** let people answer freely (richer but harder to analyse). Good questions are clear, neutral and ask one thing at a time (avoid leading or double-barrelled questions).' },
    { id: 'c-sample', topic: 't1', title: 'Sampling and ethics', sim: 'survey-lab',
      body: 'Sampling types: **random** (everyone equally likely), **systematic** (every k-th person), **stratified** (proportional from each group), **convenience** (easiest to reach — biased). Ethics: informed **consent**, **anonymity**, safe storage and using data only for the stated purpose.' },
    { id: 'c-present', topic: 't2', title: 'Choosing how to present data', sim: 'survey-lab',
      body: 'Match the chart to the question: **comparison** → bar chart; **share of a whole** → pie; **trend** → line; **distribution** → histogram; **relationship** → scatter. Tables give exact values; dashboards combine charts. Keep visuals simple: title, labelled axes, units, source, accessible colours and honest scales.' },
  ],
  formulas: [],
  sims: ['survey-lab'], games: [],
  past: 'FBISE emphasis: choose a data collection method for a scenario, advantages/disadvantages of questionnaires vs interviews, quantitative/qualitative, selecting a suitable chart for a research question.',
  questions: [
    match('c-method', 1, 'Match the method to its feature.', [['Questionnaire', 'many respondents quickly'], ['Interview', 'detailed answers'], ['Observation', 'real behaviour'], ['Experiment', 'tests cause and effect']], 'Know the strengths.'),
    sort('c-method', 2, 'Best collection method?', ['Questionnaire', 'Interview', 'Observation'], [['Opinions of 500 students on uniforms', 0], ['Detailed career story of a professor', 1], ['How many cars use a crossing each hour', 2], ['Satisfaction scores across all classes', 0]], 'Match method to goal.'),
    mcq('c-method', 2, 'A downside of an online-only survey is that it:', ['is free', 'excludes people without internet', 'is always accurate', 'cannot be anonymous'], 1, 'Coverage bias.'),
    tf('c-method', 2, 'Observation can be affected because people behave differently when watched.', true, 'The observer effect.'),
    sort('c-types', 1, 'Quantitative or qualitative?', ['Quantitative', 'Qualitative'], [['Height in cm', 0], ['"The lesson was boring"', 1], ['Number of siblings', 0], ['Favourite colour', 1], ['Test mark out of 50', 0]], 'Numbers vs descriptions.'),
    mcq('c-types', 2, 'Which question is a leading question?', ['How many hours do you study?', 'Don\'t you agree that homework is far too hard?', 'What is your age group?', 'Which subject do you like?'], 1, 'It pushes the respondent toward an answer.'),
    mcq('c-types', 3, '"Do you like the canteen food and prices?" is a problem because it is:', ['too short', 'double-barrelled', 'closed', 'numerical'], 1, 'It asks two things at once.'),
    fill('c-types', 1, 'Questions with fixed answer choices are called ___ questions.', [['closed']], 'Easy to analyse.'),
    mcq('c-sample', 1, 'Asking only the people standing nearest to you is a ___ sample.', ['random', 'convenience', 'stratified', 'systematic'], 1, 'Convenient but biased.'),
    num('c-sample', 2, 'A school has 600 students; you survey every 20th student from a numbered list. How many students are in the sample?', 30, undefined, '600 / 20 = 30.'),
    steps('c-sample', 3, 'A school has 300 girls and 200 boys. For a stratified sample of 50 students, find the number of girls.', [
      step.num('Fraction', 'Girls as a fraction of the school (decimal)?', 0.6, undefined, '300/500 = 0.6.'),
      step.num('Girls in sample', '0.6 × 50 = ?', 30, undefined, '30 girls (and 20 boys).'),
    ], 'Stratified samples keep the same proportions.'),
    multi('c-sample', 3, 'Which are ethical practices when collecting data?', ['Get informed consent', 'Keep responses anonymous', 'Sell the data to advertisers without telling anyone', 'Store data securely'], [0, 1, 3], 'Use data only for the stated purpose.'),
    match('c-present', 1, 'Match the question to the best chart.', [['Compare sales of 5 products', 'bar chart'], ['Share of the budget by category', 'pie chart'], ['Temperature through a day', 'line graph'], ['Study time vs marks', 'scatter plot']], 'Chart choice depends on the question.'),
    mcq('c-present', 2, 'A histogram shows:', ['parts of a whole', 'the distribution of numerical data in bins', 'text only', 'a map'], 1, 'Frequency by interval.'),
    tf('c-present', 2, 'A pie chart is a good choice for showing changes over several years.', false, 'Use a line graph for trends.'),
    order('c-present', 2, 'Order the steps from research question to presentation.', ['Write a research question', 'Choose a collection method', 'Collect and clean the data', 'Pick a suitable chart', 'Present and explain findings'], 'The research workflow.'),
    predict('c-present', 3, 'What does this program print (percentage in a pie slice)?', 'votes = [30, 45, 25]\ntotal = sum(votes)\nprint(votes[1] * 100 / total)', '45.0', '45/100 × 100 = 45.0%.'),
    steps('c-present', 4, 'A survey of 80 students finds: 32 like cricket, 24 football, 16 hockey, 8 other. Prepare pie chart angles.', [
      step.num('Cricket %', 'Cricket as a percentage?', 40, '%', '32/80 = 40%.'),
      step.num('Cricket angle', 'Angle of the cricket slice (degrees)?', 144, '°', '0.4 × 360.'),
      step.num('Football angle', 'Angle of the football slice?', 108, '°', '24/80 × 360 = 108°.'),
    ], 'Slice angle = fraction × 360°.'),
  ],
  generators: [
    gen('c-sample', 2, (r) => { const n = r.pick([200, 300, 400, 500, 600, 800, 1000]), k = r.pick([5, 10, 20, 25]); return num('c-sample', 2, `You choose every ${k}th person from a list of ${n}. How many are in the sample?`, n / k, undefined, `${n}/${k} = ${n / k}.`); }),
    gen('c-sample', 3, (r) => { const a = r.pick([100, 200, 300, 400]), b = r.pick([100, 200, 300]), s = r.pick([20, 40, 50, 100]); const v = (a / (a + b)) * s; return num('c-sample', 3, `A population has ${a} juniors and ${b} seniors. A stratified sample of ${s} is needed. How many juniors (to the nearest whole)?`, Math.round(v), undefined, `${a}/${a + b} × ${s} = ${fx(v)} ≈ ${Math.round(v)}.`, { abs: 0.5 }); }),
    gen('c-present', 2, (r) => { const n = r.pick([40, 50, 80, 100, 120, 200]); const a = r.int(1, n - 2); const ang = (a / n) * 360; return num('c-present', 2, `In a pie chart of ${n} responses, ${a} chose option A. What is the angle of its slice (degrees)?`, ang, '°', `${a}/${n} × 360 = ${fx(ang, 1)}°.`, { abs: 0.2 }); }),
    gen('c-present', 3, (r) => { const v = [r.int(10, 50), r.int(10, 50), r.int(10, 50)]; const t = v[0] + v[1] + v[2]; const i = r.int(0, 2);
      return predict('c-present', 3, 'What does this program print (percentage share of one vote count)?', `votes = [${v.join(', ')}]\ntotal = sum(votes)\nprint(votes[${i}] * 100 / total)`, String((v[i] * 100) / t).includes('.') ? String((v[i] * 100) / t) : `${(v[i] * 100) / t}.0`, `${v[i]} × 100 / ${t}.`); }),
  ],
});
void mcq; void tf;
