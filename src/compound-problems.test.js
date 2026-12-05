import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { compoundProblemSections } from './compound-problems.js';
import { compoundMultipleChoiceSections } from './compound-multiple-choice.js';

const problems = compoundProblemSections.flatMap(({ questions }) => questions);

test('compound-pendulum multiple-choice bank uses the same valid structure', () => {
  const [section] = compoundMultipleChoiceSections;

  assert.equal(section.title, 'اختر الإجابة - النواس المركب');
  assert.ok(section.questions.length >= 8);
  section.questions.forEach(({ question, options, correctIndex, note }) => {
    assert.ok(question);
    assert.ok(options.length >= 3);
    assert.ok(Number.isInteger(correctIndex) && options[correctIndex]);
    assert.ok(note);
  });
});

test('compound-pendulum problem bank covers rod, ring, and disk models with worked solutions', () => {
  assert.equal(problems.length, 7);

  for (const problem of problems) {
    assert.ok(problem.statement);
    assert.ok(problem.statementLatex);
    assert.ok(problem.problemDiagram);
    assert.ok(problem.requirements.length >= 2);
    assert.equal(problem.sources, undefined);
    assert.ok(problem.answer.some(({ type }) => type === 'data'));

    const workedCases = problem.answer.filter(({ type }) => type === 'workedCase');
    assert.equal(workedCases.length, problem.requirements.length, problem.title);
    assert.ok(workedCases.every(({ steps }) => steps.length > 0));
    assert.doesNotMatch(JSON.stringify(problem), /TODO|مكتوب\.\.\./);
  }
});

test('compound-pendulum problem statements render every inline formula as valid math', () => {
  for (const { statement } of problems) {
    const formulas = [...statement.matchAll(/\$([^$]+)\$/g)];
    assert.ok(formulas.length > 0);
    formulas.forEach(([, latex]) => {
      katex.renderToString(latex, { throwOnError: true, strict: 'error' });
    });
  }
});

test('compound-pendulum solutions include the computed periods and equivalent lengths', () => {
  const solutionText = problems
    .flatMap(({ answer }) => answer)
    .map(({ latex, steps }) => [latex, ...(steps || []).map(({ latex: stepLatex }) => stepLatex)].join(' '))
    .join(' ');

  for (const expectedValue of [
    '\\frac{2\\pi\\sqrt2}{5}',
    '\\frac45\\,\\mathrm{m}',
    '\\frac{14}{15}',
    '\\frac9{2500}',
    '\\frac{409\\pi\\sqrt3}{1000}',
    '\\frac{77}{72}',
    '\\frac52\\,\\mathrm{m}',
    '\\frac15\\,\\mathrm{m\\,s^{-1}}',
    '3\\,\\mathrm{kg}',
    '\\frac14\\,\\mathrm{m}',
  ]) {
    assert.ok(solutionText.includes(expectedValue), `Missing solved result: ${expectedValue}`);
  }
});

test('all compound-pendulum solutions use exact fractions and the requested solution sequence', () => {
  for (const problem of problems) {
    const formulas = [
      problem.statementLatex,
      ...problem.answer.flatMap(({ latex, steps = [] }) => [
        latex,
        ...steps.map(({ latex: stepLatex }) => stepLatex),
      ]),
    ].filter(Boolean);

    formulas.forEach((latex) => {
      assert.doesNotMatch(latex, /\d+\.\d+/, `Decimal found in ${problem.title}`);
      katex.renderToString(latex, { throwOnError: true, strict: 'error' });
    });

    problem.answer.filter(({ type }) => type === 'workedCase').forEach(({ title, steps }) => {
      assert.equal(steps.length, 4, `${problem.title}: ${title}`);
      assert.match(steps[0].text, /^القانون:/, `${problem.title}: ${title}`);
      assert.match(steps[1].text, /^التعويض/, `${problem.title}: ${title}`);
      assert.match(steps[2].text, /^الاختزال/, `${problem.title}: ${title}`);
      assert.match(steps[3].text, /^الناتج/, `${problem.title}: ${title}`);
    });
  }
});

test('first compound-pendulum properties are displayed as reduced fractions', () => {
  const problem = problems[0];
  const summary = problem.answer.find(({ type }) => type === 'data').latex;
  const properties = problem.answer.find(({ title }) => title === 'كتلة الجملة ومركز العطالة وعزم العطالة');
  const resultLatex = properties.steps.map(({ latex }) => latex).join(' ');

  for (const fraction of ['\\frac{7}{10}', '\\frac{24}{35}', '\\frac{48}{125}']) {
    assert.ok(summary.includes(fraction), `Missing reduced fraction in summary: ${fraction}`);
    assert.ok(resultLatex.includes(fraction), `Missing reduced fraction in worked solution: ${fraction}`);
  }
});

test('first compound-pendulum speed solution explains energy conversion and point speed', () => {
  const problem = problems[0];
  const speedCase = problem.answer.find(({ title }) => title === 'السرعتان عند وضع التوازن');

  assert.ok(speedCase);
  assert.equal(speedCase.steps.length, 4);
  assert.match(speedCase.steps[0].text, /القانون: من انحفاظ الطاقة.*تبدأ الجملة من السكون.*مرجعاً لطاقة الوضع/);
  assert.match(speedCase.steps[1].text, /^التعويض/);
  assert.match(speedCase.steps[2].text, /^الاختزال/);
  assert.match(speedCase.steps[3].text, /^الناتج/);
  speedCase.steps.forEach(({ latex }) => {
    katex.renderToString(latex, { throwOnError: true, strict: 'error' });
  });
});

test('Anas comprehensive problem 2 is classified as a compound pendulum', () => {
  const problem = problems.find(({ sourceTitle }) => sourceTitle === 'المسألة رقم 2 — ساق خفيفة وكتلتان نقطيتان');

  assert.ok(problem);
  assert.equal(problem.sources, undefined);
  assert.equal(problem.requirements.length, 10);
  const frames = problem.answer.filter(({ type }) => type === 'workedCase');
  assert.equal(frames.length, 10);
  frames.forEach((frame, index) => {
    assert.ok(frame.title.startsWith(`المطلوب ${index + 1} —`), problem.title);
  });

  const solutionText = problem.answer
    .flatMap(({ latex, steps = [] }) => [latex, ...steps.map(({ latex: stepLatex }) => stepLatex)])
    .join(' ');
  for (const expectedValue of ['\\boxed{T_0=\\pi\\,\\mathrm{s}}', '\\frac52\\,\\mathrm{m}', '\\boxed{v_C=\\frac15\\,\\mathrm{m\\,s^{-1}}}', '\\frac\\pi2']) {
    assert.ok(solutionText.includes(expectedValue), `Missing solved result: ${expectedValue}`);
  }

  [problem.statementLatex, ...problem.answer.flatMap(({ latex, steps = [] }) => [
    latex,
    ...steps.map(({ latex: stepLatex }) => stepLatex),
  ])]
    .filter(Boolean)
    .forEach((latex) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
});

test('Anas comprehensive problem 3 has one separately numbered frame per request', () => {
  const problem = problems.find(({ sourceTitle }) => sourceTitle === 'المسألة رقم 3 — الفقرتان A وB');

  assert.ok(problem);
  assert.equal(problem.requirements.length, 8);
  const frames = problem.answer.filter(({ type }) => type === 'workedCase');
  assert.equal(frames.length, problem.requirements.length);
  frames.forEach((frame, index) => {
    assert.ok(frame.title.startsWith(`المطلوب ${index + 1} —`), problem.title);
  });
});
