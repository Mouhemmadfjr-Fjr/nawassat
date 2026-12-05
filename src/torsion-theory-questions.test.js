import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { torsionTheorySections } from './torsion-theory-questions.js';

test('torsion theory prompts match the Bayan definition and questions 10 through 13', () => {
  assert.deepEqual(
    torsionTheorySections.map(({ id, title, questions }) => ({
      id,
      title,
      question: questions[0].question,
      source: questions[0].sources,
    })),
    [
      {
        id: 'torsion-theory-definition',
        title: 'تعريف النواس',
        question: 'عرّف نواس الفتل.',
        source: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 28.',
      },
      {
        id: 'torsion-theory-10',
        title: 'السؤال النظري 1',
        question: 'برهن في نواس الفتل أن العزم الحاصل هو عزم إرجاع.',
        source: 'دفتر البيان فيزياء 26 — PDF ص28 (الصفحة المطبوعة 27).',
      },
      {
        id: 'torsion-theory-11',
        title: 'السؤال النظري 2',
        question: 'انطلاقاً من العلاقة $-k\\bar{\\theta}=I_\\Delta\\bar{\\alpha}$ استنتج طبيعة الحركة في نواس الفتل، ومن ثم استنتج دوره الخاص (دورة 2014-2017 الأولى).',
        source: 'دفتر البيان فيزياء 26 — PDF ص28-29 (الصفحتان المطبوعتان 27-28).',
      },
      {
        id: 'torsion-theory-12',
        title: 'السؤال النظري 3',
        question: 'انطلاقاً من مصونية الطاقة الميكانيكية برهن أن حركة نواس الفتل حركة جيبية دورانية.',
        source: 'دفتر البيان فيزياء 26 — PDF ص33 (الصفحة المطبوعة 32).',
      },
      {
        id: 'torsion-theory-13',
        title: 'السؤال النظري 4',
        question: 'نعلّق ساقين متماثلتين بسلكي فتل متماثلين طول الأول $l_1$ وطول الثاني $l_2$، فإذا علمت أن $T_{01}=2T_{02}$ أوجد العلاقة بين طولي السلكين.',
        source: 'دفتر البيان فيزياء 26 — PDF ص33 (الصفحة المطبوعة 32).',
      },
    ],
  );
});

test('torsion theory question 10 presents the Bayan proof in a clear colored-section order', () => {
  const question10 = torsionTheorySections.find(({ id }) => id === 'torsion-theory-10').questions[0];
  const sections = question10.answer.filter(({ type }) => type === 'state');

  assert.deepEqual(
    sections.map(({ title, tone }) => [title, tone]),
    [
      ['الجملة المدروسة', 'study'],
      ['جملة المقارنة', 'comparison'],
      ['القوى والعزوم المؤثرة', 'forces'],
      ['البرهان', 'proof'],
    ],
  );
  assert.ok(sections[0].content.some(({ text = '' }) => text.includes('الساق')));
  assert.ok(sections[1].content.some(({ latex = '' }) => latex === '\\sum\\vec{\\Gamma}_\\Delta=I_\\Delta\\vec{\\alpha}'));
  const torsionMoment = '\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}';
  const formulas = sections.flatMap(({ content }) => content)
    .flatMap(({ latex, steps = [] }) => [latex, ...steps.map(({ latex: stepLatex }) => stepLatex)])
    .filter(Boolean);
  assert.ok(formulas.some((latex) => latex.includes(`${torsionMoment}=-k\\bar{\\theta}`)));
  assert.ok(formulas.some((latex) => latex.includes(`${torsionMoment}+\\vec{\\Gamma}_{\\vec{T}/\\Delta}+\\vec{\\Gamma}_{\\vec{w}/\\Delta}`)));
  assert.ok(formulas.every((latex) => !latex.includes('\\Gamma_f')));
  formulas.forEach((latex) => katex.renderToString(latex, { displayMode: true, throwOnError: true, strict: 'error' }));
});

test('torsion theory question 11 follows Bayan derivation and includes the period conclusions', () => {
  const question11 = torsionTheorySections.find(({ id }) => id === 'torsion-theory-11').questions[0];
  const sections = question11.answer.filter(({ type }) => type === 'state');

  assert.deepEqual(
    sections.map(({ title }) => title),
    [
      'المعادلة التفاضلية للحركة',
      'الحل الجيبي والتحقق منه',
      'نستنتج طبيعة الحركة والنبض الخاص',
      'استنتاج الدور الخاص',
      'نستنتج من علاقة الدور',
    ],
  );

  const formulas = sections
    .flatMap(({ content }) => content)
    .flatMap(({ latex, steps = [] }) => [latex, ...steps.map(({ latex: stepLatex }) => stepLatex)])
    .filter(Boolean);
  assert.ok(formulas.some((latex) => latex.includes('(\\bar{\\theta})\'\'=-\\frac{k}{I_\\Delta}\\bar{\\theta}\\qquad(1)')));
  assert.ok(formulas.some((latex) => latex.includes('\\bar{\\alpha}=(\\bar{\\theta})\'\'=-\\omega_0^2\\theta_{\\max}')));
  assert.ok(formulas.some((latex) => latex.includes('\\omega_0&=\\sqrt{\\frac{k}{I_\\Delta}}>0')));
  assert.ok(formulas.some((latex) => latex.includes('T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}')));
  assert.ok(formulas.some((latex) => latex.includes('k=k\\prime\\frac{(2r)^4}{L}')));
  assert.ok(formulas.some((latex) => latex.includes('\\begin{aligned}') && latex.includes('\\\\\\Longrightarrow')));
  formulas.forEach((latex) => katex.renderToString(latex, { displayMode: true, throwOnError: true, strict: 'error' }));
});

test('torsion theory question 12 follows energy conservation derivation from Bayan', () => {
  const question12 = torsionTheorySections.find(({ id }) => id === 'torsion-theory-12').questions[0];
  const sections = question12.answer.filter(({ type }) => type === 'state');

  assert.deepEqual(
    sections.map(({ title }) => title),
    [
      'تذكير الاشتقاق الضمني',
      'الطاقة الميكانيكية الكلية',
      'اشتقاق العلاقة بالنسبة إلى الزمن',
      'المعادلة التفاضلية للحركة',
      'التحقق من صحة الحل',
      'المقارنة والاستنتاج',
    ],
  );

  const formulas = sections
    .flatMap(({ content }) => content)
    .flatMap(({ latex, steps = [] }) => [latex, ...steps.map(({ latex: stepLatex }) => stepLatex)])
    .filter(Boolean);
  assert.ok(formulas.some((latex) => latex.includes('E_{tot}=E_p+E_k')));
  assert.ok(formulas.some((latex) => latex.includes('k\\bar{\\theta}\\bar{\\omega}+I_\\Delta')));
  assert.ok(formulas.some((latex) => latex.includes('(\\bar{\\theta})\'\'=-\\frac{k}{I_\\Delta}')));
  assert.ok(formulas.some((latex) => latex.includes('\\bar{\\alpha}=(\\bar{\\theta})\'\'=-\\omega_0^2')));
  assert.ok(formulas.some((latex) => latex.includes('\\begin{aligned}') && latex.includes('\\\\\\Longrightarrow')));
  assert.ok(formulas.some((latex) => latex.includes('\\bar{\\theta}(t)=\\theta_{\\max}\\cos')));
  formulas.forEach((latex) => katex.renderToString(latex, { displayMode: true, throwOnError: true, strict: 'error' }));
});

test('torsion theory question 13 includes the complete Bayan length ratio derivation', () => {
  const question13 = torsionTheorySections.find(({ id }) => id === 'torsion-theory-13').questions[0];
  const sections = question13.answer.filter(({ type }) => type === 'state');

  assert.deepEqual(
    sections.map(({ title }) => title),
    [
      'الحل',
      'استخراج علاقة ثابت فتل السلك',
      'كتابة علاقة الدور',
      'كتابة دوري النواسين',
      'نسبة دور النواسين',
    ],
  );

  const formulas = sections
    .flatMap(({ content }) => content)
    .flatMap(({ latex, steps = [] }) => [latex, ...steps.map(({ latex: stepLatex }) => stepLatex)])
    .filter(Boolean);
  assert.ok(formulas.some((latex) => latex.includes('k=k\\prime\\frac{(2r)^4}{l}')));
  assert.ok(formulas.some((latex) => latex.includes('T_0=\\mathrm{const}\\sqrt{l}')));
  assert.ok(formulas.some((latex) => latex.includes('T_{01}=\\mathrm{const}\\sqrt{l_1}')));
  assert.ok(formulas.some((latex) => latex.includes('\\frac{T_{01}}{T_{02}}')));
  assert.ok(formulas.some((latex) => latex.includes('l_1=4l_2')));
  formulas.forEach((latex) => katex.renderToString(latex, { displayMode: true, throwOnError: true, strict: 'error' }));
});
