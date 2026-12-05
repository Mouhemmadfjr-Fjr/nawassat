import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { compoundTheorySections } from './compound-theory-questions.js';

test('first compound-pendulum theory entry follows Bayan definition and dynamic study', () => {
  const question = compoundTheorySections[0].questions[0];

  assert.equal(question.question, 'عرّف النواس الثقلي، ثم ادرس حركته تحريكياً.');
  assert.equal(
    question.answer[0].content[0].text,
    'جسم ثقيل يهتز بتأثير ثقله فقط حول محور دوران أفقي ثابت عمودي على مستويه، ولا يمر من مركز عطالته.',
  );
  assert.deepEqual(
    question.answer.map(({ title }) => title),
    ['تعريف النواس الثقلي', 'الجملة المدروسة', 'جملة المقارنة', 'القوى الخارجية المؤثرة', 'تطبيق نظرية التسارع الزاوي'],
  );
  assert.equal(question.answer[1].content[0].text, 'جسم صلب.');
  assert.equal(question.answer[2].content[0].text, 'خارجية.');
  assert.ok(question.answer[4].content.some(({ latex }) => latex?.includes('\\vec{R}/\\Delta}=0')));
  assert.equal(question.sources, 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 39.');
});

test('compound-pendulum theory question 14 follows Bayan derivation and period conclusions', () => {
  const question = compoundTheorySections
    .find(({ title }) => title === 'السؤال النظري -14')
    .questions[0];

  assert.equal(
    question.question,
    "انطلاقاً من العلاقة $\\ddot{\\theta}=-\\frac{mgd}{I_\\Delta}\\sin\\theta$، ومن أجل سعات صغيرة أقل من $0.24\\,\\mathrm{rad}$، برهن أن الحركة جيبية دورانية ثم استنتج عبارة دورها الخاص (دورة 2014 الثانية – 2021 الثانية).",
  );
  assert.equal(question.questionLatex, undefined);
  question.question.match(/\$([^$]+)\$/g)
    .forEach((formula) => katex.renderToString(formula.slice(1, -1), { throwOnError: true, strict: 'error' }));
  assert.deepEqual(
    question.answer.map(({ title }) => title),
    [
      'المعادلة التفاضلية للحركة',
      'الحل الجيبي واشتقاقه',
      'مطابقة المعادلتين واستنتاج النبض الخاص',
      'استنتاج علاقة الدور وخصائصه',
      'دلالات الرموز',
      'ملاحظات حول الدور والسعة',
    ],
  );
  assert.ok(question.answer[0].content.some(({ latex }) => latex?.includes('\\sin\\theta\\approx\\theta')));
  assert.ok(question.answer[0].content.some(({ text }) => text === 'بالتعويض عن $\\sin\\theta$ بالزاوية $\\theta$ في العلاقة المعطاة نحصل على:'));
  assert.ok(question.answer[1].content.some(({ latex }) => latex?.includes('\\ddot{\\theta}')));
  assert.ok(question.answer[2].content.some(({ latex }) => latex?.includes('\\omega_0=\\sqrt')));
  assert.ok(question.answer[5].content.some(({ latex }) => latex?.includes('T_0^{\\prime}')));
  const symbolDefinitions = question.answer[4].content.map(({ text }) => text);
  assert.deepEqual(symbolDefinitions, [
    '$I_\\Delta$: عزم عطالة الجملة حول محور الدوران، ويقاس بـ $\\mathrm{kg\\cdot m^2}$.',
    '$d=OC$: بُعد مركز العطالة $C$ عن محور الدوران، ويقاس بـ $\\mathrm{m}$.',
    '$m$: كتلة الجملة، وتقاس بـ $\\mathrm{kg}$.',
    '$T_0$: دور الحركة، ويقاس بـ $\\mathrm{s}$.',
  ]);
  [...question.answer.flatMap(({ content }) => content)
    .filter(({ text }) => text)
    .flatMap(({ text }) => [...text.matchAll(/\$([^$]+)\$/g)])
  ].forEach(([, latex]) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
  question.answer
    .flatMap(({ content }) => content)
    .filter(({ latex }) => latex)
    .forEach(({ latex }) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
  assert.equal(question.sources, 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — السؤال النظري 14، ص 39-40.');
});

test('compound-pendulum theory question 15 includes the complete small-angle derivation and diagram', () => {
  const section = compoundTheorySections.find(({ title }) => title === 'السؤال النظري -15');
  const question = section?.questions[0];

  assert.ok(question);
  assert.equal(section.id, 'compound-theory-15');
  assert.equal(question.questionDiagram, 'compound-simple-pendulum-q15');
  assert.match(question.question, /عرّف النواس الثقلي البسيط/);
  assert.deepEqual(
    question.answer.map(({ title }) => title),
    [
      'تعريف النواس الثقلي البسيط',
      'الجملة والقوى المؤثرة',
      'المعادلة التفاضلية للحركة',
      'تقريب الزاوية الصغيرة',
      'الحل الجيبي ومطابقة المعادلات',
      'الدور الخاص',
      'دلالات الرموز',
    ],
  );

  const content = question.answer.flatMap(({ content }) => content);
  const equations = content.filter(({ type }) => type === 'equation').map(({ latex }) => latex);
  for (const requiredLatex of [
    '\\ddot{\\theta}=-\\frac{g}{L}\\sin\\theta',
    '\\ddot{\\theta}=-\\frac{g}{L}\\theta',
    '\\omega_0=\\sqrt{\\frac{g}{L}}',
    'T_0=\\frac{2\\pi}{\\omega_0}=\\boxed{2\\pi\\sqrt{\\frac{L}{g}}}',
  ]) {
    assert.ok(equations.some((latex) => latex.includes(requiredLatex)), `Missing derivation: ${requiredLatex}`);
  }

  equations.forEach((latex) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
  content
    .filter(({ text }) => text)
    .flatMap(({ text }) => [...text.matchAll(/\$([^$]+)\$/g)])
    .forEach(([, latex]) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
  assert.equal(question.sources, 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — السؤال النظري 15، ص 40–41.');
});

test('following compound-pendulum theory question derives the simple-pendulum period from the general formula', () => {
  const question = compoundTheorySections
    .find(({ id }) => id === 'compound-theory-3')
    .questions[0];

  assert.equal(
    question.question,
    'انطلاقاً من العلاقة العامة للدور الخاص للنواس الثقلي المركب في حالة السعات الصغيرة، استنتج العلاقة المعبرة عن الدور الخاص للنواس الثقلي البسيط.',
  );
  assert.deepEqual(
    question.answer.map(({ title }) => title),
    ['العلاقة العامة لدور النواس الثقلي المركب', 'التطبيق على النواس الثقلي البسيط', 'استنتاج علاقة الدور الخاص'],
  );
  assert.ok(question.answer[1].content.some(({ latex }) => latex === 'd=L,\\qquad I_\\Delta=mL^2'));
  assert.ok(question.answer[2].content.some(({ latex }) => latex?.includes('2\\pi\\sqrt{\\frac{L}{g}}')));
  assert.equal(question.sources, 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 41.');
});
