import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { torsionProblemSections } from './torsion-problems.js';

test('torsion problems are grouped in lesson, general, then comprehensive order', () => {
  const [lessonSection, generalSection, comprehensiveSection, methodSection] = torsionProblemSections;
  assert.deepEqual(
    torsionProblemSections.map(({ title }) => title),
    ['مسائل الدرس وتطبيقاته', 'المسائل العامة', 'المسائل الشاملة', 'طريقة حل مسائل نواس الفتل'],
  );
  assert.deepEqual(
    lessonSection.questions.map(({ title }) => title),
    [
      'المسألة الأولى — تطبيق الدرس الأول: القرص المتجانس',
      'المسألة الثانية — تطبيق الدرس الثاني: ساق وكتلتان نقطيتان',
      'المسألة الثالثة — تطبيق الدرس الثالث: الساق وسلك الفتل',
      'المسألة الرابعة — تطبيقات الدرس: تغيّر طول السلك وتقسيمه',
    ],
  );
  assert.deepEqual(
    generalSection.questions.map(({ title }) => title),
    ['المسألة الخامسة — مسألة عامة — الميقاتية', 'المسألة السادسة — مسألة عامة — نواس الفتل'],
  );
  assert.deepEqual(
    comprehensiveSection.questions.map(({ title }) => title),
    ['المسألة السابعة — مسألة شاملة — الفقرة الفتلية', 'المسألة الثامنة — مسألة شاملة — الفقرة C (نواس الفتل)'],
  );

  const allQuestions = [
    ...lessonSection.questions,
    ...generalSection.questions,
    ...comprehensiveSection.questions,
  ];
  assert.equal(allQuestions.length, 8);
  assert.ok(allQuestions.every(({ sources }) => sources));
  assert.equal(new Set(allQuestions.map(({ title }) => title)).size, allQuestions.length);

  allQuestions.forEach((problem) => {
    const answerFrames = problem.answer.filter(({ type }) => type === 'workedCase');
    assert.equal(answerFrames.length, problem.requirements.length, problem.title);
    answerFrames.forEach((frame, index) => {
      assert.ok(frame.title.startsWith(`الطلب ${index + 1} —`), problem.title);
    });

    [problem.statement, ...problem.requirements].filter(Boolean).forEach((text) => {
      [...text.matchAll(/\$([^$]+)\$/g)]
        .forEach(([, latex]) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
    });
  });

  assert.match(lessonSection.questions[0].sources, /دفتر البيان.*PDF ص 34/);
  assert.match(lessonSection.questions[1].sources, /دفتر البيان.*PDF ص 35/);
  assert.match(lessonSection.questions[2].sources, /دفتر البيان.*PDF ص 36–37/);
  assert.equal(lessonSection.questions[2].requirements.length, 6);
  assert.deepEqual(
    lessonSection.questions[2].requirements,
    [
      'احسب ثابت الفتل $k$ واكتب تابع المطال الزاوي للساق قبل إضافة الكتلتين.',
      'احسب السرعة الزاوية عند المرور الأول والثاني بوضع التوازن، ثم احسب التسارع الزاوي عند $\\bar{\\theta}=-\\frac{\\pi}{6}\\,\\mathrm{rad}$.',
      'بعد تثبيت الكتلتين النقطيتين عند طرفي الساق احسب $I_\\Delta$ الجديد والدور الخاص الجديد.',
      'إذا ضوعف طول سلك الفتل مع ثبات مادته وقطره احسب نسبة $\\frac{k^{\\prime}}{k}$ ونسبة $\\frac{T_0^{\\prime}}{T_0}$.',
      'إذا قُسم السلك إلى نصفيه المتساويين وعُلقت بهما الساق إلى أعلى وإلى أسفل احسب $k_{\\mathrm{eq}}$ والدور الجديد.',
      'إذا قُسم السلك إلى جزأين طولهما $\\frac{L}{3}$ و$\\frac{2L}{3}$ وعُلقت بهما الساق احسب $k_{\\mathrm{eq}}$ والدور الجديد.',
    ],
  );
  const thirdLesson = lessonSection.questions[2];
  assert.equal(thirdLesson.answer.filter(({ type }) => type === 'workedCase').length, 6);
  const thirdLessonMath = thirdLesson.answer
    .flatMap(({ steps = [] }) => steps)
    .map(({ latex = '' }) => latex)
    .join(' ');
  const thirdLessonExplanations = thirdLesson.answer
    .flatMap(({ steps = [] }) => steps)
    .map(({ text = '' }) => text)
    .join(' ');
  assert.ok(thirdLessonExplanations.includes('$T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}$'));
  [...thirdLessonExplanations.matchAll(/\$([^$]+)\$/g)]
    .forEach(([, latex]) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
  assert.ok(thirdLessonMath.includes('8\\times10^{-2}'));
  assert.ok(thirdLessonMath.includes('\\frac{2\\pi^3}{3}'));
  assert.ok(thirdLessonMath.includes('8\\times10^{-3}'));
  assert.ok(thirdLessonMath.includes('\\boxed{T_0^{\\prime}=2\\,\\mathrm{s}}'));
  assert.ok(thirdLessonMath.includes('\\boxed{T_0^{\\prime}=0.5\\,\\mathrm{s}}'));
  assert.ok(thirdLessonMath.includes('\\frac{\\sqrt2}{3}'));
  assert.match(lessonSection.questions[3].sources, /PDF ص 33 و38/);
  const fourthLessonExplanations = lessonSection.questions[3].answer
    .flatMap(({ steps = [] }) => steps)
    .map(({ text = '' }) => text)
    .join(' ');
  assert.ok(fourthLessonExplanations.includes('$\\frac{1}{\\sqrt{k}}$'));
  [...fourthLessonExplanations.matchAll(/\$([^$]+)\$/g)]
    .forEach(([, latex]) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));

  assert.deepEqual(lessonSection.questions[0].requirements, [
    'احسب الدور الخاص للنواس.',
    'استنتج تابع المطال الزاوي $\\bar{\\theta}(t)$ من الشكل العام.',
    'احسب الطاقة الكامنة والطاقة الحركية عندما يكون المطال الزاوي $\\bar{\\theta}=\\frac{\\pi}{8}\\,\\mathrm{rad}$.',
  ]);
  assert.deepEqual(lessonSection.questions[1].requirements, [
    'استنتج تابع المطال الزاوي $\\bar{\\theta}(t)$ من الشكل العام للحركة.',
    'احسب قيمة السرعة الزاوية عند مرور الساق بوضع التوازن للمرة الأولى.',
    'احسب طول الساق $L$.',
  ]);
  assert.equal(
    lessonSection.questions[0].answer.filter(({ type }) => type === 'workedCase').length,
    3,
  );
  const firstLessonSecondRequest = lessonSection.questions[0].answer
    .find(({ title }) => title.includes('الطلب 2'));
  assert.equal(firstLessonSecondRequest.steps.length, 4);
  assert.match(firstLessonSecondRequest.steps[1].latex, /\\omega_0=\\frac\{2\\pi\}\{T_0\}/);
  assert.match(firstLessonSecondRequest.steps[3].latex, /\\boxed\{\\bar\{\\theta\}\(t\)=.*\\mathrm\{rad\}\}/);
  assert.doesNotMatch(JSON.stringify(firstLessonSecondRequest.steps), /\\bar\{\\omega\}\(t\).*\\bar\{\\alpha\}/);
  assert.equal(
    lessonSection.questions[1].answer.filter(({ type }) => type === 'workedCase').length,
    3,
  );
  assert.ok(lessonSection.questions[1].knownLatex);
  assert.ok(lessonSection.questions[1].unknownLatex);
  assert.ok(lessonSection.questions[1].methodLatex);
  const secondLessonFirstRequest = lessonSection.questions[1].answer
    .find(({ title }) => title.includes('الطلب 1'));
  assert.equal(secondLessonFirstRequest.steps.length, 4);
  assert.match(secondLessonFirstRequest.steps[2].latex, /cos\\varphi=1/);
  assert.match(secondLessonFirstRequest.steps[3].latex, /\\sin\\varphi=0/);
  const secondLessonSecondRequest = lessonSection.questions[1].answer
    .find(({ title }) => title.includes('الطلب 2'));
  assert.equal(secondLessonSecondRequest.steps.length, 4);
  assert.match(secondLessonSecondRequest.steps[1].text, /نستخدم قانون مشتقة المطال/);
  assert.match(secondLessonSecondRequest.steps[1].text, /القوانين البديلة/);
  assert.doesNotMatch(JSON.stringify(secondLessonSecondRequest), /حل إضافي|θ=0|θ̄=0|theta=0|عند θ̄ = 0/);
  const secondLessonThirdRequest = lessonSection.questions[1].answer
    .find(({ title }) => title.includes('الطلب 3'));
  assert.equal(secondLessonThirdRequest.steps.length, 6);
  const thirdRequestJson = JSON.stringify(secondLessonThirdRequest);
  assert.doesNotMatch(thirdRequestJson, /\\times10\^\{-[34]\}/);
  assert.ok(secondLessonThirdRequest.steps.some(({ latex }) => latex.includes('0.016')));
  assert.ok(secondLessonThirdRequest.steps.some(({ latex }) => latex.includes('0.125L^2')));
  assert.ok(secondLessonThirdRequest.steps.some(({ latex }) => latex.includes('0.0025')));
  assert.ok(secondLessonThirdRequest.steps.some(({ latex }) => latex.includes('L=0.20')));
  assert.match(JSON.stringify(lessonSection.questions[0].answer), /حل إضافي/);
  assert.ok(generalSection.questions[0].sources.includes('PDF ص 39'));
  assert.ok(generalSection.questions[1].sources.includes('PDF ص 51'));

  const lessonSolutions = lessonSection.questions
    .flatMap(({ answer }) => answer)
    .flatMap(({ steps = [] }) => steps)
    .map(({ latex = '' }) => latex)
    .join(' ');
  assert.ok(lessonSolutions.includes('\\boxed{T_0^{\\prime}=0.5\\,\\mathrm{s}}'));
  assert.ok(lessonSolutions.includes('\\frac{\\sqrt2}{3}'));

  const comprehensiveProblem = comprehensiveSection.questions.find(({ title }) => title.includes('الثامنة'));
  assert.equal(comprehensiveProblem.requirements.length, 5);

  allQuestions
    .flatMap(({ answer, statementLatex }) => [
      statementLatex,
      ...answer.flatMap(({ latex, steps = [] }) => [
        latex,
        ...steps.map(({ latex: stepLatex }) => stepLatex),
      ]),
    ])
    .filter(Boolean)
    .forEach((latex) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));

  const [method] = methodSection.questions;
  assert.match(method.sources, /ملاحظات الفيزياء للأستاذ أنس أحمد.*PDF ص 4/);
  const methodTree = method.answer.find(({ type }) => type === 'tree');
  assert.ok(methodTree);
  assert.equal(methodTree.branches.length, 2);
  assert.match(methodTree.branches[0].title, /إضافة كتل/);
  assert.match(methodTree.branches[1].title, /تقسيم سلك الفتل/);
  const methodTreeMath = [
    methodTree.rootLatex,
    ...methodTree.branches.flatMap(({ steps }) => steps.map(({ latex = '' }) => latex)),
  ];
  methodTreeMath.forEach((latex) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
  const methodTreeExplanations = methodTree.branches
    .flatMap(({ steps }) => steps)
    .map(({ text }) => text)
    .join(' ');
  [...methodTreeExplanations.matchAll(/\$([^$]+)\$/g)]
    .forEach(([, latex]) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
});

test('Bayan general problem 5 torsion parts have separate worked solutions', () => {
  const section = torsionProblemSections.find(({ title }) => title === 'المسائل العامة');
  const problem = section.questions.find(({ title }) => title === 'المسألة السادسة — مسألة عامة — نواس الفتل');

  assert.ok(problem);
  assert.ok(problem.sources.includes('PDF ص 51'));
  assert.equal(problem.requirements.length, 2);

  const frames = problem.answer.filter(({ type }) => type === 'workedCase');
  assert.equal(frames.length, problem.requirements.length);
  frames.forEach((frame, index) => {
    assert.ok(frame.title.startsWith(`الطلب ${index + 1} —`));
  });

  const solutionMath = frames.flatMap(({ steps }) => steps).map(({ latex }) => latex).join(' ');
  assert.ok(solutionMath.includes('0.1\\,\\mathrm{N\\,m\\,rad^{-1}}'));
  assert.ok(solutionMath.includes('-0.5\\,\\mathrm{rad\\,s^{-2}}'));

  [problem.statementLatex, ...frames.flatMap(({ steps }) => steps.map(({ latex }) => latex))]
    .forEach((latex) => katex.renderToString(latex, { throwOnError: true, strict: 'error' }));
});
