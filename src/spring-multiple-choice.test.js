import assert from 'node:assert/strict';
import test from 'node:test';
import {
  springMultipleChoiceSections,
  shuffleSpringMultipleChoiceQuestions,
} from './spring-multiple-choice.js';

test('spring multiple-choice questions cover proportionality and have valid answer indexes', () => {
  const questions = springMultipleChoiceSections.flatMap((section) => section.questions);

  assert.ok(questions.length >= 15);
  questions.forEach(({ question, options, correctIndex, explanation, note }) => {
    assert.ok(question);
    assert.equal(options.length, 4, question);
    assert.ok(Number.isInteger(correctIndex) && correctIndex >= 0 && correctIndex < options.length, question);
    assert.ok(explanation, question);
    assert.ok(note, question);
  });
  assert.ok(questions.some(({ question, explanation }) => (
    question.includes('سعة الاهتزاز') && question.includes('الدور') && explanation.includes('لا يعتمد')
  )));
  assert.ok(questions.some(({ question }) => question.includes('أمثالها')));
  assert.ok(questions.some(({ question, options, explanation }) => (
    question.includes('$') && options.some((option) => option.includes('$')) && explanation.includes('$')
  )));
});

test('spring multiple-choice questions preserve the specified trick and multiplier answers', () => {
  const questions = springMultipleChoiceSections.flatMap((section) => section.questions);
  const accelerationQuestion = questions.find(({ question }) => question.includes('التسارع الأعظمي'));

  assert.ok(accelerationQuestion);
  assert.match(accelerationQuestion.options[accelerationQuestion.correctIndex], /الربع/);
});

test('spring multiple-choice includes oscillator definitions and explanations', () => {
  const [section] = springMultipleChoiceSections;
  assert.equal(section.title, 'اختر الإجابة');
  assert.ok(section.questions.length >= 30);
  assert.ok(section.questions.some(({ question }) => question.includes('الحركة التوافقية البسيطة')));
  assert.ok(section.questions.some(({ question }) => question.includes('تفسير') || question.includes('لماذا')));
});

test('spring multiple-choice shuffles all questions without dropping or duplicating them', () => {
  const questions = springMultipleChoiceSections[0].questions;
  const shuffled = shuffleSpringMultipleChoiceQuestions(questions, () => 0);

  assert.equal(shuffled.length, questions.length);
  assert.notDeepEqual(shuffled, questions);
  assert.deepEqual(new Set(shuffled), new Set(questions));
});
