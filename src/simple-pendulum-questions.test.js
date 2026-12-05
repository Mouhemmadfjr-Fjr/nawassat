import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { simpleProblemSections, simpleTheorySections } from './simple-pendulum-questions.js';

test('simple-pendulum theory covers all three Anas notebook questions with worked answers', () => {
  const questions = simpleTheorySections.flatMap(({ questions: sectionQuestions }) => sectionQuestions);
  assert.equal(questions.length, 3);

  for (const question of questions) {
    assert.ok(question.question);
    assert.equal(question.sources, undefined);
    assert.ok(question.answer.some((block) => block.type === 'steps'));
  }

  const firstAnswer = questions[0].answer.map((block) => block.steps?.map(({ latex }) => latex).join(' ')).join(' ');
  const secondAnswer = questions[1].answer.map((block) => block.steps?.map(({ latex }) => latex).join(' ')).join(' ');
  const thirdAnswer = questions[2].answer.map((block) => block.steps?.map(({ latex }) => latex).join(' ')).join(' ');
  assert.match(firstAnswer, /T_0=.*2\\pi\\sqrt/);
  assert.match(questions[1].questionLatex, /I_\\Delta/);
  katex.renderToString(questions[0].questionLatex, { throwOnError: true, strict: 'error' });
  questions[0].answer
    .flatMap((block) => block.steps?.map(({ latex }) => latex) ?? [])
    .forEach((latex) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
  assert.match(secondAnswer, /T_0=2\\pi/);
  assert.match(thirdAnswer, /v=\\sqrt/);
  assert.match(thirdAnswer, /T=mg\(3\\cos\\theta/);
  assert.equal(questions[2].questionDiagram, 'simple-pendulum-theory-3');
  for (const latex of questions[2].answer.flatMap((block) => block.steps?.map(({ latex: stepLatex }) => stepLatex) ?? [])) {
    katex.renderToString(latex, { throwOnError: true, strict: 'error' });
  }
});

test('simple-pendulum theory prompts remain while citations are removed', () => {
  const questions = simpleTheorySections.flatMap(({ questions: sectionQuestions }) => sectionQuestions);

  questions.forEach((question) => assert.equal(question.sources, undefined));
  assert.equal(
    questions[0].question,
    'عرّف النواس الثقلي البسيط نظرياً وعملياً، ثم ادرس حركته واستنتج طبيعتها وعلاقة دوره الخاص في حالة السعات الصغيرة.',
  );
  assert.equal(
    questions[1].question,
    'انطلاقاً من العلاقة العامة للدور الخاص للنواس الثقلي المركب في حالة السعات الصغيرة، استنتج علاقة الدور الخاص للنواس البسيط.',
  );
});

test('simple-pendulum notebook exercise includes a solved angle and string-tension calculation', () => {
  const problems = simpleProblemSections.flatMap(({ questions }) => questions);
  assert.equal(problems.length, 3);
  assert.ok(problems[0].requirements.some((requirement) => requirement.includes('θmax')));
  assert.ok(problems[0].requirements.some((requirement) => requirement.includes('شد الخيط')));
  assert.equal(problems[0].answer.filter((block) => block.type === 'workedCase').length, 3);
  problems.forEach((problem) => assert.equal(problem.sources, undefined));
  problems.forEach((problem) => {
    const answerFrames = problem.answer.filter(({ type }) => type === 'workedCase');
    assert.equal(answerFrames.length, problem.requirements.length, problem.title);
    answerFrames.forEach((frame, index) => {
      assert.ok(frame.title.startsWith(`المطلوب ${index + 1} —`), problem.title);
    });
  });

  const comprehensiveProblems = problems.filter(({ sourceTitle }) =>
    sourceTitle === 'المسألة رقم 3 — الفقرة D' || sourceTitle === 'المسألة رقم 4 — النواس الثقلي البسيط',
  );
  assert.deepEqual(
    comprehensiveProblems.map(({ sourceTitle }) => sourceTitle),
    ['المسألة رقم 3 — الفقرة D', 'المسألة رقم 4 — النواس الثقلي البسيط'],
  );
  assert.equal(comprehensiveProblems[0].requirements.length, 6);
  assert.equal(comprehensiveProblems[1].requirements.length, 3);

  for (const problem of comprehensiveProblems) {
    const answerFrames = problem.answer.filter(({ type }) => type === 'workedCase');
    assert.equal(answerFrames.length, problem.requirements.length, problem.title);
    answerFrames.forEach((frame, index) => {
      assert.ok(frame.title.startsWith(`المطلوب ${index + 1} —`));
    });

    [problem.statementLatex, ...problem.answer.flatMap(({ latex, steps = [] }) => [
      latex,
      ...steps.map(({ latex: stepLatex }) => stepLatex),
    ])]
      .filter(Boolean)
      .forEach((latex) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
  }

  const comprehensiveMath = comprehensiveProblems
    .flatMap(({ answer }) => answer)
    .flatMap(({ latex, steps = [] }) => [latex, ...steps.map(({ latex: stepLatex }) => stepLatex)])
    .join(' ');
  for (const expectedValue of ['154}{72', '\\pi\\,\\mathrm{m\\,s^{-1}}', '2\\sqrt5', '\\frac{\\pi}{2}']) {
    assert.ok(comprehensiveMath.includes(expectedValue), `Missing solved result: ${expectedValue}`);
  }
});
