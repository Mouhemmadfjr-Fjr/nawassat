import assert from 'node:assert/strict';
import test from 'node:test';
import { torsionMultipleChoiceSections } from './torsion-multiple-choice.js';

test('torsion self-test questions include the PDF items and valid answer choices', () => {
  const [section] = torsionMultipleChoiceSections;
  assert.equal(section.title, 'اختر الإجابة - نواس الفتل');
  assert.equal(section.questions.length, 10);

  section.questions.forEach(({ question, options, correctIndex, note }) => {
    assert.ok(question);
    assert.equal(options.length, 4, question);
    assert.ok(Number.isInteger(correctIndex) && correctIndex >= 0 && correctIndex < options.length, question);
    assert.ok(note, question);
  });

  assert.match(section.questions[0].options[section.questions[0].correctIndex], /الشكل \(c\)/);
  assert.match(section.questions[1].options[section.questions[1].correctIndex], /إنقاص طول سلك الفتل/);
  assert.match(section.questions[2].options[section.questions[2].correctIndex], /\\frac\{\\pi\}\{2\}/);
});

test('torsion quiz includes wire length, division, and diameter change applications', () => {
  const [section] = torsionMultipleChoiceSections;

  assert.ok(section.questions.length >= 10);
  assert.ok(section.questions.some(({ question }) => question.includes('ضاعفنا طول سلك الفتل')));
  assert.ok(section.questions.some(({ question }) => question.includes('نصفين متساويين')));
  assert.ok(section.questions.some(({ question }) => question.includes('L/3')));
  assert.ok(section.questions.some(({ question }) => question.includes('قطر سلك الفتل')));
  assert.ok(section.questions.some(({ question }) => question.includes('L/4')));

  section.questions.forEach(({ question, options, correctIndex, note }) => {
    assert.equal(options.length, 4, question);
    assert.ok(Number.isInteger(correctIndex) && options[correctIndex], question);
    assert.ok(note.length > 20, question);
  });
});
