import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { springProblemSections } from './spring-problems.js';
import { springNotebookProblemSections } from './spring-notebook-problems.js';
import { springTheorySections } from './spring-theory-questions.js';

test('spring theory question text renders inline formulas as valid math', () => {
  const question = springTheorySections
    .flatMap(({ questions }) => questions)
    .find(({ questionContinuation }) => questionContinuation);

  assert.ok(question);
  assert.match(question.question, /\$k\$/);
  assert.match(question.question, /\$m\$/);
  assert.match(question.questionContinuation, /\$A\$/);
  assert.match(question.questionContinuation, /\$B\$/);

  [question.question, question.questionContinuation]
    .flatMap((text) => [...text.matchAll(/\$([^$]+)\$/g)])
    .forEach(([, latex]) => {
      katex.renderToString(latex, { throwOnError: true, strict: 'error' });
    });
});

test('spring problem statements render every inline formula as valid math', () => {
  const problems = [
    ...springProblemSections.flatMap(({ questions }) => questions),
    ...springNotebookProblemSections.flatMap(({ questions }) => questions),
  ];

  problems.forEach(({ statement }) => {
    const formulas = [...statement.matchAll(/\$([^$]+)\$/g)];
    assert.ok(formulas.length > 0);
    formulas.forEach(([, latex]) => {
      katex.renderToString(latex, { throwOnError: true, strict: 'error' });
    });
  });
});

test('each spring problem requirement has exactly one dedicated answer frame', () => {
  const problems = springProblemSections.flatMap((section) => section.questions);

  problems.forEach((problem) => {
    const answerFrames = problem.answer.filter((block) => block.type === 'workedCase');

    assert.equal(answerFrames.length, problem.requirements.length, problem.title);
    answerFrames.forEach((frame, index) => {
      assert.ok(
        frame.title.startsWith(`المطلوب ${index + 1} —`),
        `${problem.title}: answer frame ${index + 1} must correspond to requirement ${index + 1}`,
      );
    });
  });
});

test('Anas comprehensive problem 1 covers both source pages in the spring section', () => {
  const problems = springProblemSections.flatMap(({ questions }) => questions);
  const problem = problems.find(({ sourceTitle }) => sourceTitle === 'المسألة الشاملة رقم «1» — النواس المرن');

  assert.ok(problem);
  assert.equal(problem.requirements.length, 13);
  assert.equal(problem.answer.filter(({ type }) => type === 'workedCase').length, 13);
  assert.ok(problem.sources.includes('PDF ص 2–3'));
});

test('added problems have one answer frame per requirement', () => {
  const expectedSections = ['المسائل'];
  const expectedProblemTitles = [
    'المسألة الثامنة',
    'المسألة التاسعة',
    'المسألة العاشرة',
    'المسألة الحادية عشرة',
    'المسألة الثانية عشرة',
    'المسألة الثالثة عشرة',
    'المسألة الرابعة عشرة',
    'المسألة الخامسة عشرة',
  ];
  assert.deepEqual(springNotebookProblemSections.map(({ title }) => title), expectedSections);

  springNotebookProblemSections.forEach(({ questions }) => {
    assert.deepEqual(questions.map(({ title }) => title), expectedProblemTitles);
    const fifteenthProblem = questions.at(-1);
    const phaseDerivation = fifteenthProblem.answer
      .find((block) => block.title === 'المطلوب 1 — تابع المطال')
      .steps[0].latex;
    assert.match(phaseDerivation, /x\(0\)=X_\{\\max\}\\cos\\varphi=/);
    assert.ok(phaseDerivation.includes('\\frac{x(0)}{X_{\\max}}=\\cos\\varphi=\\frac12'));

    questions.forEach((problem) => {
      assert.doesNotMatch(problem.title, /تطبيق|درس|عامة/);
      assert.equal(problem.sourceTitle, 'نوطة البيان');
      const answerFrames = problem.answer.filter((block) => block.type === 'workedCase');
      assert.equal(answerFrames.length, problem.requirements.length, problem.title);
      answerFrames.forEach((frame, index) => {
        assert.ok(
          frame.title.startsWith(`المطلوب ${index + 1} —`),
          `${problem.title}: answer frame ${index + 1} must correspond to requirement ${index + 1}`,
        );
      });
    });
  });
});
