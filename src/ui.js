import einsteinArtwork from './scene/عالِم الفيزياء ومعادلات النجاح.png';
import springTheory8Diagram from './scene/spring-theory-8-diagram.webp';
import springTheory9Diagram from './scene/spring-theory-9-diagram.svg';
import simplePendulumTheory3Diagram from './scene/simple-pendulum-theory-3-diagram.svg';
import compoundSimplePendulumQ15Diagram from './scene/compound-simple-pendulum-q15-diagram.svg';
import { createDisplacementTool } from './displacement.js';
import { createTorsionDisplacementTool } from './torsion-displacement.js';
import {
  G,
  SMALL_ANGLE,
  largeAmplitudePeriod,
  springInitial,
  springPhaseFromInitial,
} from './physics.js';
import { springTheorySections } from './spring-theory-questions.js';
import { springProblemSections } from './spring-problems.js';
import { springNotebookProblemSections } from './spring-notebook-problems.js';
import { compoundTheorySections } from './compound-theory-questions.js';
import { compoundProblemSections } from './compound-problems.js';
import { compoundMultipleChoiceSections } from './compound-multiple-choice.js';
import { torsionTheorySections } from './torsion-theory-questions.js';
import { torsionMultipleChoiceSections } from './torsion-multiple-choice.js';
import { torsionProblemSections } from './torsion-problems.js';
import { simpleTheorySections, simpleProblemSections } from './simple-pendulum-questions.js';
import {
  springMultipleChoiceSections,
  shuffleSpringMultipleChoiceQuestions,
} from './spring-multiple-choice.js';
import { gsap } from 'gsap';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { ACCESS_CODE_COUNT, createLocalAccessManager } from './access-codes.js';
import { applyAppearance, saveSessionPreferences } from './session-preferences.js';

const equationResizeObservers = new WeakMap();
const equationVisibilityObservers = new WeakMap();

function equationMarkup(latex, displayMode = false) {
  const escapedLatex = latex.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
  const displayClass = displayMode ? ' class="katex-display"' : '';
  return `<span${displayClass} data-katex="${escapedLatex}"></span>`;
}

function torsionInertiaNotation(kind) {
  return `<span class="torsion-inertia-notation" dir="ltr">I<sub>Δ/<span dir="rtl">${kind}</span></sub></span>`;
}

function torsionInertiaEquation(kind, latex) {
  return `<span class="torsion-inertia-equation" dir="ltr">${torsionInertiaNotation(kind)}${equationMarkup(latex)}</span>`;
}

function torsionInertiaCompositionEquation() {
  return `<span class="torsion-inertia-equation" dir="ltr">${equationMarkup('I_\\Delta=')}${torsionInertiaNotation('ساق')}${equationMarkup('+2')}${torsionInertiaNotation('كتلة')}${equationMarkup('=\\frac{ML^2}{12}+2mr^2')}</span>`;
}

// Each branch family gets its own accent color; the legend under the diagram
// is generated from this map so it always matches the rendered branches.
const inertiaAccents = {
  'جسم': { className: 'inertia-accent-orange', label: 'جسم متجانس' },
  'قرص': { className: 'inertia-accent-sky', label: 'قرص' },
  'ساق': { className: 'inertia-accent-gold', label: 'ساق' },
  'نقطة': { className: 'inertia-accent-violet', label: 'كتلة نقطية' },
};

function inertiaAccent(kind) {
  return inertiaAccents[kind] ?? inertiaAccents['ساق'];
}

function inertiaTreeLegend(entries) {
  return `
    <ul class="inertia-tree-legend" aria-label="مفتاح ألوان فروع المخطط">
      ${entries.map(({ className, label }) => `<li class="${className}"><span class="inertia-tree-legend-dot" aria-hidden="true"></span>${label}</li>`).join('')}
    </ul>`;
}

function inertiaTreeTools() {
  return `
    <div class="inertia-tree-tools">
      <div class="inertia-tree-toolbar">
        <button type="button" class="inertia-tree-mode-toggle" aria-pressed="false" hidden>عرض الشجرة كاملة</button>
      </div>
    </div>`;
}

function inertiaDecompositionMarkup(components) {
  const legendKinds = [];
  const rememberKind = (kind) => {
    if (kind && !legendKinds.includes(kind)) legendKinds.push(kind);
  };
  components.forEach(({ kind, branches }) => {
    rememberKind(kind);
    branches?.forEach(({ kind: branchKind }) => rememberKind(branchKind));
  });
  const legend = inertiaTreeLegend(legendKinds.map((kind) => inertiaAccent(kind)));

  return `
    <div class="inertia-tree-stage">
      <div class="inertia-decomposition" dir="ltr" tabindex="0" role="region" aria-label="معادلة عزم العطالة الكلي؛ تنقل بين عزوم الأجزاء">
        <span class="inertia-decomposition-total">${equationMarkup('I_\\Delta=')}</span>
        ${components.map(({ kind, formula, condition, branches, operator = '+' }, index) => `
          <section class="inertia-decomposition-component ${inertiaAccent(kind).className}">
            <div class="inertia-decomposition-formula">${index ? `<span class="inertia-decomposition-operator" aria-hidden="true">${operator}</span>` : ''}${torsionInertiaNotation(kind)}${equationMarkup(formula)}</div>
            <span class="inertia-decomposition-arrow" aria-hidden="true">↓</span>
            <p dir="rtl">${condition}</p>
            ${branches ? `<div class="inertia-decomposition-branches">${branches.map(({ kind: branchKind, formula: branchFormula, condition: branchCondition, title }, branchIndex) => `
              <section class="inertia-decomposition-branch ${inertiaAccent(branchKind).className}" dir="rtl">
                <h6><span class="inertia-branch-index" aria-hidden="true">${branchIndex + 1}</span><span>${title || branchKind}</span></h6>
                <span class="inertia-decomposition-arrow" aria-hidden="true">↓</span>
                <div class="inertia-decomposition-branch-law">${torsionInertiaEquation(branchKind, `=${branchFormula}`)}</div>
                <p>${branchCondition}</p>
              </section>
            `).join('')}</div>` : ''}
          </section>
        `).join('')}
      </div>
    </div>
    ${legend}
    ${inertiaTreeTools()}
    <p class="inertia-tree-hint">اسحب داخل المخطط أفقياً لاستعراض بقية الفروع</p>`;
}

function compoundInertiaTreeMarkup() {
  const legend = inertiaTreeLegend([
    { className: 'inertia-accent-gold', label: 'الساق المتجانسة' },
    { className: 'inertia-accent-sky', label: 'الكتلة النقطية m′' },
    { className: 'inertia-accent-violet', label: 'الكتلة النقطية m″' },
  ]);
  return `
    <div class="inertia-tree-stage">
      <div class="compound-inertia-tree" dir="ltr" tabindex="0" role="region" aria-label="مخطط تفكيك عزم العطالة في النواس المركب">
        <div class="compound-inertia-tree-inner">
          <section class="compound-inertia-tree-root" dir="rtl">
            <h6>عزم عطالة الجملة حول محور التعليق Δ</h6>
            <div class="compound-inertia-tree-root-equation">${equationMarkup('I_\\Delta=I_{C,\\mathrm{rod}}+My_C^2+m\\prime r\\prime^2+m^{\\prime\\prime}r^{\\prime\\prime 2}')}</div>
            <span class="inertia-decomposition-arrow" aria-hidden="true">↓</span>
          </section>
          <div class="compound-inertia-tree-branches">
            <section class="compound-inertia-tree-node inertia-accent-gold" dir="rtl">
              <span class="inertia-branch-index compound-inertia-tree-node-index" aria-hidden="true">1</span>
              <h6>الساق المتجانسة</h6>
              <div class="compound-inertia-tree-node-equation">${equationMarkup('I_{\\Delta,\\mathrm{rod}}=I_{C,\\mathrm{rod}}+My_C^2')}</div>
              <p>نستخدم مبرهنة المحاور المتوازية لنقل العزم من مركز الساق C إلى محور التعليق Δ.</p>
              <div class="compound-inertia-tree-subbranches">
                <div>
                  <small><span class="inertia-branch-index" aria-hidden="true">1</span>عزم الساق حول مركزها C</small>
                  <div class="compound-inertia-tree-subbranch-equation">${equationMarkup('I_{C,\\mathrm{rod}}=\\frac{M\\ell^2}{12}')}</div>
                </div>
                <div>
                  <small><span class="inertia-branch-index" aria-hidden="true">2</span>أثر انتقال المحور</small>
                  <div class="compound-inertia-tree-subbranch-equation">${equationMarkup('My_C^2')}</div>
                </div>
              </div>
            </section>
            <section class="compound-inertia-tree-node inertia-accent-sky" dir="rtl">
              <span class="inertia-branch-index compound-inertia-tree-node-index" aria-hidden="true">2</span>
              <h6>الكتلة النقطية m′</h6>
              <div class="compound-inertia-tree-node-equation">${equationMarkup('I_{m\\prime}=m\\prime r\\prime^2')}</div>
              <p>m′ كتلتها، وr′ بعدها عن محور التعليق Δ.</p>
            </section>
            <section class="compound-inertia-tree-node inertia-accent-violet" dir="rtl">
              <span class="inertia-branch-index compound-inertia-tree-node-index" aria-hidden="true">3</span>
              <h6>الكتلة النقطية m″</h6>
              <div class="compound-inertia-tree-node-equation">${equationMarkup('I_{m^{\\prime\\prime}}=m^{\\prime\\prime}r^{\\prime\\prime 2}')}</div>
              <p>m″ كتلتها، وr″ بعدها عن محور التعليق Δ.</p>
            </section>
          </div>
        </div>
      </div>
    </div>
    ${legend}
    ${inertiaTreeTools()}
    <p class="inertia-tree-hint">اسحب داخل المخطط أفقياً لاستعراض بقية الفروع</p>
    <section class="compound-inertia-symbol-key" dir="rtl" aria-label="دلالات رموز عزم العطالة">
          <h6>دلالات الرموز</h6>
          <dl>
            <div><dt>${equationMarkup('I_\\Delta')}</dt><dd>عزم عطالة الجملة حول محور التعليق Δ.</dd></div>
            <div><dt>${equationMarkup('I_{C,\\mathrm{rod}}')}</dt><dd>عزم عطالة الساق حول مركزها C.</dd></div>
            <div><dt>${equationMarkup('M')}</dt><dd>كتلة الساق المتجانسة.</dd></div>
            <div><dt>${equationMarkup('\\ell')}</dt><dd>طول الساق.</dd></div>
            <div><dt>${equationMarkup('y_C')}</dt><dd>بعد مركز الساق C عن محور التعليق Δ.</dd></div>
            <div><dt>${equationMarkup('m\\prime,\\ m^{\\prime\\prime}')}</dt><dd>كتلتا النقطتين المرفقتين بالساق.</dd></div>
            <div><dt>${equationMarkup('r\\prime,\\ r^{\\prime\\prime}')}</dt><dd>بعدا الكتلتين عن محور التعليق Δ.</dd></div>
            <div><dt>${equationMarkup('C,\\ \\Delta')}</dt><dd>C مركز الساق، وΔ محور الدوران المار بنقطة التعليق.</dd></div>
          </dl>
        </section>`;
}

function renderEquations(root) {
  equationResizeObservers.get(root)?.disconnect();
  equationVisibilityObservers.get(root)?.disconnect();
  const resizeObserver = new ResizeObserver((entries) => {
    entries.forEach(({ target }) => fitEquationToField(target));
  });
  equationResizeObservers.set(root, resizeObserver);

  const equations = [...root.querySelectorAll('[data-katex]')];
  if (typeof IntersectionObserver === 'undefined') {
    equations.forEach((element) => {
      if (element.dataset.katexRendered) {
        if (element.classList.contains('katex-display')) resizeObserver.observe(element);
      } else {
        renderEquation(element, resizeObserver);
      }
    });
    return;
  }

  const visibilityObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      renderEquation(target, resizeObserver);
    });
  }, { rootMargin: '320px 0px' });
  equationVisibilityObservers.set(root, visibilityObserver);

  equations.forEach((element) => {
    if (element.dataset.katexRendered) {
      if (element.classList.contains('katex-display')) resizeObserver.observe(element);
    } else {
      visibilityObserver.observe(element);
    }
  });
}

function renderEquation(element, resizeObserver) {
  if (element.dataset.katexRendered) return;
  katex.render(element.dataset.katex, element, {
    throwOnError: false,
    displayMode: element.classList.contains('katex-display'),
  });
  element.dataset.katexRendered = 'true';
  localizeRodNotation(element);
  if (element.classList.contains('katex-display')) resizeObserver.observe(element);
}

function localizeRodNotation(equation) {
  equation.querySelectorAll('.katex-html .mord.mathrm, .katex-mathml mi').forEach((term) => {
    if (term.textContent !== 'rod') return;
    term.textContent = 'ساق';
    term.classList.add('katex-arabic-term');
    term.setAttribute('dir', 'rtl');
  });
}

function fitEquationToField(display) {
  const equation = display.querySelector('.katex');
  if (!equation || !display.clientWidth) return;

  equation.style.fontSize = '';
  const equationWidth = equation.getBoundingClientRect().width;
  const availableWidth = display.clientWidth;
  if (equationWidth > availableWidth) {
    equation.style.fontSize = `${(availableWidth / equationWidth) * 100}%`;
  }
}

function appendMath(element, latex, className = '') {
  const math = document.createElement('span');
  math.className = className || 'spring-qa-math';
  math.dir = 'ltr';
  math.innerHTML = equationMarkup(latex, true);
  element.append(math);
  return math;
}

function appendInlineMath(element, latex, className = '') {
  const math = document.createElement('span');
  if (className) math.className = className;
  math.dir = 'ltr';
  math.innerHTML = equationMarkup(latex);
  element.append(math);
  return math;
}

function appendMathText(element, text) {
  text.split(/(\$[^$]+\$)/g).forEach((part) => {
    if (part.startsWith('$') && part.endsWith('$')) {
      appendInlineMath(element, part.slice(1, -1));
    } else {
      element.append(document.createTextNode(part));
    }
  });
}

function createStepsPanel(steps) {
  const panel = document.createElement('div');
  panel.className = 'spring-qa-steps';
  steps.forEach(({ step, text, latex }) => {
    const row = document.createElement('div');
    row.className = 'spring-qa-step';
    const number = document.createElement('span');
    number.className = 'spring-qa-step-number';
    number.textContent = step;
    const content = document.createElement('div');
    content.className = 'spring-qa-step-content';
    row.append(number);
    if (text) {
      const explanation = document.createElement('span');
      explanation.className = 'spring-qa-step-description';
      appendMathText(explanation, text);
      content.append(explanation);
    }
    if (latex) appendMath(content, latex, 'spring-qa-step-math');
    row.append(content);
    panel.append(row);
  });
  return panel;
}

const compoundProblemDiagrams = {
  'rod-point-mass': {
    caption: 'الساق المتجانسة وموضع الكتلة النقطية ومحور التعليق',
    svg: `<svg viewBox="0 0 320 180" role="img" aria-label="ساق متجانسة معلقة من طرفها، عليها كتلة نقطية ومحور التعليق موضح">
      <path d="M92 25H228M160 25V41" class="spring-qa-problem-diagram-support"/>
      <circle cx="160" cy="43" r="5" class="spring-qa-problem-diagram-pivot"/>
      <path d="M160 43V151" class="spring-qa-problem-diagram-rod"/>
      <path d="M160 43L105 136" class="spring-qa-problem-diagram-guide"/>
      <circle cx="160" cy="91" r="4" class="spring-qa-problem-diagram-center"/>
      <circle cx="160" cy="115" r="8" class="spring-qa-problem-diagram-mass"/>
      <path d="M143 67A31 31 0 0 0 135 80" class="spring-qa-problem-diagram-motion"/>
      <path d="M135 80l-1-8 7 4" class="spring-qa-problem-diagram-motion"/>
      <path d="M181 44V91M181 91V115" class="spring-qa-problem-diagram-dimension"/>
      <text x="169" y="84" class="spring-qa-problem-diagram-label">G</text>
      <text x="174" y="119" class="spring-qa-problem-diagram-label">m′</text>
      <text x="188" y="70" class="spring-qa-problem-diagram-label">L/2</text>
      <text x="188" y="108" class="spring-qa-problem-diagram-label">r′</text>
      <text x="118" y="67" class="spring-qa-problem-diagram-label">θ₀</text>
      <text x="167" y="148" class="spring-qa-problem-diagram-label">L</text>
      <text x="169" y="52" class="spring-qa-problem-diagram-label">Δ</text>
    </svg>`,
  },
  'two-masses-on-rod': {
    caption: 'ساق خفيفة وكتلتان على بعدين مختلفين من المحور',
    svg: `<svg viewBox="0 0 320 180" role="img" aria-label="ساق خفيفة معلقة من طرفها وتحمل كتلتين نقطيتين">
      <path d="M92 25H228M160 25V40" class="spring-qa-problem-diagram-support"/>
      <circle cx="160" cy="42" r="5" class="spring-qa-problem-diagram-pivot"/>
      <path d="M160 42V150" class="spring-qa-problem-diagram-rod"/>
      <path d="M160 42L111 138" class="spring-qa-problem-diagram-guide"/>
      <circle cx="160" cy="78" r="9" class="spring-qa-problem-diagram-mass"/>
      <circle cx="160" cy="150" r="11" class="spring-qa-problem-diagram-mass"/>
      <path d="M181 43V78M181 78V150" class="spring-qa-problem-diagram-dimension"/>
      <path d="M142 62A30 30 0 0 0 135 75" class="spring-qa-problem-diagram-motion"/>
      <text x="177" y="76" class="spring-qa-problem-diagram-label">m₁</text>
      <text x="178" y="154" class="spring-qa-problem-diagram-label">m₂</text>
      <text x="188" y="65" class="spring-qa-problem-diagram-label">r₁</text>
      <text x="188" y="119" class="spring-qa-problem-diagram-label">r₂</text>
      <text x="116" y="66" class="spring-qa-problem-diagram-label">θ₀</text>
      <text x="168" y="52" class="spring-qa-problem-diagram-label">Δ</text>
    </svg>`,
  },
  'ring-rim-pivot': {
    caption: 'الحلقة معلقة من نقطة على محيطها؛ المسافة إلى مركزها R',
    svg: `<svg viewBox="0 0 320 180" role="img" aria-label="حلقة معلقة من نقطة على محيطها مع نصف القطر إلى مركز العطالة">
      <path d="M80 27H240M160 27V40" class="spring-qa-problem-diagram-support"/>
      <circle cx="160" cy="42" r="5" class="spring-qa-problem-diagram-pivot"/>
      <circle cx="160" cy="98" r="48" class="spring-qa-problem-diagram-ring"/>
      <circle cx="160" cy="98" r="4" class="spring-qa-problem-diagram-center"/>
      <path d="M160 48V91" class="spring-qa-problem-diagram-dimension"/>
      <path d="M160 98V151" class="spring-qa-problem-diagram-guide"/>
      <text x="170" y="77" class="spring-qa-problem-diagram-label">R</text>
      <text x="169" y="104" class="spring-qa-problem-diagram-label">G</text>
      <text x="169" y="50" class="spring-qa-problem-diagram-label">Δ</text>
    </svg>`,
  },
  'asymmetric-center-pivot': {
    caption: 'كتلتان على طرفي الساق ومحور عند المنتصف؛ مركز العطالة نحو الكتلة الأكبر',
    svg: `<svg viewBox="0 0 320 180" role="img" aria-label="ساق خفيفة بمحور مركزي وكتلة أكبر أسفل المحور">
      <path d="M160 23V43" class="spring-qa-problem-diagram-support"/>
      <path d="M160 42V150" class="spring-qa-problem-diagram-rod"/>
      <circle cx="160" cy="42" r="5" class="spring-qa-problem-diagram-pivot"/>
      <circle cx="160" cy="42" r="9" class="spring-qa-problem-diagram-mass"/>
      <circle cx="160" cy="150" r="12" class="spring-qa-problem-diagram-mass"/>
      <circle cx="160" cy="63" r="4" class="spring-qa-problem-diagram-center"/>
      <path d="M184 47V63M184 63V149" class="spring-qa-problem-diagram-dimension"/>
      <path d="M160 25L111 131" class="spring-qa-problem-diagram-guide"/>
      <path d="M143 61A29 29 0 0 0 136 74" class="spring-qa-problem-diagram-motion"/>
      <text x="178" y="45" class="spring-qa-problem-diagram-label">m₁</text>
      <text x="179" y="154" class="spring-qa-problem-diagram-label">m₂</text>
      <text x="190" y="60" class="spring-qa-problem-diagram-label">d</text>
      <text x="190" y="110" class="spring-qa-problem-diagram-label">L/2</text>
      <text x="167" y="70" class="spring-qa-problem-diagram-label">G</text>
      <text x="117" y="65" class="spring-qa-problem-diagram-label">θ₀</text>
    </svg>`,
  },
  'disk-axis-comparison': {
    caption: 'مقارنة القرص المعلق من المماس مع القرص ذي الكتلة النقطية حول محوره المركزي',
    svg: `<svg viewBox="0 0 360 180" role="img" aria-label="رسم حالتين: قرص حول محور مماس وقرص حول محور مركزي مع كتلة على المحيط">
      <path d="M35 32H151M93 32V48" class="spring-qa-problem-diagram-support"/>
      <circle cx="93" cy="50" r="5" class="spring-qa-problem-diagram-pivot"/>
      <circle cx="93" cy="100" r="42" class="spring-qa-problem-diagram-ring"/>
      <circle cx="93" cy="100" r="4" class="spring-qa-problem-diagram-center"/>
      <path d="M93 57V93" class="spring-qa-problem-diagram-dimension"/>
      <text x="102" y="76" class="spring-qa-problem-diagram-label">R</text>
      <text x="83" y="164" class="spring-qa-problem-diagram-label">أ</text>
      <circle cx="264" cy="100" r="42" class="spring-qa-problem-diagram-ring"/>
      <circle cx="264" cy="100" r="5" class="spring-qa-problem-diagram-pivot"/>
      <circle cx="306" cy="100" r="9" class="spring-qa-problem-diagram-mass"/>
      <path d="M270 100H298" class="spring-qa-problem-diagram-dimension"/>
      <text x="280" y="91" class="spring-qa-problem-diagram-label">R</text>
      <text x="244" y="164" class="spring-qa-problem-diagram-label">ب</text>
      <text x="273" y="118" class="spring-qa-problem-diagram-label">m′</text>
    </svg>`,
  },
  'unequal-masses-center-pivot': {
    caption: 'كتلتان مختلفتان على طرفي ساق ومحور في المنتصف؛ يزيح مركز العطالة نحو m₂',
    svg: `<svg viewBox="0 0 320 180" role="img" aria-label="ساق خفيفة حول محور مركزي، كتلة m1 أعلى وكتلة m2 أثقل أسفل">
      <path d="M160 23V43" class="spring-qa-problem-diagram-support"/>
      <path d="M160 42V150" class="spring-qa-problem-diagram-rod"/>
      <circle cx="160" cy="96" r="6" class="spring-qa-problem-diagram-pivot"/>
      <circle cx="160" cy="42" r="9" class="spring-qa-problem-diagram-mass"/>
      <circle cx="160" cy="150" r="13" class="spring-qa-problem-diagram-mass"/>
      <circle cx="160" cy="107" r="4" class="spring-qa-problem-diagram-center"/>
      <path d="M181 43V96M181 96V150M197 96V107" class="spring-qa-problem-diagram-dimension"/>
      <path d="M160 25L111 132" class="spring-qa-problem-diagram-guide"/>
      <path d="M143 60A29 29 0 0 0 136 73" class="spring-qa-problem-diagram-motion"/>
      <text x="177" y="46" class="spring-qa-problem-diagram-label">m₁</text>
      <text x="180" y="154" class="spring-qa-problem-diagram-label">m₂</text>
      <text x="188" y="75" class="spring-qa-problem-diagram-label">L/2</text>
      <text x="188" y="130" class="spring-qa-problem-diagram-label">L/2</text>
      <text x="202" y="106" class="spring-qa-problem-diagram-label">d</text>
      <text x="117" y="64" class="spring-qa-problem-diagram-label">60°</text>
    </svg>`,
  },
  'disk-with-rim-mass': {
    caption: 'القرص حول محور مماس، ثم القرص مع كتلة مساوية على محيطه ومحور يمر بالمركز',
    svg: `<svg viewBox="0 0 360 180" role="img" aria-label="حالتا القرص: تعليق مماسي، ثم قرص مع كتلة نقطية على المحيط ومحور مركزي">
      <path d="M35 32H151M93 32V48" class="spring-qa-problem-diagram-support"/>
      <circle cx="93" cy="50" r="5" class="spring-qa-problem-diagram-pivot"/>
      <circle cx="93" cy="100" r="42" class="spring-qa-problem-diagram-ring"/>
      <circle cx="93" cy="100" r="4" class="spring-qa-problem-diagram-center"/>
      <text x="83" y="164" class="spring-qa-problem-diagram-label">أ</text>
      <circle cx="264" cy="100" r="42" class="spring-qa-problem-diagram-ring"/>
      <circle cx="264" cy="100" r="5" class="spring-qa-problem-diagram-pivot"/>
      <circle cx="306" cy="100" r="9" class="spring-qa-problem-diagram-mass"/>
      <path d="M270 100H298" class="spring-qa-problem-diagram-dimension"/>
      <text x="244" y="164" class="spring-qa-problem-diagram-label">ب</text>
      <text x="273" y="118" class="spring-qa-problem-diagram-label">m′=m</text>
      <text x="270" y="91" class="spring-qa-problem-diagram-label">r</text>
    </svg>`,
  },
};

function createCompoundProblemIllustration(diagramId) {
  const diagram = compoundProblemDiagrams[diagramId];
  if (!diagram) throw new Error(`Unknown compound problem diagram: ${diagramId}`);

  const figure = document.createElement('figure');
  figure.className = 'spring-qa-problem-illustration';
  const template = document.createElement('template');
  template.innerHTML = diagram.svg;
  figure.append(template.content);
  const caption = document.createElement('figcaption');
  caption.textContent = diagram.caption;
  figure.append(caption);
  return figure;
}

function createDisplacementPlot(points, options = {}) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const plot = { left: 100, right: 680, top: 40, bottom: 240 };
  const {
    yMin = -1,
    yMax = 1,
    yTicks = [
      { value: 1, label: '+Xₘₐₓ' },
      { value: 0, label: '0' },
      { value: -1, label: '−Xₘₐₓ' },
    ],
    yAxisLabel = 'x̅',
    ariaLabel = 'منحنى تابع المطال الجيبي خلال دور واحد',
    title = 'تابع المطال خلال دور واحد',
    curve = (fraction) => Math.cos(2 * Math.PI * fraction),
    series,
    showGuides = true,
    showMarkers = true,
  } = options;
  const x = (fraction) => plot.left + fraction * (plot.right - plot.left);
  const y = (value) => plot.bottom - ((value - yMin) / (yMax - yMin)) * (plot.bottom - plot.top);
  const centerY = y(0);
  const add = (parent, tag, attributes = {}, text = '') => {
    const element = document.createElementNS(namespace, tag);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    if (text) element.textContent = text;
    parent.append(element);
    return element;
  };

  svg.classList.add('spring-qa-plot-svg');
  svg.setAttribute('viewBox', series ? '0 0 720 330' : '0 0 720 310');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', ariaLabel);
  add(svg, 'title', {}, title);

  yTicks.forEach(({ value, label }) => {
    add(svg, 'line', {
      class: value === 0 ? 'spring-qa-plot-axis' : 'spring-qa-plot-grid',
      x1: plot.left,
      x2: plot.right,
      y1: y(value),
      y2: y(value),
    });
    add(svg, 'text', {
      class: 'spring-qa-plot-tick',
      x: plot.left - 12,
      y: y(value) + 5,
      'text-anchor': 'end',
    }, label);
  });

  add(svg, 'line', {
    class: 'spring-qa-plot-axis',
    x1: plot.left,
    x2: plot.left,
    y1: plot.top - 10,
    y2: plot.bottom + 5,
  });
  add(svg, 'line', {
    class: 'spring-qa-plot-axis',
    x1: plot.left,
    x2: plot.right + 5,
    y1: centerY,
    y2: centerY,
  });

  points.forEach(({ fraction, label, labelNumerator, labelDenominator }) => {
    if (showGuides) {
      add(svg, 'line', {
        class: 'spring-qa-plot-guide',
        x1: x(fraction),
        x2: x(fraction),
        y1: centerY,
        y2: y(curve(fraction)),
      });
    }
    add(svg, 'line', {
      class: 'spring-qa-plot-tick-mark',
      x1: x(fraction),
      x2: x(fraction),
      y1: centerY - 5,
      y2: centerY + 5,
    });
    if (labelNumerator && labelDenominator) {
      add(svg, 'text', {
        class: 'spring-qa-plot-tick',
        x: x(fraction),
        y: plot.bottom + 22,
        'text-anchor': 'middle',
      }, labelNumerator);
      add(svg, 'line', {
        class: 'spring-qa-plot-fraction-line',
        x1: x(fraction) - 13,
        x2: x(fraction) + 13,
        y1: plot.bottom + 26,
        y2: plot.bottom + 26,
      });
      add(svg, 'text', {
        class: 'spring-qa-plot-tick',
        x: x(fraction),
        y: plot.bottom + 42,
        'text-anchor': 'middle',
      }, labelDenominator);
    } else {
      add(svg, 'text', {
        class: 'spring-qa-plot-tick',
        x: x(fraction),
        y: plot.bottom + 27,
        'text-anchor': 'middle',
      }, label);
    }
  });

  const plotSeries = series ?? [{ curve, className: 'spring-qa-plot-curve' }];
  plotSeries.forEach((plotLine) => {
    const path = Array.from({ length: 101 }, (_, index) => {
      const fraction = index / 100;
      return `${index === 0 ? 'M' : 'L'}${x(fraction).toFixed(2)},${y(plotLine.curve(fraction)).toFixed(2)}`;
    }).join(' ');
    const attributes = {
      class: `spring-qa-plot-curve${plotLine.className ? ` ${plotLine.className}` : ''}`,
      d: path,
    };
    if (plotLine.color) attributes.style = `stroke: ${plotLine.color}`;
    add(svg, 'path', attributes);
  });
  if (showMarkers) {
    points.forEach(({ fraction, position }) => {
      add(svg, 'circle', {
        class: 'spring-qa-plot-point',
        cx: x(fraction),
        cy: y(position),
        r: 5,
      });
    });
  }
  if (series) {
    const legendY = 316;
    const legendStep = 205;
    series.forEach((plotLine, index) => {
      const legendX = plot.left + index * legendStep;
      const lineAttributes = {
        class: 'spring-qa-plot-legend-line',
        x1: legendX,
        x2: legendX + 24,
        y1: legendY - 5,
        y2: legendY - 5,
      };
      if (plotLine.color) lineAttributes.stroke = plotLine.color;
      add(svg, 'line', lineAttributes);
      add(svg, 'text', {
        class: 'spring-qa-plot-tick',
        x: legendX + 31,
        y: legendY,
        'text-anchor': 'start',
      }, plotLine.label);
    });
  }
  add(svg, 'text', {
    class: 'spring-qa-plot-axis-label',
    x: plot.right + 15,
    y: centerY + 5,
    'text-anchor': 'start',
  }, 't');
  add(svg, 'text', {
    class: 'spring-qa-plot-axis-label',
    x: plot.left - 10,
    y: plot.top - 20,
    'text-anchor': 'end',
  }, yAxisLabel);
  return svg;
}

const iconSvg = (name) => {
  const icons = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="M5 5l14 14M19 5L5 19"/>',
    drag: '<circle cx="8" cy="7" r="1.4" fill="currentColor" stroke="none"/><circle cx="16" cy="7" r="1.4" fill="currentColor" stroke="none"/><circle cx="8" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="8" cy="17" r="1.4" fill="currentColor" stroke="none"/><circle cx="16" cy="17" r="1.4" fill="currentColor" stroke="none"/>',
    panelCollapse: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m9-12-3 3 3 3"/>',
    panelExpand: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m3-12 3 3-3 3"/>',
    chevronUp: '<path d="m6 15 6-6 6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a13.6 13.6 0 0 1-3.1 3.8"/><path d="M6.6 6.6A14 14 0 0 0 2 12s3.6 7 10 7a10.7 10.7 0 0 0 2.1-.2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    spring: '<path d="M3 12c2-7 4 7 6 0s4 7 6 0 4 7 6 0"/><path d="M2 12h2M20 12h2"/>',
    orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-35 12 12)"/>',
    pendulum: '<path d="M12 3v7"/><circle cx="12" cy="15" r="5"/><path d="M4 3h16"/>',
    node: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>',
    atom: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    reset: '<path d="M4 10a8 8 0 1 1 2 7"/><path d="M4 4v6h6"/>',
    stepBack: '<path d="M6 5v14M18 6l-9 6 9 6z"/>',
    stepForward: '<path d="M18 5v14M6 6l9 6-9 6z"/>',
    zoomOut: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7 10.5h7"/>',
    zoomIn: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7 10.5h7M10.5 7v7"/>',
    fit: '<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5"/>',
    force: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    energy: '<path d="M13 2L4 14h7l-1 8 9-13h-7z"/>',
    fresnel: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>',
    volume: '<path d="M11 5L6 9H2v6h4l5 4zM15 9c1.2 1.2 1.2 4.8 0 6M18 6c3 3 3 9 0 12"/>',
    realism: '<path d="M12 2l1.9 5.3L19.5 9l-5.6 1.9L12 16.5l-1.9-5.6L4.5 9l5.6-1.7z"/><path d="M19 15l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/>',
    focus: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><circle cx="12" cy="12" r="3"/>',
    walk: '<circle cx="12" cy="4.5" r="2"/><path d="M10 8l-2 5 3 2-1 5M14 8l2 4 3 1M9 10l-4 3"/>',
    side: '<path d="M4 4v16M20 4v16M8 7h8M8 12h8M8 17h8"/>',
    top: '<path d="M4 12h16M12 4v16M7 7l10 10M17 7L7 17"/>',
    front: '<path d="M4 4h16v16H4z"/><path d="M8 12h8M12 8v8"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    collapse: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.2 1.8c-1.2 1.1-1.8 1.3-1.8 3"/><path d="M12 17.5h.01"/>',
  };
  return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
};

const controlDefinitions = {
  spring: [
    { key: 'm', label: 'كتلة الجسم (m)', unit: 'kg', min: 0.1, max: 2, step: 0.1 },
    { key: 'k', label: 'ثابت الزنبرك (k)', unit: 'N/m', min: 10, max: 100, step: 1 },
    { key: 'Xmax', label: 'السعة (Xₘₐₓ)', unit: 'm', min: 0.02, max: 0.15, step: 0.01 },
    { key: 'phi', label: 'الطور الابتدائي (φ)', unit: 'rad', min: -Math.PI, max: Math.PI, step: Math.PI / 12 },
  ],
  torsion: [
    { key: 'M', label: 'كتلة الساق (M)', unit: 'kg', min: 0, max: 0.5, step: 0.01 },
    { key: 'L', label: 'طول الساق (L)', unit: 'm', min: 0.2, max: 1, step: 0.01 },
    { key: 'm', label: 'كتلة الطرف (m)', unit: 'kg', min: 0, max: 0.2, step: 0.01 },
    { key: 'r', label: 'بعد الكتلة (r)', unit: 'm', min: 0.02, max: 0.5, step: 0.01 },
    { key: 'k', label: 'ثابت الفتل (k)', unit: 'N·m/rad', min: 0.01, max: 0.1, step: 0.001 },
    { key: 'thetaMax', label: 'زاوية البدء (θₘₐₓ)', unit: 'rad', min: 0, max: 1.2, step: 0.01 },
  ],
  simple: [
    { key: 'L', label: 'طول الخيط (L)', unit: 'm', min: 0.2, max: 2, step: 0.05 },
    { key: 'm', label: 'كتلة الجسم (m)', unit: 'kg', min: 0.05, max: 1, step: 0.05 },
    { key: 'g', label: 'تسارع الجاذبية (g)', unit: 'm/s²', min: 1.6, max: 15, step: 0.1 },
    { key: 'thetaMax', label: 'زاوية البدء (θₘₐₓ)', unit: 'rad', min: 0.05, max: 1.05, step: 0.01 },
  ],
  compound: [
    { key: 'M', label: 'كتلة الساق (M)', unit: 'kg', min: 0.1, max: 1, step: 0.01 },
    { key: 'l', label: 'طول الساق (ℓ)', unit: 'm', min: 0.3, max: 1, step: 0.01 },
    { key: 'f', label: 'موضع المحور (f)', unit: '—', min: 0.05, max: 0.45, step: 0.001 },
    { key: 'mp', label: 'الكتلة الإضافية الأولى (m′)', unit: 'kg', min: 0, max: 0.5, step: 0.01 },
    { key: 'r1', label: 'بعد الكتلة الأولى (r′)', unit: 'm', min: 0, max: 0.592, step: 0.01 },
    { key: 'mp2', label: 'الكتلة الإضافية الثانية (m″)', unit: 'kg', min: 0, max: 0.5, step: 0.01 },
    { key: 'r2', label: 'بعد الكتلة الثانية (r″)', unit: 'm', min: 0, max: 0.142, step: 0.01 },
    { key: 'thetaMax', label: 'زاوية البدء (θₘₐₓ)', unit: 'rad', min: 0.05, max: 1.05, step: 0.01 },
  ],
};

const modeTitles = {
  spring: 'النواس المرن',
  torsion: 'نواس الفتل',
  simple: 'النواس الثقلي البسيط',
  compound: 'النواس الثقلي المركب',
};
const paidModes = new Set(['simple', 'compound']);
const torsionMotionCases = [
  {
    id: 'bare-rod',
    title: 'ساق بلا كتل نقطية',
    mass: 0,
    radius: 0,
    phase: 'M = 0.30 kg · m = 0 kg',
    state: 'IΔ = ML²/12',
  },
  {
    id: 'masses-near-axis',
    title: 'إضافة كتلتين قرب المحور',
    mass: 0.1,
    radius: 0.2,
    phase: 'm = 0.10 kg لكل كتلة · r = 0.20 m',
    state: 'IΔ = ML²/12 + 2mr²',
  },
  {
    id: 'masses-far-from-axis',
    title: 'إبعاد الكتلتين عن المحور',
    mass: 0.1,
    radius: 0.45,
    phase: 'm = 0.10 kg لكل كتلة · r = 0.45 m',
    state: 'IΔ = ML²/12 + 2mr²',
  },
];

function torsionApparatusIllustration() {
  return `<svg viewBox="0 0 160 112" aria-hidden="true" focusable="false">
    <path d="M22 18h116M30 18v12m100-12v12M80 28v49" class="torsion-sketch-support"/>
    <path d="M48 77h64" class="torsion-sketch-rod"/>
    <circle cx="48" cy="77" r="7" class="torsion-sketch-mass"/>
    <circle cx="112" cy="77" r="7" class="torsion-sketch-mass"/>
    <circle cx="80" cy="77" r="5" class="torsion-sketch-axis"/>
    <path d="M73 87a18 18 0 0 0 21 0" class="torsion-sketch-motion"/>
    <path d="M91 84l4 3-5 2" class="torsion-sketch-motion"/>
    <path d="M29 96h102" class="torsion-sketch-base"/>
  </svg>`;
}

function torsionCaseIllustration(radius) {
  const massOffset = radius > 0 ? 18 + radius / 0.5 * 32 : 0;
  return `<svg viewBox="0 0 160 82" aria-hidden="true" focusable="false">
    <path d="M80 10v24" class="torsion-sketch-support"/>
    <path d="M30 43h100" class="torsion-sketch-rod"/>
    <circle cx="80" cy="43" r="4" class="torsion-sketch-axis"/>
    ${radius > 0 ? `<circle cx="${80 - massOffset}" cy="43" r="6" class="torsion-sketch-mass"/>
    <circle cx="${80 + massOffset}" cy="43" r="6" class="torsion-sketch-mass"/>` : ''}
    <path d="M30 62h100" class="torsion-sketch-equilibrium"/>
  </svg>`;
}

const simpleMotionCases = [
  {
    id: 'small-angle',
    title: 'السعات الصغيرة',
    thetaMax: 0.18,
    phase: 'θₘₐₓ = 0.18 rad',
    state: 'sinθ ≈ θ · حركة توافقية بسيطة · T₀ = 2π√(L/g)',
  },
  {
    id: 'large-angle',
    title: 'السعات الكبيرة',
    thetaMax: 1.05,
    phase: 'θₘₐₓ = 1.05 rad',
    state: 'الحركة غير جيبية · T′₀ ≈ T₀(1 + θₘₐₓ²/16)',
  },
  {
    id: 'energy-and-tension',
    title: 'السرعة وقوة الشد',
    thetaMax: 0.8,
    phase: 'انطلاق من السكون عند θₘₐₓ',
    state: 'v² = 2gL(cosθ − cosθₘₐₓ) · T = mg(3cosθ − 2cosθₘₐₓ)',
  },
];
const compoundMotionCases = [
  {
    id: 'bare-rod',
    title: 'ساق متجانسة بلا كتل نقطية',
    phase: 'm′ = 0 · m″ = 0',
    state: 'IΔ = ML²/12 + M(fL − L/2)²',
  },
  {
    id: 'rod-one-mass',
    title: 'ساق مع كتلة نقطية واحدة',
    phase: 'm′ = 0.20 kg · r′ = ℓ(1 − f) · m″ = 0',
    state: 'IΔ = Iساق/C + M d₁² + m′r′² · d = مركز كتلة الجملة',
  },
  {
    id: 'rod-two-masses',
    title: 'ساق مع كتلتين نقطيتين',
    phase: 'm′ = m″ = 0.20 kg · r′ = ℓ(1 − f) · r″ = ℓ(0.55 − f)',
    state: 'IΔ = Iساق/C + M d₁² + m′r′² + m″r″²',
  },
];
const phaseGuideMeaning = 'الطور الابتدائي الذي يحدد تابع المطال عند t = 0';

const symbolGuide = {
  spring: [
    ['w', 'مقدار قوة ثقل الجسم المعلّق؛ واتجاهها شاقولي نحو الأسفل', 'N'],
    ['m', 'كتلة الجسم المهتز والمعلق بالنابض', 'kg'],
    ['k', 'ثابت مرونة النابض؛ يقيس مقاومته للاستطالة أو الانضغاط', 'N/m'],
    ['x₀', 'استطالة النابض السكونية عند موضع التوازن؛ هي المطال عند التوقف تحت ثقل الجسم', 'm'],
    ['O', 'موضع التوازن ومركز الاهتزاز؛ منه تُقاس الإزاحة x̄، وعنده تكون محصلة قوة الإرجاع صفراً', 'بلا وحدة'],
    ['x̄', 'المطال اللحظي؛ الإزاحة الموجهة للجسم عن موضع التوازن O، ويُقاس من O لا من طول النابض الطبيعي', 'm'],
    ['F', 'محصلة قوة الإرجاع حول موضع التوازن O؛ اتجاهها معاكس لإشارة المطال', 'N'],
    ['Fₛ', 'مركبة قوة النابض الفعلية على المحور الشاقولي الموجب نحو الأسفل', 'N'],
    ['g', 'تسارع الجاذبية الأرضية، واتجاهه نحو الأسفل', 'm/s²'],
    ['Xₘₐₓ', 'سعة الاهتزاز (سعة الحركة): أكبر مطال عن موضع التوازن', 'm'],
    ['v', 'السرعة اللحظية الموجهة؛ تحدد إشارتها جهة الحركة', 'm/s'],
    ['a', 'التسارع اللحظي؛ معدل تغير السرعة مع الزمن', 'm/s²'],
    ['ω₀', 'النبض الخاص (التواتر الزاوي الخاص) للنواس المرن', 'rad/s'],
    ['T₀', 'الدور الخاص؛ الزمن اللازم لإتمام اهتزازة كاملة', 's'],
    ['f₀', 'التواتر الخاص؛ عدد الاهتزازات الكاملة في الثانية', 'Hz'],
    ['N', 'عدد الاهتزازات الكاملة خلال المجال الزمني Δt', 'بلا وحدة'],
    ['Δt', 'الفترة الزمنية المقاسة لعدد N من الاهتزازات', 's'],
    ['φ', phaseGuideMeaning, 'rad'],
    ['Φ', 'طور الحركة عند الزمن t', 'rad', equationMarkup('\\Phi=\\omega_0t+\\varphi')],
    ['t', 'الزمن', 's', equationMarkup('\\bar{x}(t)=X_{max}\\cos(\\omega_0t+\\varphi)')],
    ['Eₖ', 'الطاقة الحركية للجسم المهتز', 'J', equationMarkup('E_k=\\frac12mv^2')],
    ['Eₚ', 'الطاقة الكامنة المرونية للنابض', 'J', equationMarkup('E_p=\\frac12k\\bar{x}^2')],
    ['E', 'الطاقة الميكانيكية الكلية للنواس المرن المثالي', 'J', equationMarkup('E=E_k+E_p')],
  ],
  torsion: [
    ['θ', 'الإزاحة الزاوية عن التوازن', 'rad', equationMarkup('\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}')],
    ['θₘₐₓ', 'السعة الزاوية', 'rad', equationMarkup('\\theta(t)=\\theta_{max}\\cos(\\omega_0t+\\varphi)')],
    ['IΔ', 'عزم العطالة الكلي حول محور الفتل للجملة الممثلة في المشهد', 'kg·m²', torsionInertiaCompositionEquation()],
    ['k', 'ثابت فتل السلك', 'N·m/rad', equationMarkup('\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}')],
    ['Γ⃗η⃗/Δ', 'عزم مزدوجة الفتل حول محور الدوران Δ، وهو عزم الإرجاع', 'N·m', equationMarkup('\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}=I_\\Delta\\vec{\\alpha}')],
    ['α', 'التسارع الزاوي', 'rad/s²', equationMarkup('\\alpha=-\\frac{k}{I_\\Delta}\\theta')],
    ['ω₀', 'النبض الزاوي الخاص', 'rad/s', equationMarkup('\\omega_0=\\sqrt{\\frac{k}{I_\\Delta}}')],
    ['T₀', 'الدور الخاص', 's', equationMarkup('T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}')],
  ],
  simple: [
    ['L', 'طول الخيط من نقطة التعليق إلى مركز الكرة (يرمز له ℓ في بعض المراجع)', 'm', equationMarkup('T_0=2\\pi\\sqrt{\\frac{L}{g}}')],
    ['m', 'كتلة الجسم المعلّق', 'kg', equationMarkup('I_\\Delta=mL^2')],
    ['IΔ', 'عزم عطالة الكرة حول نقطة التعليق', 'kg·m²', equationMarkup('I_\\Delta=mL^2')],
    ['g', 'تسارع الجاذبية', 'm/s²', equationMarkup('\\omega_0=\\sqrt{\\frac{g}{L}}')],
    ['θ', 'الإزاحة الزاوية عن الشاقول', 'rad', equationMarkup('\\ddot{\\theta}+\\frac{g}{L}\\sin\\theta=0')],
    ['θₘₐₓ', 'السعة الزاوية', 'rad', equationMarkup('\\theta(t)\\approx\\theta_{max}\\cos(\\omega_0t)')],
    ['ω', 'السرعة الزاوية اللحظية؛ مشتقة الإزاحة الزاوية θ', 'rad/s', equationMarkup('\\omega=\\dot{\\theta}')],
    ['α', 'التسارع الزاوي للنواس', 'rad/s²', equationMarkup('\\alpha=\\ddot{\\theta}=-\\frac{g}{L}\\sin\\theta')],
    ['ω₀', 'النبض الزاوي الخاص للسعات الصغيرة', 'rad/s', equationMarkup('\\omega_0=\\sqrt{\\frac{g}{L}}')],
    ['T₀', 'الدور الخاص للسعات الصغيرة', 's', equationMarkup('T_0=2\\pi\\sqrt{\\frac{L}{g}}')],
    ['T′₀', 'الدور التقريبي عند السعة الكبيرة', 's', equationMarkup('T_0^{\\prime}\\approx T_0\\left(1+\\frac{\\theta_{max}^2}{16}\\right)')],
    ['h', 'ارتفاع الكرة عن أدنى موضع للنواس', 'm', equationMarkup('E_p=mgh,\\quad h=L(1-\\cos\\theta)')],
    ['τ', 'ترميز إضافي في الواجهة لعزم الثقل؛ لا يظهر بهذا الرمز في مراجع النواس البسيط', 'N·m', equationMarkup('\\tau=-mgL\\sin\\theta')],
    ['T', 'شد الخيط', 'N', equationMarkup('T-mg\\cos\\theta=\\frac{mv^2}{L}')],
    ['W', 'مقدار قوة ثقل الكرة واتجاهها شاقولي نحو الأسفل', 'N', equationMarkup('W=mg')],
    ['Wₜ', 'مركبة قوة الثقل المماسية لمسار الكرة', 'N', equationMarkup('W_t=-W\\sin\\theta=-mg\\sin\\theta')],
    ['Wₙ', 'مركبة قوة الثقل على نصف القطر الموجّه من نقطة التعليق نحو الكرة', 'N', equationMarkup('W_n=W\\cos\\theta=mg\\cos\\theta')],
  ],
  compound: [
    ['O', 'نقطة التعليق؛ يمر بها محور الدوران Δ', '—', 'نقيس منها d و r′ و r″'],
    ['C', 'مركز عطالة الجملة المركبة', '—', 'يبعد مسافة d عن محور الدوران'],
    ['M', 'كتلة الساق المتجانسة', 'kg', 'تدخل في كتلة الجملة ومركز عطالتها وعزم عطالتها'],
    ['ℓ', 'طول الساق', 'm', equationMarkup('I_{C,\\mathrm{rod}}=\\frac{M\\ell^2}{12}')],
    ['I_C', 'عزم عطالة الجملة كاملة حول مركز عطالتها C', 'kg·m²', equationMarkup('I_\\Delta=I_C+md^2')],
    ['I_{C,rod}', 'عزم عطالة الساق المتجانسة حول مركزها', 'kg·m²', equationMarkup('I_{C,\\mathrm{rod}}=\\frac{M\\ell^2}{12}')],
    ['f', 'نسبة بعد المحور عن طرف الساق العلوي إلى طولها', '—', equationMarkup('y_C=\\ell\\left(\\frac12-f\\right)')],
    ['y_C', 'المسافة الموقعة من محور التعليق إلى مركز الساق', 'm', equationMarkup('y_C=\\ell\\left(\\frac12-f\\right)')],
    ['m′', 'الكتلة النقطية الأولى', 'kg', 'تدخل في m و d و IΔ'],
    ['r′', 'بعد الكتلة m′ عن محور الدوران Δ، موجباً نحو أسفل الساق', 'm', equationMarkup('I_{m\\prime}=m\\prime r\\prime^2')],
    ['m″', 'الكتلة النقطية الثانية', 'kg', 'تدخل في m و d و IΔ'],
    ['r″', 'بعد الكتلة m″ عن محور الدوران Δ، موجباً نحو أسفل الساق', 'm', equationMarkup('I_{m^{\\prime\\prime}}=m^{\\prime\\prime}r^{\\prime\\prime 2}')],
    ['m', 'كتلة الجملة المركبة الكلية: الساق والكتل النقطية؛ يرمز PDF بها إلى الكتلة الكلية', 'kg', equationMarkup('m=M+m\\prime+m^{\\prime\\prime}')],
    ['d', 'بعد مركز عطالة الجملة C عن محور الدوران O', 'm', equationMarkup('d=\\frac{My_C+m\\prime r\\prime+m^{\\prime\\prime}r^{\\prime\\prime}}{m}')],
    ['IΔ', 'عزم عطالة الجملة حول محور الدوران Δ', 'kg·m²', equationMarkup('I_\\Delta=I_{C,\\mathrm{rod}}+My_C^2+m\\prime r\\prime^2+m^{\\prime\\prime}r^{\\prime\\prime 2}')],
    ['g', 'تسارع الجاذبية الأرضية', 'm/s²', equationMarkup('g\\approx10\\ \\mathrm{m/s^2}')],
    ['θ', 'الإزاحة الزاوية عن موضع التوازن الشاقولي', 'rad', equationMarkup('I_\\Delta\\ddot{\\theta}=-mgd\\sin\\theta')],
    ['θₘₐₓ', 'السعة الزاوية الابتدائية', 'rad', 'تحدد عظمى الإزاحة الزاوية'],
    ['W', 'قوة ثقل الجملة ومقدارها mg', 'N', equationMarkup('W=mg')],
    ['R', 'رد فعل محور الدوران على الجملة', 'N', equationMarkup('\\Gamma_{R/\\Delta}=0')],
    ['Γ', 'عزم قوة الثقل حول محور الدوران Δ', 'N·m', equationMarkup('\\Gamma_W=-mgd\\sin\\theta')],
    ['ω', 'السرعة الزاوية اللحظية', 'rad/s', equationMarkup('\\omega=\\dot{\\theta}=\\frac{d\\theta}{dt}')],
    ['α', 'التسارع الزاوي', 'rad/s²', equationMarkup('\\alpha=\\ddot{\\theta}=-\\frac{mgd}{I_\\Delta}\\sin\\theta')],
    ['ω₀', 'النبض الخاص في تقريب السعات الصغيرة', 'rad/s', equationMarkup('\\omega_0=\\sqrt{\\frac{mgd}{I_\\Delta}}')],
    ['T₀', 'الدور الخاص في تقريب السعات الصغيرة', 's', equationMarkup('T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}')],
    ['T′₀', 'تقريب الدور عند السعات الكبيرة', 's', equationMarkup('T_0\\prime\\approx T_0\\left(1+\\frac{\\theta_{max}^2}{16}\\right)')],
  ],
};

const lawRelation = (source, latex, condition = '', visualMarkup = '') => ({
  source,
  latex,
  condition,
  visualMarkup,
});

const symbolCardRelations = {
  spring: {
    w: [lawRelation('مقدار الثقل واتجاهه', '\\vec w=m\\vec g', 'مقدار الثقل هو w = mg واتجاهه نحو الأسفل.')],
    g: [lawRelation('مقدار قوة الثقل', 'w=mg'), lawRelation('من الاستطالة السكونية', 'g=\\frac{kx_0}{m}')],
    O: [
      lawRelation('تعريف موضع التوازن', '\\bar{x}=0'),
      lawRelation('محصلة قوة الإرجاع عند O', 'F=0', 'هذا لا يعني انعدام قوة النابض الفعلية؛ فهي تتوازن مع قوة الثقل.'),
    ],
    'Fₛ': [
      lawRelation('قوة النابض الفعلية على الجسم', 'F_{spring,y}=-k(x_0+\\bar{x})', 'المحور الموجب نحو الأسفل؛ لذلك تكون قوة النابض نحو الأعلى، وتتناسب مع استطالة النابض الكلية x₀ + x̄.'),
      lawRelation('عند التوازن السكوني', 'F_{spring,y}=-kx_0=-mg', 'تتعادل قوة النابض مع الثقل، فتكون محصلة القوى معدومة.'),
    ],
    m: [
      lawRelation('التوازن السكوني', 'w=mg=kx_0'),
      lawRelation('النبض الخاص', '\\omega_0=\\sqrt{\\frac{k}{m}}'),
      lawRelation('الدور الخاص', 'T_0=2\\pi\\sqrt{\\frac{m}{k}}'),
    ],
    k: [
      lawRelation('من التوازن السكوني', 'k=\\frac{mg}{x_0}'),
      lawRelation('من تجربتين ساكنتين', 'k=\\frac{(m_2-m_1)g}{x_2-x_1}'),
      lawRelation('النبض الخاص', '\\omega_0=\\sqrt{\\frac{k}{m}}'),
      lawRelation('الدور الخاص', 'T_0=2\\pi\\sqrt{\\frac{m}{k}}'),
      lawRelation('قانون قوة الإرجاع', 'F=-k\\bar{x}'),
      lawRelation('الطاقة الكامنة المرونية', 'E_p=\\frac12k\\bar{x}^2'),
    ],
    'x₀': [
      lawRelation('التوازن السكوني والاستطالة السكونية', 'kx_0=mg\\;\\Rightarrow\\;x_0=\\frac{mg}{k}'),
      lawRelation('من قياس طول النابض', 'x_0=\\ell_{eq}-\\ell_0', 'ℓeq طول النابض عند التوازن السكوني، وℓ0 طوله الطبيعي غير المحمّل.'),
    ],
    'x̄': [
      lawRelation('قانون قوة الإرجاع حول O', 'F=-k\\bar{x}', 'هذه محصلة القوى حول مركز الاهتزاز، وليست قوة النابض الفعلية وحدها.'),
      lawRelation('تابع المطال', '\\bar{x}(t)=X_{max}\\cos(\\omega_0t+\\varphi)'),
      lawRelation('من التسارع أو مشتقة السرعة', '\\bar{x}=-\\frac{1}{\\omega_0^2}\\frac{dv}{dt}', 'لأن a = dv/dt = −ω₀²x̄ في الحركة التوافقية البسيطة.'),
    ],
    F: [
      lawRelation('قانون قوة الإرجاع المحصلة حول O', 'F=-k\\bar{x}', 'قوة الإرجاع تتناسب طرديًا مع المطال وتعاكسه بالإشارة.'),
      lawRelation('مقدار قوة الإرجاع', 'F=k|\\bar{x}|', 'المقدار غير سالب؛ أما الإشارة فتحددها العلاقة المتجهة السابقة.'),
    ],
    'Xₘₐₓ': [
      lawRelation('تعريف السعة', 'X_{max}=A', 'A هنا رمز السعة المعطاة في نص المسألة، وليس نقطة هندسية.'),
      lawRelation('المسافة بين النهايتين', 'AB=2X_{max}\\;\\Rightarrow\\;X_{max}=\\frac{AB}{2}', 'A وB موضعا الجسم عند طرفي الاهتزاز؛ المسافة بينهما تساوي ضعفي السعة.'),
      lawRelation('المسافة من مركز الاهتزاز إلى طرف', 'X_{max}=OA=OB', 'إذا كانت O منتصف القطعة AB، فإن المسافة من O إلى أي طرف تساوي السعة.'),
      lawRelation('من تابع المطال', '\\bar{x}(t)=C\\cos(\\omega_0t+\\varphi)\\;\\Rightarrow\\;X_{max}=|C|', 'C معامل التابع ووحدته m؛ السعة هي القيمة المطلقة لهذا المعامل.'),
      lawRelation('من القيم العظمى للمطال', 'X_{max}=\\max_t|\\bar{x}(t)|', 'تُقرأ من منحنى المطال أو من جدول القيم خلال دورة كاملة.'),
      lawRelation('من مطال معلوم وطور معلوم', 'X_{max}=\\frac{|\\bar{x}(t)|}{|\\cos(\\omega_0t+\\varphi)|}', 'بشرط ألا يكون جيب التمام صفراً، وأن تكون |x̄(t)|≤Xmax.'),
      lawRelation('إذا أُطلق الجسم من السكون', 'X_{max}=|\\bar{x}(0)|', 'عندما تكون السرعة الابتدائية صفرًا ويبدأ الجسم من أحد الطرفين.'),
      lawRelation('من الشروط الابتدائية العامة', 'X_{max}=\\sqrt{\\bar{x}(0)^2+\\frac{v(0)^2}{\\omega_0^2}}', 'تُستخدم الإزاحة والسرعة الابتدائيتان معًا، مع معرفة النبض الخاص.'),
      lawRelation('من السرعة الأعظمية', 'v_{max}=\\omega_0X_{max}\\;\\Rightarrow\\;X_{max}=\\frac{v_{max}}{\\omega_0}', 'تبلغ السرعة قيمتها العظمى عند موضع التوازن.'),
      lawRelation('من التسارع الأعظمي', 'a_{max}=\\omega_0^2X_{max}\\;\\Rightarrow\\;X_{max}=\\frac{a_{max}}{\\omega_0^2}', 'يبلغ مقدار التسارع قيمته العظمى عند طرفي الاهتزاز.'),
      lawRelation('من الطاقة الميكانيكية', 'E=\\frac12kX_{max}^2\\;\\Rightarrow\\;X_{max}=\\sqrt{\\frac{2E}{k}}', 'للنواس المرن المثالي.'),
      lawRelation('العلاقة الذهبية', 'v=\\pm\\omega_0\\sqrt{X_{max}^2-\\bar{x}^2}\\;\\Rightarrow\\;X_{max}=\\sqrt{\\bar{x}^2+\\frac{v^2}{\\omega_0^2}}'),
      lawRelation('من جدول مرونة النابض', '\\begin{aligned}k&=\\frac{F_2-F_1}{\\Delta\\ell_2-\\Delta\\ell_1},\\\\F_{max}&=kX_{max}\\;\\Rightarrow\\;X_{max}=\\frac{F_{max}}{k}\\end{aligned}', 'F₁ وF₂ قوتا النابض عند الاستطالتين Δℓ₁ وΔℓ₂؛ احسب الميل k ثم استخدم مقدار قوة الإرجاع الأعظمية Fmax=kXmax، لا شدة قوة النابض الكلية.'),
    ],
    v: [
      lawRelation('تعريف السرعة اللحظية', 'v=\\frac{d\\bar{x}}{dt}'),
      lawRelation('مشتقة تابع المطال', 'v(t)=-\\omega_0X_{max}\\sin(\\omega_0t+\\varphi)'),
      lawRelation('السرعة الأعظمية', 'v_{max}=\\omega_0X_{max}', 'تبلغ السرعة مقدارها الأعظمي عند المرور بموضع التوازن.'),
      lawRelation('العلاقة الذهبية', 'v=\\pm\\omega_0\\sqrt{X_{max}^2-\\bar{x}^2}', 'تحدد إشارة السرعة جهة الحركة.'),
      lawRelation('عند طرفي الاهتزاز', '\\bar{x}=\\pm X_{max}\\;\\Rightarrow\\;v=0'),
      lawRelation('عند موضع التوازن', '\\bar{x}=0\\;\\Rightarrow\\;|v|=v_{max}'),
    ],
    a: [
      lawRelation('علاقته بالمطال', 'a=-\\omega_0^2\\bar{x}', 'إشارته معاكسة لإشارة المطال.'),
      lawRelation('تابع التسارع', 'a(t)=-\\omega_0^2X_{max}\\cos(\\omega_0t+\\varphi)'),
      lawRelation('التسارع الأعظمي', 'a_{max}=\\omega_0^2X_{max}', 'يبلغ مقدار التسارع قيمته العظمى عند طرفي الاهتزاز، وينعدم عند موضع التوازن.'),
    ],
    'ω₀': [
      lawRelation('بدلالة خصائص النواس', '\\omega_0=\\sqrt{\\frac{k}{m}}'),
      lawRelation('بدلالة الدور والتواتر', '\\omega_0=\\frac{2\\pi}{T_0}=2\\pi f_0'),
      lawRelation('بدلالة السرعة الأعظمية والسعة', '\\omega_0=\\frac{v_{max}}{X_{max}}'),
    ],
    'T₀': [
      lawRelation('بدلالة النبض الخاص', 'T_0=\\frac{2\\pi}{\\omega_0}'),
      lawRelation('بدلالة خصائص النواس', 'T_0=2\\pi\\sqrt{\\frac{m}{k}}', 'للنواس المرن المثالي.'),
      lawRelation('بدلالة التواتر الخاص', 'T_0=\\frac{1}{f_0}'),
      lawRelation('من الزمن وعدد الاهتزازات', 'T_0=\\frac{\\Delta t}{N}', 'Δt الزمن اللازم لعدد N من الاهتزازات الكاملة.'),
    ],
    'f₀': [
      lawRelation('مقلوب الدور الخاص', 'f_0=\\frac{1}{T_0}'),
      lawRelation('بدلالة النبض الخاص', 'f_0=\\frac{\\omega_0}{2\\pi}'),
      lawRelation('من عدد الاهتزازات والزمن', 'f_0=\\frac{N}{\\Delta t}', 'N عدد الاهتزازات الكاملة خلال الزمن Δt.'),
    ],
    N: [
      lawRelation('من التواتر الخاص', 'N=f_0\\Delta t'),
      lawRelation('من الدور الخاص', 'N=\\frac{\\Delta t}{T_0}', 'N عدد الاهتزازات الكاملة خلال الفترة الزمنية Δt.'),
    ],
    'Δt': [
      lawRelation('من عدد الاهتزازات والدور', '\\Delta t=NT_0'),
      lawRelation('من عدد الاهتزازات والتواتر', '\\Delta t=\\frac{N}{f_0}'),
    ],
    'φ': [
      lawRelation('من الإزاحة والسرعة الابتدائيتين', '\\varphi=\\operatorname{atan2}\\left(-\\frac{v(0)}{\\omega_0},\\bar{x}(0)\\right)', 'تحدد atan2 الربع الصحيح للطور؛ يجب استخدام الإزاحة والسرعة مع إشارتَيهما، ويشترط أن تكون السعة غير معدومة.'),
      lawRelation('من الإزاحة الابتدائية فقط', '\\cos\\varphi=\\frac{\\bar{x}(0)}{X_{max}}', 'هذه العلاقة تحدد جيب التمام فقط؛ نحتاج إشارة السرعة الابتدائية لاختيار الربع الصحيح.'),
    ],
    'Φ': [
      lawRelation('طور الحركة عند الزمن t', '\\Phi=\\omega_0t+\\varphi'),
      lawRelation('من تابع المطال', '\\bar{x}(t)=X_{max}\\cos\\Phi'),
    ],
    t: [
      lawRelation('من الطور اللحظي', 't=\\frac{\\Phi-\\varphi+2\\pi n}{\\omega_0}', 'n عدد صحيح يختار دورة الحركة المطلوبة.'),
      lawRelation('من المطال عند زمن مجهول', 't=\\frac{\\pm\\arccos\\left(\\bar{x}/X_{max}\\right)-\\varphi+2\\pi n}{\\omega_0}', 'يشترط |x̄|≤Xmax؛ تُختار الإشارة والفرع وفق اتجاه السرعة، وn عدد صحيح.'),
    ],
    'Eₖ': [
      lawRelation('الطاقة الحركية من الطاقتين', 'E_k=E-E_p'),
      lawRelation('الطاقة الحركية', 'E_k=\\frac12mv^2'),
      lawRelation('بدلالة المطال والنبض الخاص', 'E_k=\\frac12k(X_{max}^2-\\bar{x}^2)', 'للنواس المرن المثالي في غياب الفقد.'),
    ],
    'Eₚ': [
      lawRelation('الطاقة الكامنة من الطاقتين', 'E_p=E-E_k'),
      lawRelation('الطاقة الكامنة المرونية', 'E_p=\\frac12k\\bar{x}^2'),
    ],
    E: [
      lawRelation('مجموع الطاقتين', 'E=E_k+E_p'),
      lawRelation('الطاقة الكلية', 'E=\\frac12kX_{max}^2'),
    ],
  },
  torsion: {
    θ: [
      lawRelation('قانون عزم مزدوجة الفتل (عزم الإرجاع)', '\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}'),
      lawRelation('قانون المطال الزاوي بعد تعويض النبض الخاص', '\\alpha=-\\omega_0^2\\theta=-\\frac{k}{I_\\Delta}\\theta'),
      lawRelation('تابع المطال الزاوي', '\\theta(t)=\\theta_{max}\\cos(\\omega_0t+\\varphi)'),
    ],
    'θₘₐₓ': [
      lawRelation(
        'إذا تركت الجملة دون سرعة ابتدائية',
        '\\theta_{max}=\\theta',
        `عند ترك الجملة من السكون عند الإزاحة الزاوية ${equationMarkup('\\theta')}، تكون هذه الإزاحة هي السعة الزاوية؛ أي إن ${equationMarkup('\\omega(0)=0')} و${equationMarkup('\\dot{\\theta}(0)=0')}.`
      ),
      lawRelation('من قانون السرعة الزاوية العظمى', '\\omega_{max}=\\omega_0\\theta_{max}\\;\\Longleftrightarrow\\;\\theta_{max}=\\frac{\\omega_{max}}{\\omega_0}'),
      lawRelation('الطاقة الميكانيكية عند السعة', 'E=\\frac12k\\theta_{max}^2'),
    ],
    M: [lawRelation('عزم عطالة الساق المتجانسة', 'I_{\\mathrm{rod}}=\\frac{ML^2}{12}', 'للساق المستخدمة في نموذج المشهد.')],
    L: [lawRelation('عزم عطالة الساق المتجانسة', 'I_{\\mathrm{rod}}=\\frac{ML^2}{12}', 'L هنا طول الساق، وليس طول سلك الفتل.')],
    m: [
      lawRelation('عزم عطالة كتلة نقطية', 'I_m=mr^2'),
      lawRelation('عزم عطالة كتلتين متماثلتين', 'I_{pair}=2mr^2'),
    ],
    r: [
      lawRelation('عزم عطالة كتلة نقطية', 'I_m=mr^2'),
      lawRelation('عزم عطالة كتلتين متماثلتين', 'I_{pair}=2mr^2'),
    ],
    'IΔ': [
      lawRelation('الفكرة العامة لحساب عزم العطالة', '', `يُحسب عزم العطالة الكلي بجمع عزوم الأجزاء حول المحور نفسه: اختر قانون الجسم المتجانس بحسب شكله ومحوره، ثم أضف عزوم الكتل النقطية. عند وضع كتلتين متماثلتين عند طرفي ساق طولها l ومرور المحور بمنتصفها يكون ${equationMarkup('r=\\frac{l}{2}')}.`, inertiaDecompositionMarkup([
        {
          kind: 'جسم',
          formula: '',
          condition: 'اختر أحد الفرعين بحسب شكل الجسم:',
          branches: [
            { kind: 'قرص', formula: '\\frac{mr^2}{2}', condition: 'يستخدم للقرص المتجانس عندما يمر محور الفتل Δ بمركزه وعموديًا على مستواه.' },
            { kind: 'ساق', formula: '\\frac{ml^2}{12}', condition: 'يستخدم للساق المتجانسة عندما يمر محور الفتل Δ بمنتصفها وعموديًا عليها.' },
          ],
        },
        {
          kind: 'نقطة',
          formula: '',
          condition: 'يُختار القانون بحسب عدد النقاط وكتلها:',
          branches: [
            { kind: 'نقطة', title: 'نقطتان متساويتان في الكتلة', formula: '2mr^2', condition: 'm كتلة كل نقطة، وr بُعد كل منهما عن المحور Δ.' },
            { kind: 'نقطة', title: 'إذا كانتا عند طرفي ساق طولها l', formula: '2m\\left(\\frac{l}{2}\\right)^2=\\frac{ml^2}{2}', condition: 'عندما يمر المحور Δ بمنتصف الساق، يكون بُعد كل كتلة عن المحور r=\\frac{l}{2}.' },
            { kind: 'نقطة', title: 'نقطتان مختلفتان في الكتلة', formula: 'm_1r_1^2+m_2r_2^2', condition: 'تُحسب مساهمة كل نقطة بكتلتها وبعدها عن المحور ثم تُجمع.' },
          ],
        },
      ])),
      lawRelation('قانون الدور الخاص وعزل عزم العطالة', 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}\\;\\Longleftrightarrow\\;I_\\Delta=k\\left(\\frac{T_0}{2\\pi}\\right)^2', 'يُستخدم القانون الأساسي للدور الخاص، ثم يُعزل عزم العطالة عند الحاجة.', ''),
    ],
    k: [
      lawRelation('عزم مزدوجة الفتل', '\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}'),
      lawRelation('من النبض الخاص', 'k=I_\\Delta\\omega_0^2'),
      lawRelation('قانون الدور الخاص وعزل ثابت الفتل', 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}\\;\\Longleftrightarrow\\;k=\\frac{4\\pi^2I_\\Delta}{T_0^2}'),
      lawRelation(
        'ثابت فتل السلك الدائري',
        'k=k\\prime\\frac{(2r_{wire})^4}{L_{wire}}',
        'تعريف رموز السلك فقط:',
        `<div class="wire-constant-definitions">
          <p>${equationMarkup('k\\prime\\ :\\ \\text{ثابت يخص مادة السلك}')}</p>
          <p>${equationMarkup('r_{wire}\\ :\\ \\text{نصف قطر السلك}')}</p>
          <p>${equationMarkup('L_{wire}\\ :\\ \\text{طول السلك}')}</p>
          <small>هذه الرموز تخص السلك، ولا تمثل r وL في منزلقات المشهد.</small>
        </div>`
      ),
    ],
    w: [lawRelation('عزم قوة الثقل حول محور الفتل', '\\vec{\\Gamma}_{\\vec{w}/\\Delta}=0')],
    T: [lawRelation('عزم شد سلك الفتل حول محوره', '\\vec{\\Gamma}_{\\vec{T}/\\Delta}=0')],
    F: [lawRelation('القانون الذي يعطيه المرجع لمزدوجة الفتل', '\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}', 'يمثل F إحدى قوتي المزدوجة في الرسم؛ لا يعطي المرجع قانونًا مستقلًا لمقدار F.')],
    'Γ⃗η⃗/Δ': [
      lawRelation('معادلة محرك الدوران حول محور ثابت', '\\sum\\vec{\\Gamma}_{/\\Delta}=I_\\Delta\\vec{\\alpha}', 'هذه معادلة حركة الجملة حول المحور Δ وليست قانونًا لمزدوجة الفتل.')
    ],
    α: [
      lawRelation('المشتقة الثانية للمطال الزاوي', '\\alpha=\\ddot{\\theta}'),
      lawRelation('تابع التسارع الزاوي', '\\alpha=-\\omega_0^2\\theta'),
      lawRelation('التسارع الزاوي عند الطرفين', '\\alpha_{max}=\\pm\\omega_0^2\\theta_{max}', 'تتعاكس الإشارة بين الطرفين؛ مقدار التسارع الأعظمي هو \\omega_0^2\\theta_{max}.'),
    ],
    'ω₀': [
      lawRelation('من ثابت الفتل وعزم العطالة', '\\omega_0=\\sqrt{\\frac{k}{I_\\Delta}}>0'),
      lawRelation('من الدور الخاص', '\\omega_0=\\frac{2\\pi}{T_0}'),
      lawRelation('العلاقة الذهبية للسرعة الزاوية', '\\omega=\\omega_0\\sqrt{\\theta_{max}^2-\\theta^2}'),
      lawRelation('السرعة الزاوية العظمى', '\\omega_{max}=\\omega_0\\theta_{max}'),
      lawRelation('مقدار التسارع الزاوي الأعظمي', '\\alpha_{max}=\\omega_0^2\\theta_{max}', 'يبلغ مقداره هذه القيمة عند طرفي الاهتزاز، ويكون اتجاهه معاكسًا للإزاحة الزاوية.'),
      lawRelation('الطاقة الحركية الدورانية', 'E_k=\\frac12I_\\Delta\\omega^2'),
      lawRelation('العزم الحركي الدوراني', '\\vec{L}_\\Delta=I_\\Delta\\vec{\\omega}'),
    ],
    'T₀': [
      lawRelation('الدور الخاص', 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}'),
      lawRelation('من النبض الخاص', 'T_0=\\frac{2\\pi}{\\omega_0}'),
      lawRelation('مقلوب التواتر الخاص', 'T_0=\\frac{1}{f_0}'),
      lawRelation('القياس التجريبي للدور', 'T_0=\\frac{\\Delta t}{N}', 'Δt زمن N اهتزازات كاملة وN عددها.'),
    ],
  },
  simple: {
    L: [lawRelation('من الدور للسعات الصغيرة', 'L=g\\left(\\frac{T_0}{2\\pi}\\right)^2'), lawRelation('من النبض', 'L=\\frac{g}{\\omega_0^2}')],
    m: [lawRelation('عزم عطالة كتلة نقطية', 'I_\\Delta=mL^2'), lawRelation('من الثقل', 'W=mg'), lawRelation('ملاحظة الدور', '\\frac{\\partial T_0}{\\partial m}=0', 'الدور الخاص لا يعتمد على m في النموذج المثالي.')],
    g: [lawRelation('من الدور', 'g=\\frac{4\\pi^2L}{T_0^2}'), lawRelation('من النبض', 'g=L\\omega_0^2')],
    θ: [lawRelation('المعادلة الدقيقة', '\\ddot{\\theta}+\\frac{g}{L}\\sin\\theta=0'), lawRelation('تقريب الزاوية الصغيرة', '\\ddot{\\theta}+\\omega_0^2\\theta=0', 'صالح عندما |θ| صغير؛ يستخدم المشروع حد θmax≤0.24 rad.')],
    'θₘₐₓ': [
      lawRelation('إذا تركت الجملة دون سرعة ابتدائية', '\\theta_{max}=|\\theta|', `عند التحرير من السكون عند الإزاحة الزاوية ${equationMarkup('\\theta')}، تكون السعة مقدار هذه الإزاحة.`),
      lawRelation('من السرعة الزاوية العظمى بحفظ الطاقة', '\\theta_{max}=\\arccos\\left(1-\\frac{L\\omega_{max}^2}{2g}\\right)', 'تبلغ السرعة الزاوية العظمى عند موضع التوازن؛ العلاقة دقيقة للنواس المثالي.'),
      lawRelation('تقريب الدور للسعة الكبيرة', 'T_0^{\\prime}\\approx T_0\\left(1+\\frac{\\theta_{max}^2}{16}\\right)', 'تقريب مستخدم في المشروع، وليس دورًا دقيقًا.'),
    ],
    ω: [lawRelation('تعريف السرعة الزاوية', '\\omega=\\dot{\\theta}'), lawRelation('في تقريب السعات الصغيرة', '\\omega(t)=-\\omega_0\\theta_{max}\\sin(\\omega_0t)')],
    α: [lawRelation('التسارع الزاوي الدقيق', '\\alpha=\\ddot{\\theta}=-\\frac{g}{L}\\sin\\theta'), lawRelation('في تقريب السعات الصغيرة', '\\alpha=-\\omega_0^2\\theta')],
    'ω₀': [lawRelation('للسعات الصغيرة', '\\omega_0=\\sqrt{\\frac{g}{L}}'), lawRelation('من الدور', '\\omega_0=\\frac{2\\pi}{T_0}')],
    'T₀': [lawRelation('للسعات الصغيرة', 'T_0=2\\pi\\sqrt{\\frac{L}{g}}'), lawRelation('من النبض', 'T_0=\\frac{2\\pi}{\\omega_0}')],
    'T′₀': [lawRelation('تقريب السعة الكبيرة', 'T_0^{\\prime}\\approx T_0\\left(1+\\frac{\\theta_{max}^2}{16}\\right)', 'تقريب للمقارنة، بينما يحسب المشروع الحركة الكبيرة عدديًا.')],
    'IΔ': [lawRelation('عزم عطالة الكرة النقطية حول نقطة التعليق', 'I_\\Delta=mL^2')],
    h: [lawRelation('الارتفاع عن أدنى موضع', 'h=L(1-\\cos\\theta)'), lawRelation('الطاقة الكامنة الثقالية', 'E_p=mgh')],
    τ: [lawRelation('ترميز إضافي لعزم الثقل حول نقطة التعليق', '\\tau=-mgL\\sin\\theta', 'تستخدم المراجع المعتمدة إسقاطات قوة الثقل ولا تعرض هذا الرمز للعزم.'), lawRelation('في تقريب الزاوية الصغيرة', '\\tau\\approx-mgL\\theta')],
    T: [lawRelation('الإسقاط على اتجاه الخيط', 'T-mg\\cos\\theta=\\frac{mv^2}{L}'), lawRelation('شد الخيط باستخدام السرعة الزاوية', 'T=m\\left(g\\cos\\theta+L\\omega^2\\right)')],
    W: [lawRelation('مقدار قوة الثقل', 'W=mg')],
    'Wₜ': [lawRelation('إسقاط قوة الثقل على المماس الموجب', 'W_t=-W\\sin\\theta')],
    'Wₙ': [lawRelation('إسقاط قوة الثقل على نصف القطر الموجّه إلى الخارج', 'W_n=W\\cos\\theta')],
  },
  compound: {
    O: [lawRelation('محور الدوران', '\\Delta\\perp\\text{مستوى الاهتزاز}', 'يمر المحور من O ولا يمر من مركز عطالة الجملة C.')],
    C: [lawRelation('بعد مركز عطالة الجملة', 'OC=d')],
    M: [lawRelation('الكتلة الكلية', 'm=M+m\\prime+m^{\\prime\\prime}')],
    'ℓ': [lawRelation('بعد مركز الساق عن المحور', 'y_C=\\ell\\left(\\frac12-f\\right)'), lawRelation('بعد الكتلة الطرفية m′ عن المحور', 'r\\prime=\\ell(1-f)')],
    I_C: [lawRelation('مبرهنة المحاور المتوازية للجملة', 'I_\\Delta=I_C+md^2')],
    'I_{C,rod}': [lawRelation('عزم عطالة الساق حول مركزها', 'I_{C,\\mathrm{rod}}=\\frac{M\\ell^2}{12}')],
    f: [lawRelation('موضع مركز الساق', 'y_C=\\ell\\left(\\frac12-f\\right)', 'f هي نسبة المسافة من الطرف العلوي للساق إلى محور التعليق مقسومة على طول الساق.')],
    y_C: [lawRelation('بعد مركز الساق عن المحور', 'y_C=\\ell\\left(\\frac12-f\\right)')],
    'm′': [lawRelation('الكتلة الكلية', 'm=M+m\\prime+m^{\\prime\\prime}'), lawRelation('عزم عطالة الكتلة النقطية', 'I_{m\\prime}=m\\prime r\\prime^2')],
    'r′': [lawRelation('بعد الكتلة عن المحور', 'I_{m\\prime}=m\\prime r\\prime^2'), lawRelation('موضعها في المثال الطرفي', 'r\\prime=\\ell(1-f)', 'في المثال العام يمكن أن تكون الكتلة مثبتة عند بعد معطى r′.')],
    'm″': [lawRelation('الكتلة الكلية', 'm=M+m\\prime+m^{\\prime\\prime}'), lawRelation('عزم عطالة الكتلة الثانية', 'I_{m^{\\prime\\prime}}=m^{\\prime\\prime}r^{\\prime\\prime 2}')],
    'r″': [lawRelation('بعد الكتلة الثانية عن المحور', 'I_{m^{\\prime\\prime}}=m^{\\prime\\prime}r^{\\prime\\prime 2}')],
    m: [
      lawRelation('الخطوة 1 — حدد أجسام الجملة', 'm', 'اختر كل كتلة منفردة أو كتلة جزء متجانس يدخل في تكوين النواس المركب.', ''),
      lawRelation('الخطوة 2 — اجمع الكتل', 'm=M+m\\prime+m^{\\prime\\prime}', 'M كتلة الساق، وm′ وm″ الكتلتان النقطيتان إن وجدتا. إذا كان جزء ساقي أو جسم مركب متجانس، استعمل كتلته المعطاة أو كتلة الجملة مباشرة.', ''),
      lawRelation('الخطوة 3 — احسب مركز العطالة', 'd=\\frac{M y_C+m\\prime r\\prime+m^{\\prime\\prime}r^{\\prime\\prime}}{m}', 'تقاس yC وr′ وr″ من محور التعليق نفسه.', ''),
      lawRelation('الكتلة الكلية للقرص أو الحلقة', 'm=m_{نقطة}+m_{قرص}+m_{حلقة}+\\cdots', 'أضف كتلة كل جسم متجانس أو كتلة نقطية إلى الجملة؛ لا تجمع أنصاف الأقطار ولا أبعاد الأجسام مع الكتل.', ''),
    ],
    d: [lawRelation('بعد مركز عطالة الجملة عن المحور', 'd=\\frac{M y_C+m\\prime r\\prime+m^{\\prime\\prime}r^{\\prime\\prime}}{m}'), lawRelation('عزم الثقل', '\\Gamma_w=-mgd\\sin\\theta')],
    'IΔ': [
      lawRelation('تفكيك عزم العطالة حول محور التعليق', '', 'نجمع مساهمة الساق المنقولة إلى محور التعليق مع عزمي الكتلتين النقطيتين.', compoundInertiaTreeMarkup()),
      lawRelation('قوانين الجسم المتجانس', '', 'اختر القانون بحسب شكل الجسم ومحور الدوران.', `<div class="inertia-law-list"><section><b>الساق المتجانسة</b><div class="inertia-law-equation">${torsionInertiaEquation('ساق', '=\\frac{M\\ell^2}{12}')}</div><small>عندما يمر المحور Δ بمركز الساق ويكون عموديًا عليها.</small></section><section><b>القرص المتجانس</b><div class="inertia-law-equation">${torsionInertiaEquation('قرص', '=\\frac{MR^2}{2}')}</div><small>عندما يمر المحور Δ بمركز القرص ويكون عموديًا على مستواه.</small></section><section><b>الحلقة المتجانسة</b><div class="inertia-law-equation">${torsionInertiaEquation('حلقة', '=MR^2')}</div><small>عندما يمر المحور Δ بمركز الحلقة ويكون عموديًا على مستواها.</small></section></div>`),
      lawRelation('مبرهنة المحاور المتوازية', '', 'تطبق هايغنز عندما يكون محور الدوران Δ موازيًا لمحور المركز C ولا يمر به؛ d المسافة بين المحورين.', `${torsionInertiaNotation('جسم')}${equationMarkup('=I_C+md^2')}`),
      lawRelation('من علاقة الدور', 'I_\\Delta=mgd\\left(\\frac{T_0}{2\\pi}\\right)^2', 'يحسب عزم عطالة الجملة من كتلتها الكلية m وبعد مركز عطالتها d والدور الخاص T₀ المقاس تجريبيًا.', ''),
    ],
    θ: [lawRelation('معادلة الحركة الدقيقة', '\\ddot{\\theta}=-\\frac{mgd}{I_\\Delta}\\sin\\theta'), lawRelation('تقريب الزاوية الصغيرة', '\\ddot{\\theta}+\\omega_0^2\\theta=0', 'عندما |θ| ≤ 0.24 rad تقريباً.')],
    'θₘₐₓ': [
      lawRelation('إذا تركت الجملة دون سرعة ابتدائية', '\\theta_{max}=|\\theta|', `عند التحرير من السكون عند الإزاحة الزاوية ${equationMarkup('\\theta')}، تكون السعة مقدار هذه الإزاحة.`),
      lawRelation('من السرعة الزاوية العظمى بحفظ الطاقة', '\\theta_{max}=\\arccos\\left(1-\\frac{I_\\Delta\\omega_{max}^2}{2mgd}\\right)', 'تبلغ السرعة الزاوية العظمى عند موضع التوازن؛ العلاقة دقيقة للنواس المثالي.'),
      lawRelation('تقريب الدور للسعة الكبيرة', 'T\\approx T_0\\left(1+\\frac{\\theta_{max}^2}{16}\\right)', 'تقريب فقط؛ الحركة الكبيرة تُحسب عدديًا.'),
    ],
    W: [lawRelation('قوة الثقل', '\\vec W=m\\vec g', 'مقدارها W = mg واتجاهها شاقولي نحو الأسفل.')],
    R: [lawRelation('رد فعل المحور', '\\Gamma_{R/\\Delta}=0', 'حامل رد الفعل يمر بمحور الدوران، لذلك ذراع القوة معدوم.')],
    Γ: [lawRelation('عزم الثقل الدقيق', '\\Gamma_w=-mgd\\sin\\theta'), lawRelation('تقريب الزاوية الصغيرة', '\\Gamma_w\\approx-mgd\\theta')],
    ω: [lawRelation('السرعة الزاوية', '\\omega=\\dot{\\theta}')],
    α: [lawRelation('التسارع الزاوي الدقيق', '\\alpha=\\ddot{\\theta}=-\\frac{mgd}{I_\\Delta}\\sin\\theta'), lawRelation('للسعات الصغيرة', '\\alpha=-\\omega_0^2\\theta')],
    g: [lawRelation('شدة الثقل', 'W=mg'), lawRelation('النبض الخاص', '\\omega_0=\\sqrt{\\frac{mgd}{I_\\Delta}}')],
    'ω₀': [lawRelation('للسعات الصغيرة', '\\omega_0=\\sqrt{\\frac{mgd}{I_\\Delta}}'), lawRelation('من الدور', '\\omega_0=\\frac{2\\pi}{T_0}')],
    'T₀': [lawRelation('للسعات الصغيرة', 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}'), lawRelation('من النبض', 'T_0=\\frac{2\\pi}{\\omega_0}')],
    'T′₀': [lawRelation('تقريب السعة الكبيرة', 'T_0\\prime\\approx T_0\\left(1+\\frac{\\theta_{max}^2}{16}\\right)', 'تقريب دور الحركة عند السعات الكبيرة.')],
  },
};

const extraSymbolCards = {
  spring: [],
  torsion: [
    ['ω', 'السرعة الزاوية اللحظية؛ مشتقة الإزاحة الزاوية وتتغير أثناء الحركة', 'rad/s', [
      lawRelation('من مشتقة الإزاحة الزاوية', '\\omega=\\dot{\\theta}'),
      lawRelation('الحل التوافقي', '\\omega(t)=-\\omega_0\\theta_{max}\\sin(\\omega_0t+\\varphi)'),
      lawRelation('السرعة الزاوية الأعظمية', '\\omega_{max}=\\omega_0\\theta_{max}'),
      lawRelation('العلاقة الذهبية للسرعة الزاوية', '\\omega=\\omega_0\\sqrt{\\theta_{max}^2-\\theta^2}'),
    ]],
    ['Eₖ', 'الطاقة الحركية الدورانية', 'J', [
      lawRelation('الطاقة الحركية من الطاقة الكلية والكامنة', 'E_k=E-E_p'),
      lawRelation('الطاقة الحركية الدورانية', 'E_k=\\frac12I_\\Delta\\omega^2'),
    ]],
    ['Eₚ', 'الطاقة الكامنة الدورانية', 'J', [
      lawRelation('الطاقة الكامنة من الطاقة الكلية والحركية', 'E_p=E-E_k'),
      lawRelation('الطاقة الكامنة الدورانية', 'E_p=\\frac12k\\theta^2'),
    ]],
    ['E', 'الطاقة الميكانيكية الكلية', 'J', [
      lawRelation('جمع الطاقات الحركية والكامنة', 'E=E_k+E_p'),
      lawRelation('الطاقة الكلية عند السعة الزاوية', 'E=\\frac12k\\theta_{max}^2'),
    ]],
  ],
  simple: [
    ['v', 'السرعة الخطية للكرة على مسارها', 'm/s', [
      lawRelation('العلاقة الحركية', 'v=L\\omega'),
      lawRelation('الطاقة الميكانيكية', 'v^2=2gL(\\cos\\theta-\\cos\\theta_{max})', 'لنواس مثالي يبدأ من السكون عند θmax.'),
    ]],
    ['Eₖ', 'الطاقة الحركية', 'J', [
      lawRelation('تعريف الطاقة الحركية', 'E_k=\\frac12mv^2'),
      lawRelation('بدلالة السرعة الزاوية', 'E_k=\\frac12mL^2\\omega^2'),
      lawRelation('نظرية الطاقة الحركية', '\\Delta E_k=E_{k2}-E_{k1}=\\sum W(\\vec F)'),
      lawRelation('من انحفاظ الطاقة للنواس المحرر من السكون', 'E_k=E-E_p=mgL(\\cos\\theta-\\cos\\theta_{max})', 'عندما يبدأ النواس من السكون عند الزاوية θmax.'),
    ]],
    ['Eₚ', 'الطاقة الكامنة الثقالية نسبةً إلى أدنى موضع', 'J', [
      lawRelation('من الارتفاع عن المستوى المرجعي', 'E_p=mgh', 'h ارتفاع الجسم عن المستوى المرجعي المختار.'),
      lawRelation('للنواس البسيط، نسبةً إلى أدنى موضع', 'E_p=mgL(1-\\cos\\theta)'),
      lawRelation('من انحفاظ الطاقة الميكانيكية', 'E_p=E-E_k', 'للنواس المثالي عند اختيار E ثابتة.'),
    ]],
    ['E', 'الطاقة الميكانيكية الكلية', 'J', [
      lawRelation('مجموع الطاقتين', 'E=E_k+E_p'),
      lawRelation('النواس المحرر من السكون عند θmax', 'E=mgL(1-\\cos\\theta_{max})', 'طاقة ثقالية كلية ثابتة للنواس المثالي.'),
    ]],
  ],
  compound: [
    ['Lₑq', 'طول النواس البسيط المكافئ للدور نفسه', 'm', [
      lawRelation('الطول المكافئ', 'L_{eq}=\\frac{I_\\Delta}{md}'),
    ]],
    ['Eₖ', 'الطاقة الحركية الدورانية', 'J', [
      lawRelation('الطاقة الحركية', 'E_k=\\frac12I_\\Delta\\dot{\\theta}^{2}'),
      lawRelation('بدلالة السرعة الزاوية', 'E_k=\\frac12I_\\Delta\\omega^2'),
    ]],
    ['Eₚ', 'الطاقة الكامنة الثقالية نسبةً إلى أدنى موضع', 'J', [
      lawRelation('الطاقة الكامنة', 'E_p=mgd(1-\\cos\\theta)'),
    ]],
    ['E', 'الطاقة الميكانيكية الكلية', 'J', [
      lawRelation('مجموع الطاقتين', 'E=E_k+E_p', 'ثابتة في غياب الفقد.'),
      lawRelation('النواس المحرر من السكون عند θmax', 'E=mgd(1-\\cos\\theta_{max})', 'm كتلة الجملة الكلية وd بعد مركز عطالتها عن محور الدوران.'),
    ]],
  ],
};

const symbolDisplayLatex = {
  w: 'w',
  'Xₘₐₓ': 'X_{max}',
  'vₘₐₓ': 'v_{max}',
  'aₘₐₓ': 'a_{max}',
  'Eₖ': 'E_k',
  'Eₚ': 'E_p',
  'T₀': 'T_0',
  'T′': 'T\\prime',
  'T′₀': 'T_0^{\\prime}',
  'Wₜ': 'W_t',
  'Wₙ': 'W_n',
  'f₀': 'f_0',
  'ω₀': '\\omega_0',
  'θₘₐₓ': '\\theta_{max}',
  'x₀': 'x_0',
  'x̄': '\\bar{x}',
  'IΔ': 'I_\\Delta',
  I_C: 'I_C',
  'I_{C,rod}': 'I_{C,\\mathrm{rod}}',
  y_C: 'y_C',
  'm′': 'm\\prime',
  'm″': 'm^{\\prime\\prime}',
  'r′': 'r\\prime',
  'r″': 'r^{\\prime\\prime}',
  'Δ': '\\Delta',
  'α': '\\alpha',
  'g': 'g',
  'Lₑq': 'L_{eq}',
  'φ': '\\varphi',
  'φ₀': '\\phi_0',
  'Φ': '\\Phi',
  F: '\\vec F',
  'Γ': '\\Gamma',
  'Γ⃗η⃗/Δ': '\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}',
  'α': '\\alpha',
  'τ': '\\tau',
  'ω': '\\omega',
  'w = mg': 'W',
  'Fₛ': 'F_s',
  'Δt': '\\Delta t',
  'Fₘₐₓ': 'F_{max}',
  'Fₛ₀': 'F_{s0}',
  'R_f': 'R_f',
  'P_f': 'P_f',
  'θ': '\\theta',
  'ℓ': '\\ell',
};

function renderSymbolGuide(mode, visibleModes = Object.keys(symbolGuide)) {
  const modes = mode === 'all' ? visibleModes : [mode];
  return modes.map((key) => `
    <section class="symbol-guide-section">
      <header class="symbol-guide-heading">
        ${mode === 'all' ? `<h4>${modeTitles[key]}</h4>` : '<h4>البطاقات والقوانين</h4>'}
        <div class="symbol-guide-actions">
          <button type="button" class="law-visibility-toggle" data-law-visibility-all aria-pressed="false" aria-label="إخفاء القوانين والوحدات في جميع البطاقات" title="إخفاء القوانين والوحدات في جميع البطاقات">
            ${iconSvg('eye')}
          </button>
          <div class="law-search" role="search">
            <button type="button" class="law-search-toggle" aria-expanded="false" aria-controls="law-search-${key}" aria-label="البحث عن قانون">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"></circle><path d="m16 16 4 4"></path></svg>
            </button>
            <div class="law-search-popover" id="law-search-${key}" hidden>
              <input type="search" class="law-search-input" placeholder="اكتب الرمز أو اسمه أو وحدته..." aria-label="البحث بالرمز أو اسمه أو وحدته" autocomplete="off">
              <button type="button" class="law-search-clear" data-law-search-clear hidden>مسح الاختيارات</button>
              <div class="law-search-results" role="status" aria-live="polite"></div>
            </div>
          </div>
        </div>
      </header>
      ${key === 'torsion' ? '<p class="symbol-card-condition">مرجع قوانين الفتل: دفتر البيان، PDF ص<bdi dir="ltr">28–31</bdi>؛ وورقة القوانين، PDF ص<bdi dir="ltr">2–3</bdi>.</p>' : ''}
      <div class="symbol-carousel" role="region" aria-label="بطاقات قوانين ${modeTitles[key]}" aria-roledescription="carousel">
        <div class="symbol-carousel-controls" role="group" aria-label="التنقل بين بطاقات قوانين ${modeTitles[key]}">
          <button type="button" data-carousel-step="-1" aria-label="البطاقة السابقة" disabled>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <span class="symbol-carousel-counter" aria-live="polite" dir="ltr"></span>
          <button type="button" data-carousel-step="1" aria-label="البطاقة التالية">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
        <div class="symbol-carousel-viewport" tabindex="0" aria-label="اسحب لعرض بقية البطاقات">
          <div class="symbol-card-grid">${[
    ...symbolGuide[key]
      .map(([symbol, meaning, unit]) => [symbol, meaning, unit, symbolCardRelations[key]?.[symbol] ?? []]),
    ...(extraSymbolCards[key] ?? []),
  ].map(([symbol, meaning, unit, relations], index) => {
        const displaySymbol = symbolDisplayLatex[symbol] ?? symbol;
        return `
          <article class="symbol-physics-card law-physics-card" style="--card-order:${index % 5}" aria-roledescription="slide" aria-label="${symbol}: ${meaning}">
            <header class="symbol-card-header">
              <span class="symbol-card-mark" dir="ltr">${equationMarkup(displaySymbol)}</span>
              <div class="symbol-card-meta">
                <span class="symbol-card-unit" dir="ltr">${unit || 'بلا وحدة'}</span>
                ${relations.length ? `<button type="button" class="symbol-card-visibility-toggle" data-card-laws-toggle aria-pressed="false" aria-label="إخفاء معادلات ${symbol}" title="إخفاء المعادلات">${iconSvg('eye')}</button>` : ''}
              </div>
            </header>
            <p class="symbol-card-meaning">${meaning}</p>
            <div class="symbol-card-laws" id="symbol-laws-${key}-${index}">
              ${relations.map(({ source, latex, condition, visualMarkup }) => `
                <section class="symbol-card-law">
                  <h5>${source}</h5>
                  ${latex ? `<div class="symbol-card-equation">${equationMarkup(latex, true)}</div>` : ''}
                  ${condition ? `<p class="symbol-card-condition">${condition}</p>` : ''}
                  ${visualMarkup}
                </section>
              `).join('')}
            </div>
          </article>`;
      }).join('')}</div>
        </div>
      </div>
    </section>
  `).join('');
}

const symbolCarouselCleanups = new WeakMap();

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLocaleLowerCase('ar')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/ـ/g, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

const symbolArabicAliases = {
  w: ['قوة ثقل', 'الثقل', 'وزن', 'weight'],
  m: ['كتلة', 'كتلة الجسم', 'mass'],
  k: ['ثابت المرونة', 'ثابت صلابة النابض', 'ثابت النابض', 'ثابت الفتل', 'صلابة', 'spring constant', 'torsion constant'],
  'x₀': ['استطالة سكونية', 'استطالة التوازن', 'استطالة النابض'],
  O: ['موضع التوازن', 'مركز الاهتزاز', 'نقطة التوازن'],
  'Fₛ': ['قوة النابض', 'قوة الشد', 'قوة مرونة النابض', 'spring force'],
  g: ['تسارع الجاذبية', 'الجاذبية الأرضية', 'gravity'],
  N: ['عدد الاهتزازات', 'عدد الدورات'],
  'Δt': ['الفترة الزمنية', 'الزمن المقاس', 'time interval'],
  'x̄': ['المطال', 'مطال', 'إزاحة', 'displacement', 'x'],
  F: ['قوة الإرجاع', 'محصلة القوى', 'قوة', 'restoring force'],
  'Xₘₐₓ': ['المطال الأعظمي', 'السعة', 'سعة الاهتزاز', 'maximum displacement'],
  v: ['السرعة اللحظية', 'سرعة', 'velocity'],
  'vₘₐₓ': ['السرعة الأعظمية', 'أقصى سرعة', 'maximum velocity'],
  a: ['التسارع اللحظي', 'تسارع', 'acceleration'],
  'aₘₐₓ': ['التسارع الأعظمي', 'أقصى تسارع', 'maximum acceleration'],
  'ω₀': ['النبض الخاص', 'النبض الزاوي الخاص', 'النبض', 'omega صفر', 'omega', 'angular frequency'],
  ω: ['السرعة الزاوية', 'السرعة الزاوية اللحظية', 'omega'],
  'T₀': ['الدور الخاص', 'دور الاهتزاز', 'period'],
  'T′': ['الدور التقريبي', 'دور السعة الكبيرة', 'approximate period'],
  'T′₀': ['الدور التقريبي', 'دور السعة الكبيرة', 'approximate large-amplitude period'],
  'f₀': ['التواتر الخاص', 'التردد الخاص', 'تواتر', 'frequency'],
  'φ': ['الطور الابتدائي', 'فاي', 'فاين', 'الفاي', 'phi', 'initial phase'],
  Φ: ['طور الحركة', 'الطور', 'فاي', 'فاين', 'phi', 'phase'],
  t: ['الزمن', 'time'],
  'Eₖ': ['الطاقة الحركية', 'kinetic energy'],
  'Eₚ': ['الطاقة الكامنة', 'الطاقة الكامنة المرونية', 'الطاقة الكامنة الثقالية', 'potential energy'],
  E: ['الطاقة الكلية', 'الطاقة الميكانيكية الكلية', 'total energy', 'mechanical energy'],
  'θ': ['الإزاحة الزاوية', 'زاوية الإزاحة', 'theta', 'ثيتا'],
  'θₘₐₓ': ['السعة الزاوية', 'أقصى زاوية', 'maximum angle', 'ثيتا أعظمي'],
  'Wₜ': ['مركبة الثقل المماسية', 'مركبة الوزن المماسية', 'tangential weight component'],
  'Wₙ': ['مركبة الثقل الناظمية', 'مركبة الوزن الناظمية', 'normal weight component'],
  M: ['كتلة الساق', 'كتلة الجسم الصلب', 'كتلة'],
  L: ['طول الخيط', 'طول الساق', 'طول'],
  'ℓ': ['طول الساق', 'طول'],
  r: ['بعد الثقل', 'نصف القطر', 'بعد الكتلة عن المحور'],
  'IΔ': ['عزم العطالة', 'عزم القصور الذاتي', 'moment of inertia'],
  Γ: ['عزم الإرجاع', 'عزم الفتل', 'torque'],
  'Γ⃗η⃗/Δ': ['عزم مزدوجة الفتل', 'عزم الإرجاع', 'عزم الفتل', 'restoring torque'],
  α: ['التسارع الزاوي', 'تسارع زاوي', 'angular acceleration'],
  τ: ['عزم ثقل الجسم', 'العزم', 'torque'],
  T: ['شد الخيط', 'التوتر', 'توتر الخيط', 'tension'],
  d: ['المسافة من المحور', 'بعد مركز العطالة', 'distance'],
  g: ['تسارع الجاذبية', 'الجاذبية', 'gravity'],
  'm′': ['كتلة إضافية', 'كتلة مضافة'],
  'mₜₒₜ': ['الكتلة الكلية', 'الكتلة الكلية للجسم المركب'],
  'yᵣₒd': ['موضع الساق', 'موقع الساق'],
  'yₑₙd': ['موضع الكتلة الإضافية', 'موقع الكتلة الإضافية'],
  'Lₑq': ['الطول المكافئ', 'طول نواس مكافئ'],
  W: ['مقدار الثقل', 'وزن الجسم', 'weight'],
};

const inertiaDiagramCleanups = new WeakMap();

function setupInertiaTreeDiagrams(root) {
  inertiaDiagramCleanups.get(root)?.forEach((cleanup) => cleanup());
  const cleanups = [];
  inertiaDiagramCleanups.set(root, cleanups);

  root.querySelectorAll('.inertia-tree-stage').forEach((stage) => {
    const tree = stage.querySelector('.inertia-decomposition, .compound-inertia-tree');
    if (!tree) return;
    const law = tree.closest('.symbol-card-law') ?? stage.parentElement;
    const toggle = law?.querySelector('.inertia-tree-mode-toggle');
    const isCompound = tree.classList.contains('compound-inertia-tree');
    let compact = false;

    const availableWidth = () => {
      const style = window.getComputedStyle(tree);
      return tree.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    };

    const naturalWidth = () => {
      const previous = tree.style.getPropertyValue('--tree-zoom');
      tree.style.setProperty('--tree-zoom', '1');
      let natural = 0;
      if (isCompound) {
        const inner = tree.querySelector('.compound-inertia-tree-inner');
        natural = inner ? inner.getBoundingClientRect().width : 0;
      } else {
        [...tree.children].forEach((child) => {
          natural += child.getBoundingClientRect().width;
        });
      }
      if (previous) tree.style.setProperty('--tree-zoom', previous);
      else tree.style.removeProperty('--tree-zoom');
      return natural;
    };

    const updateEdges = () => {
      const max = tree.scrollWidth - tree.clientWidth;
      const compactNow = tree.classList.contains('is-tree-compact');
      stage.classList.toggle('is-compact', compactNow);
      stage.classList.toggle('can-scroll-start', !compactNow && max > 4 && tree.scrollLeft > 4);
      stage.classList.toggle('can-scroll-end', !compactNow && max > 4 && tree.scrollLeft < max - 4);
    };

    const update = () => {
      // Hidden cards (other carousel slides on phones) have no layout yet.
      if (!tree.clientWidth) return;
      const available = availableWidth();
      const natural = naturalWidth();
      const overflows = natural > available + 4;
      if (toggle) toggle.hidden = !overflows;
      if (!overflows) {
        compact = false;
        tree.classList.remove('is-tree-compact');
        tree.style.removeProperty('--tree-zoom');
        law?.classList.remove('is-tree-compact-mode');
      } else if (compact) {
        tree.classList.add('is-tree-compact');
        tree.style.setProperty('--tree-zoom', String(Math.min(1, available / natural)));
        law?.classList.add('is-tree-compact-mode');
      } else {
        tree.classList.remove('is-tree-compact');
        tree.style.removeProperty('--tree-zoom');
        law?.classList.remove('is-tree-compact-mode');
      }
      if (toggle) {
        const isCompact = compact && overflows;
        toggle.setAttribute('aria-pressed', String(isCompact));
        toggle.textContent = isCompact ? 'العرض الطبيعي مع التمرير' : 'عرض الشجرة كاملة';
      }
      updateEdges();
    };

    // Only a user-driven pan dismisses the hint; the programmatic centering of
    // the compound tree must leave it visible.
    let userInteracting = false;
    const markInteraction = () => { userInteracting = true; };
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach((type) => {
      tree.addEventListener(type, markInteraction, { passive: true });
      cleanups.push(() => tree.removeEventListener(type, markInteraction));
    });

    const handleScroll = () => {
      updateEdges();
      if (userInteracting && Math.abs(tree.scrollLeft) > 4) law?.classList.add('tree-hint-dismissed');
    };
    tree.addEventListener('scroll', handleScroll, { passive: true });
    cleanups.push(() => tree.removeEventListener('scroll', handleScroll));

    const handleToggle = () => {
      compact = !compact;
      update();
    };
    toggle?.addEventListener('click', handleToggle);
    cleanups.push(() => toggle?.removeEventListener('click', handleToggle));

    const observer = new ResizeObserver(update);
    observer.observe(tree);
    // KaTeX renders lazily; re-check once fonts settle so the fit is exact.
    document.fonts?.ready?.then(() => {
      if (root.isConnected) update();
    });
    cleanups.push(() => observer.disconnect());
    update();
  });
}

function setupSymbolCarousels(root) {
  symbolCarouselCleanups.get(root)?.forEach((cleanup) => cleanup());
  const cleanups = [];
  symbolCarouselCleanups.set(root, cleanups);
  setupInertiaTreeDiagrams(root);

  root.querySelectorAll('.symbol-carousel').forEach((carousel) => {
    const viewport = carousel.querySelector('.symbol-carousel-viewport');
    const cards = [...carousel.querySelectorAll('.symbol-physics-card')];
    const [previous, next] = carousel.querySelectorAll('[data-carousel-step]');
    const counter = carousel.querySelector('.symbol-carousel-counter');
    const singleCardQuery = window.matchMedia('(max-width: 600px)');
    let activeIndex = 0;
    let scrollEndTimer;
    let drag;
    const selectedIndices = [];
    const selectedSet = new Set();

    const resizeSlides = () => {
      const viewportStyle = window.getComputedStyle(viewport);
      const horizontalPadding = (
        parseFloat(viewportStyle.paddingInlineStart)
        + parseFloat(viewportStyle.paddingInlineEnd)
      );
      const width = Math.max(0, viewport.clientWidth - horizontalPadding - 4);
      const mobile = window.matchMedia('(max-width: 650px)').matches;
      const cardWidth = mobile
        ? width
        : Math.max(220, (width - 28) / 3);
      cards.forEach((card) => {
        card.style.setProperty('--carousel-slide-width', `${width}px`);
        card.style.setProperty('--carousel-card-width', `${cardWidth}px`);
      });
    };

    const getOrderedCards = () => [...viewport.querySelectorAll('.symbol-physics-card')];

    const updateButtons = () => {
      const orderedCards = getOrderedCards();
      const single = singleCardQuery.matches;
      const canNavigate = orderedCards.length > 1;
      const position = orderedCards.indexOf(cards[activeIndex]);
      // Phones step through the cards without wrapping, so the edge buttons
      // reflect that there is nothing before the first card or after the last.
      previous.disabled = !canNavigate || (single && position <= 0);
      next.disabled = !canNavigate || (single && position >= orderedCards.length - 1);
      if (counter) {
        counter.textContent = position >= 0 ? `${position + 1} / ${orderedCards.length}` : '';
      }
    };

    // The compound IΔ tree is wider than the phone card; start it centered on
    // the root equation so both side branches peek in as scroll affordance.
    const centerWideTree = (card) => {
      card.querySelectorAll('.compound-inertia-tree').forEach((tree) => {
        if (tree.dataset.centered === 'true') return;
        const overflow = tree.scrollWidth - tree.clientWidth;
        tree.scrollLeft = overflow > 0 ? overflow / 2 : 0;
        tree.dataset.centered = 'true';
      });
    };

    // On phones the carousel shows one card at a time at its natural height
    // (no nested vertical scroll, no fixed-height blank space). Tablets and
    // desktops keep the horizontal pager untouched.
    const applyActiveCard = () => {
      const single = singleCardQuery.matches;
      cards.forEach((card, index) => {
        const active = single && index === activeIndex;
        card.classList.toggle('is-active', active);
        if (active) centerWideTree(card);
      });
    };

    const syncIndex = () => {
      if (singleCardQuery.matches) {
        applyActiveCard();
        updateButtons();
        return;
      }
      const bounds = viewport.getBoundingClientRect();
      const orderedCards = getOrderedCards();
      const closestCard = orderedCards.reduce((closest, card) => (
        Math.abs(card.getBoundingClientRect().left - bounds.left)
          < Math.abs(closest.getBoundingClientRect().left - bounds.left)
          ? card
          : closest
      ), orderedCards[0]);
      activeIndex = cards.indexOf(closestCard);
      applyActiveCard();
      updateButtons();
    };

    const move = (offset) => {
      const orderedCards = getOrderedCards();
      if (!orderedCards.length) return;
      const single = singleCardQuery.matches;
      const activeCard = cards[activeIndex];
      const activeCardIndex = orderedCards.indexOf(activeCard);
      const rawTarget = activeCardIndex + offset;
      if (single && (rawTarget < 0 || rawTarget >= orderedCards.length)) return;
      const targetIndex = single
        ? rawTarget
        : (rawTarget + orderedCards.length) % orderedCards.length;
      const targetCard = orderedCards[targetIndex];
      activeIndex = cards.indexOf(targetCard);
      if (single) {
        applyActiveCard();
        updateButtons();
        return;
      }
      const card = targetCard;
      const cardLeft = card.getBoundingClientRect().left - viewport.getBoundingClientRect().left + viewport.scrollLeft;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      viewport.scrollTo({
        left: cardLeft,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
      updateButtons();
    };

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));

    // Horizontal swipe between cards on phones.
    let touchStart;
    viewport.addEventListener('touchstart', (event) => {
      // Horizontal pans inside wide diagrams and scrollable equations belong
      // to those elements, not to the card swipe navigation.
      const inHorizontalScroller = event.target.closest?.('.inertia-decomposition, .compound-inertia-tree, .symbol-card-equation');
      touchStart = singleCardQuery.matches && event.touches.length === 1 && !inHorizontalScroller
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
        : undefined;
    }, { passive: true });
    viewport.addEventListener('touchend', (event) => {
      if (!touchStart || !singleCardQuery.matches) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      touchStart = undefined;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      move(dx < 0 ? 1 : -1);
    }, { passive: true });
    viewport.addEventListener('touchcancel', () => { touchStart = undefined; }, { passive: true });

    const handleSingleCardChange = () => {
      if (!singleCardQuery.matches) viewport.scrollLeft = 0;
      syncIndex();
    };
    singleCardQuery.addEventListener('change', handleSingleCardChange);
    cleanups.push(() => singleCardQuery.removeEventListener('change', handleSingleCardChange));
    viewport.addEventListener('scroll', () => {
      window.clearTimeout(scrollEndTimer);
      scrollEndTimer = window.setTimeout(syncIndex, 140);
    }, { passive: true });
    viewport.addEventListener('scrollend', syncIndex);

    viewport.addEventListener('pointerdown', (event) => {
      if (singleCardQuery.matches
        || event.pointerType !== 'mouse'
        || event.button !== 0
        || event.target.closest('button, a, input, select, textarea, summary, .symbol-card-equation')) return;
      drag = { pointerId: event.pointerId, startX: event.clientX, lastX: event.clientX, moved: false };
      viewport.style.scrollBehavior = 'auto';
      viewport.setPointerCapture(event.pointerId);
    });

    viewport.addEventListener('pointermove', (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const delta = event.clientX - drag.lastX;
      drag.lastX = event.clientX;
      if (!drag.moved && Math.abs(event.clientX - drag.startX) > 4) {
        drag.moved = true;
        viewport.classList.add('is-dragging');
      }
      if (drag.moved) {
        event.preventDefault();
        viewport.scrollBy({ left: -delta, behavior: 'auto' });
      }
    });

    const stopDragging = (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const direction = event.clientX - drag.startX;
      const moved = drag.moved && event.type === 'pointerup' && Math.abs(direction) > 40;
      drag = undefined;
      viewport.style.scrollBehavior = '';
      viewport.classList.remove('is-dragging');
      if (moved) move(direction < 0 ? 1 : -1);
      else syncIndex();
    };
    viewport.addEventListener('pointerup', stopDragging);
    viewport.addEventListener('pointercancel', stopDragging);
    viewport.addEventListener('lostpointercapture', stopDragging);

    const searchSection = carousel.closest('.symbol-guide-section');
    const searchToggle = searchSection?.querySelector('.law-search-toggle');
    const searchPopover = searchSection?.querySelector('.law-search-popover');
    const searchInput = searchSection?.querySelector('.law-search-input');
    const searchResults = searchSection?.querySelector('.law-search-results');
    const searchClear = searchSection?.querySelector('[data-law-search-clear]');
    const allLawsToggle = searchSection?.querySelector('[data-law-visibility-all]');
    const equationSelector = [
      '.symbol-card-equation',
      '.inertia-decomposition-total',
      '.inertia-decomposition-formula',
      '.inertia-decomposition-branch-law',
      '.inertia-law-equation',
      '.torsion-inertia-equation',
      '.compound-inertia-tree [data-katex]',
    ].join(',');
    const getCardEquationElements = (card) => [...card.querySelectorAll(equationSelector)];
    const cardsWithEquations = cards.filter((card) => getCardEquationElements(card).length > 0);
    const cardEquationsAreHidden = (card) => {
      const equationElements = getCardEquationElements(card);
      return equationElements.length > 0
        && equationElements.every((element) => element.classList.contains('law-equation-hidden'));
    };
    const updateAllEquationsToggle = () => {
      if (!allLawsToggle) return;
      const allHidden = cardsWithEquations.length > 0
        && cardsWithEquations.every(cardEquationsAreHidden);
      const label = `${allHidden ? 'إظهار' : 'إخفاء'} القوانين والوحدات في جميع البطاقات`;
      allLawsToggle.setAttribute('aria-pressed', String(allHidden));
      allLawsToggle.setAttribute('aria-label', label);
      allLawsToggle.title = label;
      allLawsToggle.innerHTML = iconSvg(allHidden ? 'eyeOff' : 'eye');
    };
    const setCardEquationsHidden = (card, hidden) => {
      const equationElements = getCardEquationElements(card);
      const toggle = card.querySelector('[data-card-laws-toggle]');
      if (!equationElements.length || !toggle) return;
      equationElements.forEach((element) => element.classList.toggle('law-equation-hidden', hidden));
      card.querySelector('.symbol-card-unit')?.classList.toggle('unit-hidden', hidden);
      const label = `${hidden ? 'إظهار' : 'إخفاء'} قوانين ووحدة ${card.getAttribute('aria-label')?.split(':')[0] ?? ''}`;
      toggle.setAttribute('aria-pressed', String(hidden));
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      toggle.innerHTML = iconSvg(hidden ? 'eyeOff' : 'eye');
    };

    cards.forEach((card) => {
      const toggle = card.querySelector('[data-card-laws-toggle]');
      if (!toggle) return;
      toggle.addEventListener('click', (event) => {
        event.stopPropagation();
        setCardEquationsHidden(card, !cardEquationsAreHidden(card));
        updateAllEquationsToggle();
      });
    });

    allLawsToggle?.addEventListener('click', () => {
      const allHidden = cardsWithEquations.length > 0
        && cardsWithEquations.every(cardEquationsAreHidden);
      cardsWithEquations.forEach((card) => setCardEquationsHidden(card, !allHidden));
      updateAllEquationsToggle();
    });
    updateAllEquationsToggle();

    if (searchToggle && searchPopover && searchInput && searchResults) {
      searchToggle.addEventListener('click', (event) => {
        event.stopPropagation();
        const open = searchPopover.hidden;
        searchPopover.hidden = !open;
        searchToggle.setAttribute('aria-expanded', String(open));
        if (open) {
          searchInput.focus();
          searchInput.select();
        }
      });

      const reorderSelectedCards = () => {
        const grid = viewport.querySelector('.symbol-card-grid');
        if (!grid) return;
        const selectedCards = selectedIndices.map((index) => cards[index]);
        const remainingCards = cards.filter((card, index) => !selectedSet.has(index));
        [...selectedCards, ...remainingCards].forEach((card) => grid.append(card));

        cards.forEach((card, index) => {
          card.classList.toggle('law-card-selected', selectedSet.has(index));
        });
        if (searchClear) searchClear.hidden = selectedIndices.length === 0;

        if (selectedIndices.length) {
          activeIndex = selectedIndices[0];
          move(0);
        } else {
          syncIndex();
        }
      };

      searchInput.addEventListener('input', () => {
        const query = normalizeSearchText(searchInput.value);
        if (!query) {
          searchResults.innerHTML = '';
          cards.forEach((card) => card.classList.remove('law-card-highlight'));
          return;
        }
        const queryTokens = query.split(' ').filter(Boolean);
        const matches = cards.map((card, index) => {
          const symbol = card.getAttribute('aria-label')?.split(':')[0]?.trim() || '';
          const unit = card.querySelector('.symbol-card-unit')?.textContent?.trim() || '';
          const aliases = symbolArabicAliases[symbol] ?? [];
          const haystack = normalizeSearchText([
            symbol,
            unit,
            card.textContent,
            ...aliases,
          ].join(' '));
          const matched = queryTokens.every((token) => haystack.includes(token));
          const symbolNormalized = normalizeSearchText(symbol);
          const aliasesNormalized = aliases.map(normalizeSearchText);
          const exact = symbolNormalized === query
            || aliasesNormalized.includes(query)
            || normalizeSearchText(unit) === query;
          const starts = haystack.startsWith(query);
          return { card, index, symbol, matched, rank: exact ? 0 : starts ? 1 : 2 };
        })
          .filter((match) => match.matched)
          .sort((a, b) => a.rank - b.rank || a.index - b.index);

        searchResults.innerHTML = matches.length
          ? matches.slice(0, 12).map(({ card, index, symbol }) => {
              const selected = selectedSet.has(index);
              const meaning = card.querySelector('.symbol-card-meaning')?.textContent?.trim() || '';
              const unit = card.querySelector('.symbol-card-unit')?.textContent?.trim() || '';
              const arabicName = (symbolArabicAliases[symbol] ?? [])
                .find((alias) => /[\u0600-\u06ff]/u.test(alias));
              const name = arabicName ?? meaning.split(/[؛،.]/, 1)[0].trim();
              return `
                <button type="button" class="law-search-result${selected ? ' is-selected' : ''}" data-law-result="${index}" aria-pressed="${selected}">
                  <span class="law-search-result-check">${selected ? '✓' : '+'}</span>
                  <span class="law-search-result-symbol" dir="ltr">${symbol}</span>
                  <span class="law-search-result-copy"><strong>${name}</strong><small dir="ltr">${unit}</small></span>
                </button>
              `;
            }).join('')
          : '<span>لا توجد بطاقات مطابقة</span>';

        cards.forEach((card) => card.classList.remove('law-card-highlight'));
        matches.forEach(({ card }) => card.classList.add('law-card-highlight'));
      });

      searchResults.addEventListener('click', (event) => {
        const button = event.target.closest('[data-law-result]');
        if (!button) return;
        const index = Number(button.dataset.lawResult);
        if (selectedSet.has(index)) {
          selectedSet.delete(index);
          selectedIndices.splice(selectedIndices.indexOf(index), 1);
        } else {
          selectedSet.add(index);
          selectedIndices.push(index);
        }
        reorderSelectedCards();
        searchInput.dispatchEvent(new Event('input'));
        // On phones the popover sits over the card, so close it after a pick
        // to reveal the selected card immediately.
        if (singleCardQuery.matches) {
          searchPopover.hidden = true;
          searchToggle.setAttribute('aria-expanded', 'false');
        }
      });

      searchClear?.addEventListener('click', () => {
        selectedIndices.splice(0);
        selectedSet.clear();
        reorderSelectedCards();
        searchInput.dispatchEvent(new Event('input'));
      });

      searchPopover.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          searchPopover.hidden = true;
          searchToggle.setAttribute('aria-expanded', 'false');
          searchToggle.focus();
        }
      });

      cleanups.push(() => {
        searchToggle.replaceWith(searchToggle.cloneNode(true));
      });
    }

    const resizeObserver = new ResizeObserver(() => {
      resizeSlides();
      syncIndex();
    });
    resizeObserver.observe(viewport);
    cleanups.push(() => {
      resizeObserver.disconnect();
      window.clearTimeout(scrollEndTimer);
    });
    resizeSlides();
    syncIndex();
  });
}

let symbolCarouselSetupVersion = 0;
function scheduleSymbolCarouselSetup(root) {
  const version = ++symbolCarouselSetupVersion;
  const setup = () => {
    if (version !== symbolCarouselSetupVersion || !root.isConnected) return;
    setupSymbolCarousels(root);
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(setup, { timeout: 180 });
  } else {
    window.setTimeout(setup, 0);
  }
}

const sourceLawContent = {
  spring: '',
  torsion: '',
  simple: '',
  compound: '',
};

const springTheoryHTML = `
  <div class="spring-theory">
    <details>
      <summary>1) الرموز ووحداتها</summary>
      <div class="law-table-wrap">
        <table class="spring-theory-symbols">
          <thead><tr><th>الرمز</th><th>المعنى</th><th>الواحدة</th></tr></thead>
          <tbody>
            <tr><td dir="ltr">w</td><td>قوة ثقل الجسم</td><td dir="ltr">N</td></tr>
            <tr><td dir="ltr">m</td><td>كتلة الجسم المهتز</td><td dir="ltr">kg</td></tr>
            <tr><td dir="ltr">k</td><td>ثابت صلابة النابض</td><td dir="ltr">N/m</td></tr>
            <tr><td dir="ltr">${equationMarkup('x_0')}</td><td>الاستطالة السكونية عند التوازن</td><td dir="ltr">m</td></tr>
            <tr><td dir="ltr">x</td><td>المطال، إزاحة الجسم عن O</td><td dir="ltr">m</td></tr>
            <tr><td dir="ltr">F</td><td>قوة الإرجاع المحصلة نحو موضع التوازن</td><td dir="ltr">N</td></tr>
            <tr><td dir="ltr">X<sub>max</sub></td><td>المطال الأعظمي (سعة الاهتزاز)</td><td dir="ltr">m</td></tr>
            <tr><td dir="ltr">ω₀</td><td>النبض الخاص للحركة</td><td dir="ltr">rad/s</td></tr>
            <tr><td dir="ltr">T₀</td><td>الدور الخاص</td><td dir="ltr">s</td></tr>
            <tr><td dir="ltr">f₀</td><td>التواتر الخاص</td><td dir="ltr">Hz</td></tr>
            <tr><td dir="ltr">v</td><td>السرعة اللحظية</td><td dir="ltr">m/s</td></tr>
            <tr><td dir="ltr">a</td><td>التسارع اللحظي</td><td dir="ltr">m/s²</td></tr>
            <tr><td dir="ltr">φ</td><td>الطور الابتدائي</td><td dir="ltr">rad</td></tr>
            <tr><td dir="ltr">Φ</td><td>طور الحركة</td><td dir="ltr">rad</td></tr>
            <tr><td dir="ltr">t</td><td>الزمن</td><td dir="ltr">s</td></tr>
            <tr><td dir="ltr">E<sub>k</sub>, E<sub>p</sub>, E</td><td>الطاقتان الحركية والمرونية والطاقة الكلية</td><td dir="ltr">J</td></tr>
          </tbody>
        </table>
      </div>
    </details>
    <details>
      <summary>2) الحركة التوافقية وتمثيل فرينل</summary>
      <ul>
        <li>السعة هي طول نصف قطر دائرة فرينل، ومطال الحركة هو مسقط النقطة الدوّارة على محور الحركة.</li>
        <li>يوافق النبض الخاص السرعة الزاوية الثابتة لدوران نقطة فرينل.</li>
        <li class="theory-equation">${equationMarkup('x=X_{max}\\cos(\\omega_0t+\\varphi)', true)}</li>
        <li class="theory-equation">${equationMarkup('\\cos(\\omega_0t+\\varphi)=\\frac{x}{X_{max}}')}</li>
      </ul>
    </details>
    <details>
      <summary>3) قوة الإرجاع ومعادلة الحركة</summary>
      <div class="spring-theory-equations">
        <p>باتخاذ O مبدأً للمطال، تكون قوة الإرجاع متناسبة مع المطال ومعاكسة له بالإشارة:</p>
        <p>${equationMarkup('\\vec F=-k\\vec x,\\qquad m\\ddot{x}=-kx', true)}</p>
        <p>${equationMarkup('\\ddot{x}=-\\frac{k}{m}x', true)}</p>
        <p>${equationMarkup('v(t)=-\\omega_0X_{max}\\sin(\\omega_0t+\\varphi)', true)}</p>
        <p>${equationMarkup('a(t)=-\\omega_0^2x', true)}</p>
      </div>
    </details>
    <details>
      <summary>4) خصائص الدور الخاص والاستطالة السكونية</summary>
      <p class="theory-equation">${equationMarkup('\\omega_0=\\sqrt{\\frac{k}{m}},\\qquad T_0=\\frac{2\\pi}{\\omega_0}=2\\pi\\sqrt{\\frac{m}{k}}', true)}</p>
      <p>الدور مستقل عن السعة Xₘₐₓ وتسارع الجاذبية g. عند الاتزان السكوني يتوازن الثقل مع استطالة النابض.</p>
      <p class="theory-equation">${equationMarkup('w=mg=kx_0,\\qquad x_0=\\frac{mg}{k}', true)}</p>
    </details>
    <details>
      <summary>5) الطاقة والعلاقات عند المواضع الخاصة</summary>
      <div class="spring-theory-equations">
        <p>${equationMarkup('E_k=\\frac12mv^2,\\qquad E_p=\\frac12kx^2', true)}</p>
        <p>${equationMarkup('E=E_k+E_p=\\frac12kX_{max}^2=\\frac12m\\omega_0^2X_{max}^2', true)}</p>
        <p>${equationMarkup('v=\\pm\\omega_0\\sqrt{X_{max}^2-x^2}', true)}</p>
        <p>${equationMarkup('x=0\\Rightarrow a=0,\\quad |v|=v_{max},\\quad E_k=E', true)}</p>
        <p>${equationMarkup('x=\\pm X_{max}\\Rightarrow v=0,\\quad |a|=a_{max},\\quad E_p=E', true)}</p>
        <p>${equationMarkup('x=\\pm\\frac{X_{max}}{\\sqrt{2}}\\Rightarrow E_k=E_p', true)}</p>
      </div>
    </details>
  </div>`;

const comparisonData = {
  spring: {
    name: 'النواس المرن',
    type: 'حركة انسحابية مستقيمة اهتزازية توافقية بسيطة',
    equation: equationMarkup('\\vec{F}=-k\\bar{x}'),
    inertia: 'الكتلة m (kg)',
    period: equationMarkup('T_0=2\\pi\\sqrt{\\frac{m}{k}}'),
    omega: equationMarkup('\\omega_0=\\sqrt{\\frac{k}{m}}'),
    massEffect: 'يزداد الدور طرداً مع الجذر التربيعي للكتلة √m',
    amplitudeEffect: 'مستقل تماماً عن سعة الاهتزاز Xₘₐₓ',
  },
  torsion: {
    name: 'نواس الفتل',
    type: 'حركة دورانية اهتزازية توافقية بسيطة في مستوى أفقي',
    equation: equationMarkup('\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}'),
    inertia: 'عزم العطالة I<sub>Δ</sub> (kg·m<sup>2</sup>)',
    period: equationMarkup('T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}'),
    omega: equationMarkup('\\omega_0=\\sqrt{\\frac{k}{I_\\Delta}}'),
    massEffect: 'يتغير حسب عزم العطالة وتوزيع الكتلة I<sub>Δ</sub>',
    amplitudeEffect: 'مستقل تماماً عن السعة الزاوية θ<sub>max</sub>',
  },
  simple: {
    name: 'النواس الثقلي البسيط',
    type: 'حركة دورانية اهتزازية في مستوى شاقولي (سعات صغيرة)',
    equation: equationMarkup('\\Gamma=-mgl\\theta'),
    inertia: 'عزم العطالة للكرة I<sub>Δ</sub> = m · l<sup>2</sup>',
    period: equationMarkup('T_0=2\\pi\\sqrt{\\frac{l}{g}}'),
    omega: equationMarkup('\\omega_0=\\sqrt{\\frac{g}{l}}'),
    massEffect: 'مستقل تماماً عن الكتلة m (لا يتغير بتغير الكتلة)',
    amplitudeEffect: 'مستقل عن السعة فقط في الزوايا الصغيرة θ ≤ 0.24rad',
  },
  compound: {
    name: 'النواس الثقلي المركب',
    type: 'حركة دورانية اهتزازية لجسم صلب في مستوى شاقولي',
    equation: equationMarkup('\\Gamma_w=-mgd\\sin\\theta'),
    inertia: 'الكتلة الكلية m (kg) وعزم العطالة I<sub>Δ</sub> (kg·m<sup>2</sup>)',
    period: equationMarkup('T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}'),
    omega: equationMarkup('\\omega_0=\\sqrt{\\frac{mgd}{I_\\Delta}}'),
    massEffect: 'يتحدد من الكتلة الكلية وتوزيعها؛ ويجب إعادة حساب m وd وI<sub>Δ</sub>',
    amplitudeEffect: 'مستقل عن السعة في مجال الزوايا الصغيرة θ ≤ 0.24rad فقط',
  },
};

const comprehensiveComparison = `
  <section class="source-law-card comparison-card">
    <h5>جدول المقارنة الشامل الكامل بين النواسات الأربعة</h5>
    <div class="law-table-wrap">
      <table class="law-table comprehensive-table">
        <thead>
          <tr>
            <th>وجه المقارنة</th>
            <th>النواس المرن</th>
            <th>نواس الفتل</th>
            <th>النواس الثقلي البسيط</th>
            <th>النواس الثقلي المركب</th>
          </tr>
        </thead>
        <tbody>
          <tr><th>نوع الحركة</th><td>انسحابية مستقيمة اهتزازية</td><td>دورانية اهتزازية أفقية</td><td>دورانية اهتزازية شاقولية</td><td>دورانية اهتزازية لجسم صلب</td></tr>
          <tr>
            <th>معادلة الإرجاع / العزم</th>
            <td class="law-equation">${equationMarkup('\\vec{F}=-k\\bar{x}')}</td>
            <td class="law-equation">${equationMarkup('\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}')}</td>
            <td class="law-equation">${equationMarkup('\\Gamma=-mgl\\theta')}</td>
            <td class="law-equation">${equationMarkup('\\Gamma=-mgd\\sin\\theta')}</td>
          </tr>
          <tr>
            <th>عنصر القصور (العطالة)</th>
            <td>الكتلة m (kg)</td>
            <td>عزم العطالة I<sub>Δ</sub> (kg·m<sup>2</sup>)</td>
            <td>عزم العطالة I<sub>Δ</sub> = m l<sup>2</sup></td>
            <td>عزم عطالة الجسم I<sub>Δ</sub></td>
          </tr>
          <tr>
            <th>قانون الدور الخاص (T<sub>0</sub>)</th>
            <td class="law-equation">${equationMarkup('T_0=2\\pi\\sqrt{\\frac{m}{k}}')}</td>
            <td class="law-equation">${equationMarkup('T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}')}</td>
            <td class="law-equation">${equationMarkup('T_0=2\\pi\\sqrt{\\frac{l}{g}}')}</td>
            <td class="law-equation">${equationMarkup('T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}')}</td>
          </tr>
          <tr>
            <th>تأثير الكتلة على الدور</th>
            <td>يزداد بزيادة الكتلة m</td>
            <td>يعتمد على توزيع الكتلة I<sub>Δ</sub></td>
            <td>مستقل تماماً عن الكتلة m</td>
            <td>يعتمد على الكتلة الكلية m وتوزيعها في d و I<sub>Δ</sub></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>`;

function createDynamicComparison() {
  return `
    <section class="source-law-card comparison-card dynamic-comparison">
      <div class="comparison-heading">
        <div>
          <span class="comparison-kicker">مختبر المقارنة</span>
          <h5>قارن بين النواسات</h5>
          <p>اختر نواسين لمقارنة القوانين والخواص مباشرة.</p>
        </div>
        <span class="comparison-icon" aria-hidden="true">⇄</span>
      </div>
      <div class="comparison-selectors">
        <label>النواس الأول:
          <select id="compare-first" data-compare-select="first" aria-label="النواس الأول للمقارنة">
            ${Object.entries(comparisonData).map(([key, pendulum]) => `<option value="${key}"${key === 'spring' ? ' selected' : ''}>${pendulum.name}</option>`).join('')}
          </select>
        </label>
        <label>النواس الثاني (للمقارنة):
          <select id="compare-second" data-compare-select="second" aria-label="النواس الثاني للمقارنة">
            ${Object.entries(comparisonData).map(([key, pendulum]) => `<option value="${key}"${key === 'torsion' ? ' selected' : ''}>${pendulum.name}</option>`).join('')}
          </select>
        </label>
        <div class="comparison-actions">
          <button type="button" class="comparison-action" data-compare-action="swap">تبديل النواسين</button>
          <button type="button" class="comparison-action secondary" data-compare-action="reset">إعادة الضبط</button>
        </div>
      </div>
      <p class="comparison-status" role="status" aria-live="polite"></p>
      <div class="law-table-wrap">
        <table class="law-table dynamic-table">
          <thead><tr><th>وجه المقارنة</th><th data-compare-heading="first">النواس المرن</th><th data-compare-heading="second">نواس الفتل</th></tr></thead>
          <tbody>
            <tr><th>نوع وطبيعة الحركة</th><td data-compare-value="first" data-field="type"></td><td data-compare-value="second" data-field="type"></td></tr>
            <tr><th>معادلة الإرجاع / العزم</th><td data-compare-value="first" data-field="equation" class="law-equation"></td><td data-compare-value="second" data-field="equation" class="law-equation"></td></tr>
            <tr><th>عنصر القصور الذاتي</th><td data-compare-value="first" data-field="inertia"></td><td data-compare-value="second" data-field="inertia"></td></tr>
            <tr><th>قانون الدور الخاص T<sub>0</sub></th><td data-compare-value="first" data-field="period" class="law-equation"></td><td data-compare-value="second" data-field="period" class="law-equation"></td></tr>
            <tr><th>قانون النبض الخاص ω<sub>0</sub></th><td data-compare-value="first" data-field="omega" class="law-equation"></td><td data-compare-value="second" data-field="omega" class="law-equation"></td></tr>
            <tr><th>تأثير الكتلة</th><td data-compare-value="first" data-field="massEffect"></td><td data-compare-value="second" data-field="massEffect"></td></tr>
            <tr><th>تأثير سعة الاهتزاز</th><td data-compare-value="first" data-field="amplitudeEffect"></td><td data-compare-value="second" data-field="amplitudeEffect"></td></tr>
          </tbody>
        </table>
      </div>
    </section>`;
}

function updateDynamicComparison(container) {
  const keys = ['first', 'second'].map((column) => (
    container.querySelector(`[data-compare-select="${column}"]`).value
  ));
  const pendulumsToCompare = keys.map((key) => comparisonData[key]);
  const fields = ['type', 'equation', 'inertia', 'period', 'omega', 'massEffect', 'amplitudeEffect'];

  for (const [index, column] of ['first', 'second'].entries()) {
    const pendulum = pendulumsToCompare[index];
    container.querySelector(`[data-compare-heading="${column}"]`).textContent = pendulum.name;
    container.querySelectorAll(`[data-compare-value="${column}"]`).forEach((cell) => {
      cell.innerHTML = pendulum[cell.dataset.field];
      cell.classList.toggle(
        'comparison-difference',
        keys[0] !== keys[1]
          && pendulumsToCompare[0][cell.dataset.field] !== pendulumsToCompare[1][cell.dataset.field],
      );
    });
  }
  renderEquations(container);

  const status = container.querySelector('.comparison-status');
  if (keys[0] === keys[1]) {
    status.textContent = 'تم اختيار النواس نفسه في الطرفين؛ قيم المقارنة متطابقة.';
    status.classList.add('same-pendulum');
  } else {
    const differenceCount = fields.filter((field) => (
      pendulumsToCompare[0][field] !== pendulumsToCompare[1][field]
    )).length;
    status.textContent = `تختلف النواسان في ${differenceCount} من أوجه المقارنة.`;
    status.classList.remove('same-pendulum');
  }
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(3));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function formatPhase(value) {
  const twelfths = Math.round(value / (Math.PI / 12));
  const divisor = (left, right) => right ? divisor(right, left % right) : left;
  const commonDivisor = divisor(Math.abs(twelfths), 12) || 1;
  const numerator = twelfths / commonDivisor;
  const denominator = 12 / commonDivisor;
  if (Math.abs(value - twelfths * Math.PI / 12) > 1e-8) return `${formatNumber(value)} rad`;
  if (numerator === 0) return '0 rad';
  const sign = numerator < 0 ? '−' : '';
  const magnitude = Math.abs(numerator);
  const fraction = denominator === 1
    ? (magnitude === 1 ? 'π' : `${magnitude}π`)
    : `${magnitude === 1 ? '' : magnitude}π/${denominator}`;
  return `${sign}${fraction} rad`;
}

function sceneSymbolValues(mode, pendulum) {
  const { params } = pendulum;
  const values = pendulum.stats();
  const entries = {
    spring: {
      t: [pendulum.time, 's'],
      w: [values.weight, 'N'],
      m: [params.m, 'kg'],
      k: [params.k, 'N/m'],
      'x₀': [values.x0, 'm'],
      x: [values.x, 'm'],
      'Xₘₐₓ': [params.Xmax, 'm'],
      v: [values.v, 'm/s'],
      a: [values.a, 'm/s²'],
      F: [values.F, 'N'],
      'ω₀': [values.omega0, 'rad/s'],
      'T₀': [values.T0, 's'],
      'f₀': [values.f0, 'Hz'],
      'φ': [params.phi, 'rad'],
      Φ: [values.phase, 'rad'],
    },
    torsion: {
      'Δ': ['محور سلك الفتل', '—'],
      t: [pendulum.time, 's'],
      'φ': [values.phi, 'rad'],
      Φ: [values.phase, 'rad'],
      θ: [values.theta, 'rad'],
      'θₘₐₓ': [params.thetaMax, 'rad'],
      ω: [values.omega, 'rad/s'],
      M: [params.M, 'kg'],
      L: [params.L, 'm'],
      m: [params.m, 'kg'],
      r: [params.r, 'm'],
      IΔ: [values.I, 'kg·m²'],
      k: [params.k, 'N·m/rad'],
      w: [values.weight, 'N'],
      T: [values.tension, 'N'],
      F: [values.restoringForce, 'N'],
      'Γ⃗η⃗/Δ': [values.torque, 'N·m'],
      α: [values.alpha, 'rad/s²'],
      'ω₀': [values.omega0, 'rad/s'],
      'T₀': [values.T0, 's'],
    },
    simple: {
      t: [pendulum.time, 's'],
      L: [params.L, 'm'],
      m: [params.m, 'kg'],
      IΔ: [params.m * params.L ** 2, 'kg·m²'],
      g: [params.g, 'm/s²'],
      θ: [values.theta, 'rad'],
      'θₘₐₓ': [params.thetaMax, 'rad'],
      ω: [values.omega, 'rad/s'],
      'φ': [params.thetaMax <= SMALL_ANGLE ? 0 : 'غير معرف في الحركة غير الجيبية', 'rad'],
      Φ: [params.thetaMax <= SMALL_ANGLE ? values.omega0 * pendulum.time : 'غير معرف في الحركة غير الجيبية', 'rad'],
      α: [-params.g / params.L * Math.sin(values.theta), 'rad/s²'],
      h: [params.L * (1 - Math.cos(values.theta)), 'm'],
      'ω₀': [values.omega0, 'rad/s'],
      'T₀': [values.T0, 's'],
      'T′₀': [values.Tprime, 's'],
      τ: [-params.m * params.g * params.L * Math.sin(values.theta), 'N·m'],
      T: [values.tension, 'N'],
      W: [params.m * params.g, 'N'],
      'Wₜ': [values.tangentWeight, 'N'],
      'Wₙ': [values.normalWeight, 'N'],
    },
    compound: {
      t: [pendulum.time, 's'],
      O: ['نقطة التعليق', '—'],
      C: ['مركز عطالة الجملة', '—'],
      'Δ': ['محور الدوران', '—'],
      M: [params.M, 'kg'],
      'ℓ': [params.l, 'm'],
      I_C: [values.I - values.m * values.d ** 2, 'kg·m²'],
      'I_{C,rod}': [params.M * params.l ** 2 / 12, 'kg·m²'],
      f: [params.f, ''],
      y_C: [params.l * (0.5 - params.f), 'm'],
      'm′': [params.mp, 'kg'],
      'r′': [params.r1, 'm'],
      'm″': [params.mp2 ?? 0, 'kg'],
      'r″': [params.r2, 'm'],
      m: [values.m, 'kg'],
      d: [values.d, 'm'],
      IΔ: [values.I, 'kg·m²'],
      g: [G, 'm/s²'],
      θ: [values.theta, 'rad'],
      'θₘₐₓ': [params.thetaMax, 'rad'],
      W: [values.m * G, 'N'],
      R: [values.reactionMagnitude, 'N'],
      Γ: [values.torque, 'N·m'],
      ω: [values.omega, 'rad/s'],
      α: [values.alpha, 'rad/s²'],
      'φ₀': [0, 'rad'],
      Φ: [params.thetaMax <= SMALL_ANGLE ? values.omega0 * pendulum.time : 'غير معرف في الحركة غير الجيبية', 'rad'],
      'ω₀': [values.omega0, 'rad/s'],
      'T₀': [values.T0, 's'],
      'T′₀': [largeAmplitudePeriod(values.T0, params.thetaMax), 's'],
    },
  };
  return entries[mode];
}

const editableSymbolKeys = {
  spring: { m: 'm', k: 'k', Xmax: 'Xₘₐₓ', phi: 'φ' },
  torsion: { M: 'M', L: 'L', m: 'm', r: 'r', k: 'k', thetaMax: 'θₘₐₓ' },
  simple: { L: 'L', m: 'm', g: 'g', thetaMax: 'θₘₐₓ' },
  compound: { M: 'M', l: 'ℓ', f: 'f', mp: 'm′', r1: 'r′', mp2: 'm″', r2: 'r″', thetaMax: 'θₘₐₓ' },
};

export function createUI(pendulums, actions, preferences = null) {
  const app = document.querySelector('#app');
  if (!app) throw new Error('The application root element #app is missing.');
  const accessManager = createLocalAccessManager();
  let appearance = applyAppearance(preferences?.appearance);

  app.innerHTML = `
    <div class="app-shell">
      <button class="rail-backdrop" id="rail-backdrop" type="button" aria-label="إغلاق قائمة المشاهد" tabindex="-1"></button>
      <aside class="pendulum-rail" id="pendulum-rail" aria-label="قائمة المشاهد">
        <div class="rail-heading">
          <div class="rail-title">
            <span class="rail-kicker">مختبر النواسات</span>
            <strong>اختر المشهد</strong>
          </div>
          <button id="menu-close" type="button" aria-label="إغلاق القائمة">${iconSvg('close')}</button>
        </div>
        <nav class="rail-nav">
          <button class="nav-tab rail-tab" data-mode="all" type="button"><span class="rail-icon">${iconSvg('grid')}</span><span>عرض النواسات الأربعة</span></button>
          <button class="nav-tab rail-tab" data-mode="spring" type="button"><span class="rail-icon">${iconSvg('spring')}</span><span>النواس المرن</span></button>
          <button class="nav-tab rail-tab" data-mode="torsion" type="button"><span class="rail-icon">${iconSvg('orbit')}</span><span>نواس الفتل</span></button>
          <button class="nav-tab rail-tab" data-mode="simple" data-paid-mode="simple" type="button" aria-label="النواس البسيط، يتطلب رمز فتح"><span class="rail-icon">${iconSvg('pendulum')}</span><span>النواس البسيط</span><small class="rail-lock-badge" data-paid-badge>يتطلب رمز</small></button>
          <button class="nav-tab rail-tab" data-mode="compound" data-paid-mode="compound" type="button" aria-label="النواس المركب، يتطلب رمز فتح"><span class="rail-icon">${iconSvg('node')}</span><span>النواس المركب</span><small class="rail-lock-badge" data-paid-badge>يتطلب رمز</small></button>
        </nav>
        <p class="rail-hint" aria-label="اختر مشهداً للمتابعة، أو أغلق القائمة">
          <kbd>Esc</kbd><span class="rail-hint-desktop">للإغلاق، أو اختر مشهداً للمتابعة</span>
          <span class="rail-hint-touch">اختر مشهداً للمتابعة، أو اضغط زر الإغلاق</span>
        </p>
      </aside>
      <header class="topbar">
        <div class="brand">
          <img class="brand-mark" src="${import.meta.env.BASE_URL}elite-icon.svg" width="52" height="52" alt="" aria-hidden="true" />
          <div><h1>مختبر النواسات الأربع</h1><p>فجر الـ600 · مختبر فيزياء تفاعلي</p></div>
        </div>
        <details class="appearance-picker" id="appearance-picker">
          <summary class="appearance-toggle" aria-label="اختيار المظهر اللوني" title="اختيار المظهر اللوني">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.4-3.4 1.8 1.8 0 0 1 1.3-3.1H18a3 3 0 0 0 3-3c0-4.7-4-8.5-9-8.5Z" />
              <circle cx="7.5" cy="10" r="1" /><circle cx="10" cy="6.8" r="1" /><circle cx="15" cy="7.5" r="1" />
            </svg>
          </summary>
          <div class="appearance-menu" role="group" aria-label="المظاهر اللونية">
            <p class="appearance-menu-title">اختر المظهر</p>
            <button type="button" class="appearance-option" data-appearance="classic" aria-pressed="false">
              <span class="appearance-swatch appearance-swatch-classic" aria-hidden="true"></span><span>أسود وذهبي</span><span class="appearance-check" aria-hidden="true">✓</span>
            </button>
            <button type="button" class="appearance-option" data-appearance="ivory-forest" aria-pressed="false">
              <span class="appearance-swatch appearance-swatch-ivory" aria-hidden="true"></span><span>ورق عاجي وأخضر غابي</span><span class="appearance-check" aria-hidden="true">✓</span>
            </button>
            <button type="button" class="appearance-option" data-appearance="mist-blue" aria-pressed="false">
              <span class="appearance-swatch appearance-swatch-mist" aria-hidden="true"></span><span>ضباب أزرق وبترولي</span><span class="appearance-check" aria-hidden="true">✓</span>
            </button>
            <button type="button" class="appearance-option" data-appearance="midnight-teal" aria-pressed="false">
              <span class="appearance-swatch appearance-swatch-midnight" aria-hidden="true"></span><span>ليل كحلي وتركواز</span><span class="appearance-check" aria-hidden="true">✓</span>
            </button>
          </div>
        </details>
        <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="pendulum-rail" aria-label="فتح قائمة النواسات">
          ${iconSvg('menu')}
        </button>
      </header>

      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow"><span class="eyebrow-dot"></span> مختبر الفيزياء التفاعلي</span>
          <h2>افهم الحركة، واكتشف <span>النواسات الأربعة</span></h2>
          <p>عدّل المعاملات، وشاهد أثرها مباشرة في الحركة والقياسات والقوانين الفيزيائية.</p>
          <div class="hero-actions">
            <a class="hero-action hero-action-primary" href="#scene-wrap" data-scene-link data-home-mode="spring">ابدأ التجربة</a>
            <a class="hero-action hero-action-secondary" href="#scene-wrap" data-scene-link data-home-mode="all">قارن بين النواسات</a>
          </div>
        </div>
        <aside class="einstein-card" aria-label="مشهد تعليمي متحرك لألبرت أينشتاين">
          <div class="einstein-visual">
            <img
              class="einstein-image"
              src="${einsteinArtwork}"
              alt="ألبرت أينشتاين يشير إلى المشاهد أمام سبورة ومعادلات ذرية، مع فقاعة عربية تقول: هذه قوانيني، ادرسها لكي تنجح!"
              width="1008"
              height="1080"
              fetchpriority="high"
              decoding="async"
            />
          </div>
        </aside>
      </section>

      <div class="layout">
        <section class="scene-panel">
          <div class="scene-header">
            <div class="scene-header-title">
              <h3>مشهد النواس ثلاثي الأبعاد</h3>
              <span class="pill">محاكاة حية 3D</span>
              <span class="paid-scenes-note" id="paid-scenes-note" hidden>
                النواس البسيط والمركب يحتاجان رمز فتح.
                <button type="button" data-open-access>إدخال الرمز</button>
              </span>
            </div>
            <div class="scene-header-actions" role="toolbar" aria-label="تحكم المشهد">
              <button class="scene-header-action" id="scene-sidebar-toggle" type="button"
                aria-expanded="true" aria-controls="side-stack" title="إظهار المعاملات" aria-label="إظهار لوحة المعاملات">
                ${iconSvg('panelExpand')}
                <span>المعاملات</span>
              </button>
              <button class="scene-header-action" id="scene-focus-toggle" type="button"
                aria-pressed="false" title="وضع التركيز" aria-label="تفعيل وضع التركيز">
                ${iconSvg('focus')}
                <span>تركيز</span>
              </button>
              <button class="scene-header-action" id="scene-fullscreen-toggle" type="button"
                aria-pressed="false" title="ملء الشاشة" aria-label="ملء الشاشة">
                ${iconSvg('expand')}
                <span>ملء الشاشة</span>
              </button>
              <button class="scene-header-action" id="scene-realism-toggle" type="button"
                aria-pressed="true" title="إيقاف الوضع الواقعي" aria-label="إيقاف الوضع الواقعي">
                ${iconSvg('realism')}
                <span>واقع</span>
              </button>
              <button class="scene-header-action access-status-button" id="access-status-open" type="button"
                title="حالة رموز الفتح" aria-label="حالة رموز الفتح">
                ${iconSvg('eye')}
                <span>حالة الرموز</span>
              </button>
            </div>
          </div>
          <div class="scene-stage">
            <div class="scene-visual">
              <div id="scene-wrap" aria-label="المشهد الفيزيائي ثلاثي الأبعاد"></div>
              <button class="scene-help-toggle" id="scene-help-toggle" type="button"
                aria-expanded="false" aria-controls="scene-help-panel">
                ${iconSvg('help')}
                <span>دليل المشهد</span>
              </button>
              <aside class="scene-help-panel" id="scene-help-panel" aria-label="دليل المشهد" hidden>
                <header>
                  <strong>كيف تتفاعل مع المشهد؟</strong>
                  <button class="scene-help-close" id="scene-help-close" type="button" aria-label="إغلاق دليل المشهد">${iconSvg('close')}</button>
                </header>
                <p>اسحب الخلفية بإصبعك أو بالفأرة لتدوير المشهد، واسحب الكتلة أو الساق لتغيير وضع البداية. قرّب بإيماءة القرص أو عجلة الفأرة. اضغط + أو - للتكبير والتصغير، وR لإعادة الملاءمة. أثناء التجوّل استخدم WASD أو مفاتيح الاتجاه، واضغط Escape للخروج.</p>
                <ul>
                  <li><span class="legend-swatch legend-pendulum"></span>النواس: الجسم والخيط أو الساق</li>
                  <li><span class="legend-swatch legend-motion"></span>الحركة: اتجاه التأرجح أو الإزاحة</li>
                  <li><span class="legend-swatch legend-shadow"></span>الظل: موضع إسقاط الجسم على الأرض</li>
                  <li><span class="legend-swatch legend-label"></span>العلامات: أسماء وعناصر توضيحية قابلة للإظهار</li>
                </ul>
                <button class="onboarding-reopen" id="onboarding-open" type="button">إعادة عرض دليل البداية</button>
              </aside>
              <p class="scene-drag-hint" id="scene-drag-hint" role="status">
                اسحب الخلفية لتدوير المشهد؛ اسحب الكتلة أو الساق لتغيير وضع البداية ثم أفلت.
              </p>
              <button class="torsion-cases-toggle" id="torsion-cases-toggle" type="button"
                aria-expanded="false" aria-controls="torsion-cases-menu" aria-label="عرض حالات نواس الفتل" hidden>
                ${iconSvg('menu')}
                <span>حالات الفتل</span>
              </button>
              <button class="simple-cases-toggle" id="simple-cases-toggle" type="button"
                aria-expanded="false" aria-controls="simple-cases-menu" aria-label="عرض حالات النواس البسيط" hidden>
                ${iconSvg('menu')}
                <span>حالات النواس</span>
              </button>
              <button class="compound-cases-toggle" id="compound-cases-toggle" type="button"
                aria-expanded="false" aria-controls="compound-cases-menu" aria-label="عرض حالات النواس المركب" hidden>
                ${iconSvg('menu')}
                <span>حالات المركب</span>
              </button>
              <section class="compound-cases-menu" id="compound-cases-menu" aria-label="حالات النواس المركب" hidden>
                <h4>حالات تغيير تركيب الكتل</h4>
                <p class="compound-cases-intro">اختر ساقًا بلا كتل نقطية أو أضف كتلة أو كتلتين؛ زاوية البدء تُضبط بصورة مستقلة.</p>
                <div class="compound-case-list">
                  ${compoundMotionCases.map(({ id, title, phase, state: caseState }) => `
                    <button class="compound-case-option" type="button" data-compound-case="${id}" aria-pressed="false">
                      <span>${title}</span>
                      <small dir="ltr">${phase}</small>
                      <small dir="ltr">${caseState}</small>
                    </button>
                  `).join('')}
                </div>
              </section>
              <output class="compound-case-status" id="compound-case-status" aria-live="polite" hidden></output>
              <section class="simple-cases-menu" id="simple-cases-menu" aria-label="حالات النواس البسيط" hidden>
                <h4>اختر حالة النواس البسيط</h4>
                <div class="simple-case-list">
                  ${simpleMotionCases.map(({ id, title, phase, state: caseState }) => `
                    <button class="simple-case-option" type="button" data-simple-case="${id}" aria-pressed="false">
                      <span>${title}</span>
                      <small dir="ltr">${phase}</small>
                      <small dir="ltr">${caseState}</small>
                    </button>
                  `).join('')}
                </div>
              </section>
              <output class="simple-case-status" id="simple-case-status" aria-live="polite" hidden></output>
              <section class="torsion-cases-menu" id="torsion-cases-menu" aria-label="حالات نواس الفتل" hidden>
                <h4>حالات تغيير الكتل</h4>
                <div class="torsion-reference">
                  <div class="torsion-reference-illustration">${torsionApparatusIllustration()}</div>
                  <div>
                    <strong>تأثير الكتل في نواس الفتل</strong>
                    <p>اختر ساقًا بلا كتل نقطية أو أضف كتلتين متماثلتين، ثم غيّر بعدهما عن المحور Δ لملاحظة أثر عزم العطالة في الدور.</p>
                    <small>زاوية البدء تُضبط بصورة مستقلة عن هذه الحالات.</small>
                  </div>
                </div>
                <div class="torsion-case-list">
                  ${torsionMotionCases.map(({ id, title, phase, radius, state: caseState }) => `
                    <button class="torsion-case-option" type="button" data-torsion-case="${id}" aria-pressed="false">
                      <span class="torsion-case-illustration">${torsionCaseIllustration(radius)}</span>
                      <span class="torsion-case-copy">
                        <span>${title}</span>
                        <small dir="ltr">${phase}</small>
                        <small dir="ltr">${caseState}</small>
                      </span>
                    </button>
                  `).join('')}
                </div>
              </section>
              <output class="torsion-case-status" id="torsion-case-status" aria-live="polite" hidden></output>
              <button class="scene-controls-toggle" id="scene-controls-toggle" type="button"
                aria-expanded="false" aria-controls="scene-controls-panel" aria-label="فتح أدوات المشهد">
                ${iconSvg('sliders')}
                <span>أدوات المشهد</span>
              </button>
              <aside class="scene-controls-panel" id="scene-controls-panel" role="dialog" aria-label="لوحة تحكم المشهد" hidden>
                <header class="scene-controls-header">
                  <strong>أدوات المشهد</strong>
                  <button class="scene-controls-close" id="scene-controls-close" type="button" title="إغلاق" aria-label="إغلاق لوحة التحكم">${iconSvg('close')}</button>
                </header>
                <div class="motion-control-dock" id="motion-control-dock" aria-label="تحكم الحركة والزمن">
                  <section class="tool-section" aria-label="التحكم بالحركة">
                    <h4>الحركة</h4>
                    <div class="transport-controls" role="toolbar" aria-label="التحكم بالحركة">
                      <button class="icon-tool" id="step-back" type="button" title="خطوة للخلف" aria-label="خطوة للخلف">${iconSvg('stepBack')}</button>
                      <button class="icon-tool play-tool" id="toggle-play" type="button" title="إيقاف مؤقت" aria-label="إيقاف مؤقت" aria-pressed="true">${iconSvg('pause')}</button>
                      <button class="icon-tool" id="step-forward" type="button" title="خطوة للأمام" aria-label="خطوة للأمام">${iconSvg('stepForward')}</button>
                      <button class="icon-tool" id="reset-motion" type="button" title="إعادة الحركة إلى البداية" aria-label="إعادة الحركة إلى البداية">${iconSvg('reset')}</button>
                    </div>
                  </section>
                  <section class="tool-section">
                    <h4>سرعة التشغيل</h4>
                    <div class="speed-control" role="group" aria-label="سرعة تشغيل المحاكاة">
                      <button type="button" data-speed="0.25" aria-pressed="false">0.25x</button>
                      <button type="button" data-speed="0.5" aria-pressed="false">0.5x</button>
                      <button type="button" data-speed="1" class="active" aria-pressed="true">1x</button>
                      <button type="button" data-speed="2" aria-pressed="false">2x</button>
                    </div>
                  </section>
                  <section class="tool-section">
                    <h4>أدوات العرض</h4>
                    <div class="scene-tools">
                      <button class="icon-tool" id="zoom-out" type="button" title="تصغير" aria-label="تصغير">${iconSvg('zoomOut')}</button>
                      <button class="icon-tool" id="zoom-in" type="button" title="تكبير" aria-label="تكبير">${iconSvg('zoomIn')}</button>
                      <button class="icon-tool" id="front-view" type="button" title="ملاءمة المشهد" aria-label="ملاءمة المشهد">${iconSvg('fit')}</button>
                      <button class="icon-tool" id="toggle-forces" type="button" title="إخفاء القوى" aria-label="إخفاء القوى" aria-pressed="true">${iconSvg('force')}</button>
                      <button class="icon-tool" id="toggle-energy" type="button" title="إخفاء الطاقة" aria-label="إخفاء الطاقة" aria-pressed="true">${iconSvg('energy')}</button>
                      <button class="icon-tool" id="toggle-fresnel" type="button" title="إخفاء تمثيل فرينل" aria-label="إخفاء تمثيل فرينل" aria-pressed="true">${iconSvg('fresnel')}</button>
                      <button class="icon-tool" id="toggle-audio" type="button" title="تشغيل الصوت الهادئ" aria-label="تشغيل الصوت الهادئ" aria-pressed="false">${iconSvg('volume')}</button>
                    </div>
                    <output class="scene-tool-name" id="scene-tool-name" aria-live="polite">مرر فوق الأداة لعرض اسمها</output>
                  </section>
                  <section class="tool-section camera-tools" aria-label="الكاميرا والعلامات">
                    <h4>الكاميرا والعلامات</h4>
                    <div class="scene-camera-presets" role="group" aria-label="زوايا الكاميرا">
                      <button class="camera-preset" type="button" data-camera-preset="front">${iconSvg('front')}<span>أمامي</span></button>
                      <button class="camera-preset" type="button" data-camera-preset="side">${iconSvg('side')}<span>جانبي</span></button>
                      <button class="camera-preset" type="button" data-camera-preset="top">${iconSvg('top')}<span>علوي</span></button>
                    </div>
                    <div class="scene-camera-toggles">
                      <button class="scene-mode-toggle" id="scene-walk-toggle" type="button" aria-pressed="false">
                        ${iconSvg('walk')}<span>بدء التجوّل</span>
                      </button>
                      <button class="scene-mode-toggle" id="scene-labels-toggle" type="button" aria-pressed="true">
                        ${iconSvg('eye')}<span>إخفاء العلامات</span>
                      </button>
                    </div>
                    <label class="scene-quality-control" for="scene-quality">
                      <span>جودة الرسم</span>
                      <select id="scene-quality" aria-label="جودة الرسم">
                        <option value="auto">تلقائية</option>
                        <option value="high">عالية</option>
                        <option value="medium">متوسطة</option>
                        <option value="low">منخفضة</option>
                      </select>
                    </label>
                  </section>
                  <div class="time-axis" id="spring-time-axis">
                    <div class="time-axis-head">
                      <span>المؤشر الزمني</span>
                      <div class="timeline-readouts" dir="ltr">
                        <output id="timeline-time-readout">t = 0.00 s</output>
                        <output id="timeline-ratio-readout">t/T = 0.00</output>
                      </div>
                    </div>
                    <input id="spring-timeline" type="range" min="0" max="2" step="0.001" value="0" aria-label="شريط الزمن" dir="ltr">
                    <div class="time-ticks" aria-hidden="true" dir="ltr">
                      <span style="left:0%">0</span>
                      <span style="left:12.5%">T/4</span>
                      <span style="left:25%">T/2</span>
                      <span style="left:37.5%">3T/4</span>
                      <span style="left:50%">T</span>
                      <span style="left:75%">3T/2</span>
                      <span style="left:100%">2T</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <aside class="side-stack" id="side-stack">
          <button class="panel-toggle sidebar-restore" id="restore-sidebar" type="button" aria-expanded="false" aria-controls="side-stack" aria-label="إظهار لوحة التحكم" title="إظهار لوحة التحكم">
            ${iconSvg('panelExpand')}
          </button>
          <section class="panel controls-panel">
              <button class="controls-panel-heading" id="toggle-sidebar" type="button" aria-expanded="true" aria-controls="side-stack" aria-label="إخفاء لوحة التحكم" title="إخفاء لوحة التحكم">
                <span class="controls-panel-title">تابع المطال للنواس المرن</span>
                <span class="spring-qa-group-icon controls-panel-icon">${iconSvg('chevronUp')}</span>
              </button>
              <aside class="scene-symbol-panel" id="scene-symbol-panel" aria-label="رموز النواس وقيمه">
                <div id="scene-symbol-list"></div>
              </aside>
          </section>
          <section class="panel" id="theory" hidden><h3>العلاقات النظرية</h3><div id="info-box"></div></section>
        </aside>
      </div>
      <div class="below-stage-blocks" id="below-stage-blocks">
        <section class="reorderable-block" data-order-id="scene-key">
          <button class="drag-handle" type="button" draggable="true" aria-label="سحب دليل الرموز لإعادة ترتيبه" title="اسحب لإعادة الترتيب">${iconSvg('drag')}</button>
          <details class="scene-key" id="scene-key" aria-label="دليل الرموز والقوانين">
            <summary class="scene-key-title">
              <span class="scene-key-label">دليل رموز المشهد: المعاني والوحدات والقوانين</span>
              <span class="spring-qa-group-icon scene-key-icon">${iconSvg('chevronDown')}</span>
            </summary>
            <div class="scene-key-items" id="symbol-guide-content"></div>
          </details>
        </section>
        <section class="reorderable-block" data-order-id="law-dock">
          <button class="drag-handle" type="button" draggable="true" aria-label="سحب القوانين لإعادة ترتيبها" title="اسحب لإعادة الترتيب">${iconSvg('drag')}</button>
          <div class="law-dock" id="law-dock" aria-label="القوانين والحسابات أسفل المشهد"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="qa-theory" id="spring-qa-theory-panel" aria-label="الأسئلة النظرية" hidden>
          <div id="spring-qa-theory-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="qa-problems" id="spring-qa-problems-panel" aria-label="مسائل النواس المرن" hidden>
          <div id="spring-qa-problems-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="qa-multiple-choice" id="spring-qa-multiple-choice-panel" aria-label="أسئلة اختر الإجابة" hidden>
          <div id="spring-qa-multiple-choice-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="torsion-qa-theory" id="torsion-qa-theory-panel" aria-label="الأسئلة النظرية لنواس الفتل" hidden>
          <div id="torsion-qa-theory-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="torsion-qa-problems" id="torsion-qa-problems-panel" aria-label="مسائل نواس الفتل" hidden>
          <div id="torsion-qa-problems-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="torsion-qa-multiple-choice" id="torsion-qa-multiple-choice-panel" aria-label="اختر الإجابة في نواس الفتل" hidden>
          <div id="torsion-qa-multiple-choice-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="simple-qa-theory" id="simple-qa-theory-panel" aria-label="الأسئلة النظرية للنواس البسيط" hidden>
          <div id="simple-qa-theory-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="simple-qa-problems" id="simple-qa-problems-panel" aria-label="مسائل النواس البسيط" hidden>
          <div id="simple-qa-problems-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="compound-qa-theory" id="compound-qa-theory-panel" aria-label="أسئلة نظرية النواس المركب" hidden>
          <div id="compound-qa-theory-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="compound-qa-problems" id="compound-qa-problems-panel" aria-label="مسائل النواس المركب" hidden>
          <div id="compound-qa-problems-sections"></div>
        </section>
        <section class="panel spring-qa-panel reorderable-block" data-order-id="compound-qa-multiple-choice" id="compound-qa-multiple-choice-panel" aria-label="اختيارات النواس المركب" hidden>
          <div id="compound-qa-multiple-choice-sections"></div>
        </section>
      </div>
      <dialog class="access-code-dialog" id="access-code-dialog" aria-labelledby="access-code-title">
        <form class="access-code-form" id="access-code-form">
          <button class="access-code-close" type="button" data-access-close aria-label="إغلاق">×</button>
          <span class="access-code-kicker">إدارة الوصول</span>
          <h2 id="access-code-title">إدارة رموز الفتح</h2>
          <section class="access-code-entry" id="access-code-entry">
            <p>الرمز الصحيح يفتح النواسين البسيط والمركب معًا على هذا المتصفح.</p>
            <label for="access-code-input">رمز الفتح</label>
            <input id="access-code-input" name="accessCode" type="text" autocomplete="one-time-code"
              autocapitalize="characters" spellcheck="false" placeholder="N4-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" required>
            <output class="access-code-status" id="access-code-status" aria-live="polite"></output>
            <div class="access-code-actions">
              <button class="access-code-submit" id="access-code-submit" type="submit">تحقق وافتح المشهدين</button>
              <button class="access-code-cancel" type="button" data-access-close>إلغاء</button>
            </div>
          </section>
          <details class="access-usage-details" id="access-usage-details">
            <summary>حالة الرموز على هذا الجهاز (0/${ACCESS_CODE_COUNT})</summary>
            <p>هذه الإحصاءات محلية لهذا المتصفح فقط، ولا تُزامن بين المستخدمين أو الأجهزة.</p>
            <div class="access-usage-report" id="access-usage-report"></div>
          </details>
          <p class="access-code-warning">
            قفل محلي تجريبي: يمكن تجاوزه أو إعادة استخدام الرمز من جهاز آخر أو بعد مسح بيانات المتصفح.
            لا يُعد إثباتًا للدفع ولا يمنع الاحتيال.
          </p>
        </form>
      </dialog>
      <dialog class="onboarding-dialog" id="onboarding-dialog" aria-labelledby="onboarding-title" aria-describedby="onboarding-copy">
        <div class="onboarding-content">
          <header class="onboarding-header">
            <p class="onboarding-step" aria-live="polite">الخطوة <span id="onboarding-step-count">1</span> من 3</p>
            <button type="button" class="onboarding-skip" id="onboarding-skip">تخطي الدليل</button>
          </header>
          <h2 id="onboarding-title"></h2>
          <p id="onboarding-copy"></p>
          <div class="onboarding-actions">
            <button type="button" id="onboarding-previous">السابق</button>
            <button type="button" id="onboarding-next">التالي</button>
          </div>
        </div>
      </dialog>
    </div>`;

  let accessUnlocked = false;
  try {
    accessUnlocked = accessManager.isUnlocked();
  } catch (error) {
    console.error('تعذر استعادة فتح المشاهد من التخزين المحلي.', error);
  }
  let pendingPaidMode = null;
  const accessDialog = app.querySelector('#access-code-dialog');
  const accessForm = app.querySelector('#access-code-form');
  const accessInput = app.querySelector('#access-code-input');
  const accessStatus = app.querySelector('#access-code-status');
  const accessSubmit = app.querySelector('#access-code-submit');
  const accessEntry = app.querySelector('#access-code-entry');
  const usageDetails = app.querySelector('#access-usage-details');
  const usageReport = app.querySelector('#access-usage-report');
  const onboardingDialog = app.querySelector('#onboarding-dialog');
  const onboardingSteps = [
    {
      title: 'اختر النواس الذي تريد استكشافه',
      copy: 'استخدم قائمة المشاهد لاختيار نواس واحد، أو اعرض النواسات المتاحة معًا للمقارنة.',
    },
    {
      title: 'حرّك المشهد وقرّبه',
      copy: 'اسحب لتدوير الكاميرا، واستخدم عجلة الفأرة أو إيماءة القرص للتكبير والتصغير.',
    },
    {
      title: 'تحكّم بالحركة وغيّر المعاملات',
      copy: 'أوقف الحركة أو أعدها، اختر سرعة مناسبة، ثم عدّل المعاملات لملاحظة أثرها في القياسات.',
    },
  ];
  let onboardingIndex = 0;
  const renderOnboardingStep = () => {
    const step = onboardingSteps[onboardingIndex];
    onboardingDialog.querySelector('#onboarding-step-count').textContent = String(onboardingIndex + 1);
    onboardingDialog.querySelector('#onboarding-title').textContent = step.title;
    onboardingDialog.querySelector('#onboarding-copy').textContent = step.copy;
    onboardingDialog.querySelector('#onboarding-previous').disabled = onboardingIndex === 0;
    onboardingDialog.querySelector('#onboarding-next').textContent = onboardingIndex === onboardingSteps.length - 1
      ? 'ابدأ التجربة'
      : 'التالي';
  };
  const finishOnboarding = () => {
    if (onboardingDialog.open) onboardingDialog.close();
    try {
      window.localStorage.setItem('pendulum-onboarding-v1', 'complete');
    } catch (error) {
      console.error('تعذر حفظ حالة دليل البداية.', error);
    }
  };
  const openOnboarding = () => {
    onboardingIndex = 0;
    renderOnboardingStep();
    if (!onboardingDialog.open) onboardingDialog.showModal();
  };
  onboardingDialog.querySelector('#onboarding-previous').addEventListener('click', () => {
    onboardingIndex = Math.max(0, onboardingIndex - 1);
    renderOnboardingStep();
  });
  onboardingDialog.querySelector('#onboarding-next').addEventListener('click', () => {
    if (onboardingIndex === onboardingSteps.length - 1) {
      finishOnboarding();
      return;
    }
    onboardingIndex += 1;
    renderOnboardingStep();
  });
  onboardingDialog.querySelector('#onboarding-skip').addEventListener('click', finishOnboarding);
  onboardingDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    finishOnboarding();
  });
  renderOnboardingStep();
  let shouldShowOnboarding = true;
  try {
    shouldShowOnboarding = window.localStorage.getItem('pendulum-onboarding-v1') !== 'complete';
  } catch (error) {
    console.error('تعذر قراءة حالة دليل البداية.', error);
  }
  const visibleModesFor = (mode) => {
    if (mode !== 'all') return [mode];
    return Object.keys(pendulums).filter((key) => accessUnlocked || !paidModes.has(key));
  };
  const updatePaidBadges = () => {
    app.querySelectorAll('[data-paid-badge]').forEach((badge) => {
      badge.hidden = accessUnlocked;
    });
    app.querySelectorAll('[data-paid-mode]').forEach((button) => {
      button.setAttribute('aria-label', accessUnlocked
        ? modeTitles[button.dataset.paidMode]
        : `${modeTitles[button.dataset.paidMode]}، يتطلب رمز فتح`);
    });
    let usedCount = 0;
    try {
      usedCount = accessManager.getUsage().filter(({ usageCount }) => usageCount).length;
    } catch (error) {
      console.error('تعذر قراءة إحصاءات الرموز على هذا الجهاز.', error);
    }
    app.querySelector('#access-usage-details summary').textContent =
      `حالة الرموز على هذا الجهاز (${usedCount}/${ACCESS_CODE_COUNT})`;
  };
  const openAccessDialog = (mode) => {
    pendingPaidMode = mode;
    accessStatus.textContent = '';
    accessStatus.dataset.state = '';
    accessInput.value = '';
    accessEntry.hidden = accessUnlocked;
    usageDetails.open = accessUnlocked;
    accessDialog.showModal();
    if (accessUnlocked) renderUsageReport();
    else accessInput.focus();
  };
  const renderUsageReport = () => {
    try {
      const table = document.createElement('table');
      table.innerHTML = '<thead><tr><th>الرمز</th><th>مرات الاستخدام</th><th>الحالة</th><th>وقت الاستخدام على هذا الجهاز</th></tr></thead>';
      const body = document.createElement('tbody');
      accessManager.getUsage().forEach(({ id, usageCount, usedAt }) => {
        const row = document.createElement('tr');
        const idCell = document.createElement('th');
        idCell.scope = 'row';
        idCell.textContent = String(id).padStart(2, '0');
        const countCell = document.createElement('td');
        countCell.textContent = String(usageCount);
        const statusCell = document.createElement('td');
        statusCell.textContent = usageCount ? 'مستخدم' : 'غير مستخدم';
        const dateCell = document.createElement('td');
        dateCell.textContent = usedAt
          ? new Intl.DateTimeFormat('ar', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(usedAt))
          : '—';
        row.append(idCell, countCell, statusCell, dateCell);
        body.append(row);
      });
      table.append(body);
      usageReport.replaceChildren(table);
    } catch (error) {
      console.error('تعذر عرض إحصاءات الرموز على هذا الجهاز.', error);
      usageReport.textContent = 'تعذر قراءة الإحصاءات من التخزين المحلي لهذا المتصفح.';
    }
  };
  app.querySelectorAll('[data-access-close]').forEach((button) => {
    button.addEventListener('click', () => accessDialog.close());
  });
  accessDialog.addEventListener('click', (event) => {
    if (event.target === accessDialog) accessDialog.close();
  });
  usageDetails.addEventListener('toggle', () => {
    if (usageDetails.open) renderUsageReport();
  });
  app.querySelectorAll('[data-open-access]').forEach((button) => {
    button.addEventListener('click', () => openAccessDialog('simple'));
  });
  app.querySelector('#access-status-open').addEventListener('click', () => openAccessDialog(null));
  accessForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (accessSubmit.disabled) return;
    accessSubmit.disabled = true;
    accessStatus.textContent = 'جارٍ التحقق من الرمز...';
    accessStatus.dataset.state = 'pending';
    try {
      const result = await accessManager.redeem(accessInput.value);
      if (result.status === 'unlocked' || result.status === 'already-unlocked') {
        accessUnlocked = true;
        updatePaidBadges();
        if (pendingPaidMode) {
          accessDialog.close();
          setMode(pendingPaidMode);
        } else {
          accessStatus.textContent = 'تم فتح المشهدين على هذا الجهاز.';
          accessStatus.dataset.state = 'success';
          accessEntry.hidden = true;
          usageDetails.open = true;
          renderUsageReport();
        }
        return;
      }
      accessStatus.textContent = result.status === 'already-used'
        ? 'استُخدم هذا الرمز سابقًا على هذا الجهاز.'
        : 'الرمز غير صحيح أو غير موجود ضمن الرموز المولّدة.';
      accessStatus.dataset.state = 'error';
    } catch (error) {
      console.error('تعذر التحقق من رمز فتح المشاهد.', error);
      accessStatus.textContent = error.message || 'تعذر التحقق من الرمز.';
      accessStatus.dataset.state = 'error';
    } finally {
      accessSubmit.disabled = false;
      if (usageDetails.open) renderUsageReport();
      updatePaidBadges();
    }
  });
  updatePaidBadges();

  const einsteinVisual = app.querySelector('.einstein-visual');
  let einsteinIsVisible = false;
  const updateEinsteinAnimation = () => {
    einsteinVisual.classList.toggle('is-animation-visible', einsteinIsVisible && !document.hidden);
  };
  if (typeof IntersectionObserver === 'undefined') {
    einsteinIsVisible = true;
  } else {
    const einsteinObserver = new IntersectionObserver(([entry]) => {
      einsteinIsVisible = entry.isIntersecting;
      updateEinsteinAnimation();
    });
    einsteinObserver.observe(einsteinVisual);
  }
  document.addEventListener('visibilitychange', updateEinsteinAnimation);
  updateEinsteinAnimation();

  const infoBox = app.querySelector('#info-box');
  const sceneSymbolList = app.querySelector('#scene-symbol-list');
  const spring = pendulums.spring;
  const springQaTheoryPanel = app.querySelector('#spring-qa-theory-panel');
  const springQaProblemsPanel = app.querySelector('#spring-qa-problems-panel');
  const springQaMultipleChoicePanel = app.querySelector('#spring-qa-multiple-choice-panel');
  const springQaTheorySections = app.querySelector('#spring-qa-theory-sections');
  const springQaProblemsSections = app.querySelector('#spring-qa-problems-sections');
  const springQaMultipleChoiceSections = app.querySelector('#spring-qa-multiple-choice-sections');
  const torsionQaTheoryPanel = app.querySelector('#torsion-qa-theory-panel');
  const torsionQaTheorySections = app.querySelector('#torsion-qa-theory-sections');
  const torsionQaProblemsPanel = app.querySelector('#torsion-qa-problems-panel');
  const torsionQaProblemsSections = app.querySelector('#torsion-qa-problems-sections');
  const torsionQaMultipleChoicePanel = app.querySelector('#torsion-qa-multiple-choice-panel');
  const torsionQaMultipleChoiceSections = app.querySelector('#torsion-qa-multiple-choice-sections');
  const simpleQaTheoryPanel = app.querySelector('#simple-qa-theory-panel');
  const simpleQaProblemsPanel = app.querySelector('#simple-qa-problems-panel');
  const simpleQaTheorySections = app.querySelector('#simple-qa-theory-sections');
  const simpleQaProblemsSections = app.querySelector('#simple-qa-problems-sections');
  const compoundQaTheoryPanel = app.querySelector('#compound-qa-theory-panel');
  const compoundQaProblemsPanel = app.querySelector('#compound-qa-problems-panel');
  const compoundQaMultipleChoicePanel = app.querySelector('#compound-qa-multiple-choice-panel');
  const compoundQaTheorySections = app.querySelector('#compound-qa-theory-sections');
  const compoundQaProblemsSections = app.querySelector('#compound-qa-problems-sections');
  const compoundQaMultipleChoiceSections = app.querySelector('#compound-qa-multiple-choice-sections');
  const sceneKey = app.querySelector('#scene-key');
  sceneKey.addEventListener('toggle', () => {
    const expanded = sceneKey.open;
    sceneKey.setAttribute('aria-expanded', String(expanded));
    sceneKey.querySelector('.scene-key-icon').innerHTML = iconSvg(expanded ? 'chevronUp' : 'chevronDown');
  });
  sceneKey.setAttribute('aria-expanded', String(sceneKey.open));
  let questionDisclosureId = 0;
  [
    { title: 'الأسئلة النظرية', sections: springTheorySections, target: springQaTheorySections, orderId: 'qa-theory', hideSources: true },
    {
      title: 'المسائل',
      sections: [{
        title: 'المسائل',
        questions: [
          ...springProblemSections.flatMap(({ questions }) => questions),
          ...springNotebookProblemSections.flatMap(({ questions }) => questions.map((question) => ({
            ...question,
            sourceTitle: question.sourceTitle === 'نوطة البيان' ? undefined : question.sourceTitle,
          }))),
        ],
      }],
      target: springQaProblemsSections,
      orderId: 'qa-problems',
      hideSources: true,
    },
    { title: 'الأسئلة النظرية', sections: simpleTheorySections, target: simpleQaTheorySections, orderId: 'simple-qa-theory', hideSources: true },
    { title: 'المسائل', sections: simpleProblemSections, target: simpleQaProblemsSections, orderId: 'simple-qa-problems' },
    { title: 'الأسئلة النظرية', sections: torsionTheorySections, target: torsionQaTheorySections, orderId: 'torsion-qa-theory', hideSources: true },
    { title: 'المسائل', sections: torsionProblemSections, target: torsionQaProblemsSections, orderId: 'torsion-qa-problems' },
    { title: 'الأسئلة النظرية', sections: compoundTheorySections, target: compoundQaTheorySections, orderId: 'compound-qa-theory', hideSources: true },
    { title: 'المسائل', sections: compoundProblemSections, target: compoundQaProblemsSections, orderId: 'compound-qa-problems' },
  ].forEach(({ title, sections, target, orderId, hideSources = false }) => {
    const group = document.createElement('section');
    group.className = 'spring-qa-group';
    group.dataset.orderId = orderId;
    const groupRow = document.createElement('div');
    groupRow.className = 'spring-qa-group-row';
    const groupDragHandle = document.createElement('button');
    groupDragHandle.className = 'drag-handle group-drag-handle';
    groupDragHandle.type = 'button';
    groupDragHandle.draggable = true;
    groupDragHandle.setAttribute('aria-label', `سحب مجموعة ${title} لإعادة ترتيبها`);
    groupDragHandle.title = 'اسحب لإعادة الترتيب';
    groupDragHandle.innerHTML = iconSvg('drag');
    const groupHeading = document.createElement('button');
    groupHeading.className = 'spring-qa-group-heading';
    groupHeading.type = 'button';
    groupHeading.id = `spring-qa-group-heading-${questionDisclosureId + 1}`;
    const groupTitle = document.createElement('span');
    groupTitle.className = 'spring-qa-group-title';
    groupTitle.textContent = title;
    const groupContent = document.createElement('div');
    groupContent.className = 'spring-qa-group-content';
    groupContent.id = `spring-qa-group-${++questionDisclosureId}`;
    groupContent.hidden = true;

    groupHeading.setAttribute('aria-expanded', 'false');
    groupHeading.setAttribute('aria-controls', groupContent.id);
    groupHeading.setAttribute('aria-label', `إظهار مجموعة ${title}`);
    groupHeading.title = `إظهار مجموعة ${title}`;
    const groupIcon = document.createElement('span');
    groupIcon.className = 'spring-qa-group-icon';
    groupIcon.innerHTML = iconSvg('chevronDown');
    groupHeading.addEventListener('click', () => {
      const expanded = groupHeading.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !expanded;
      groupContent.hidden = !nextExpanded;
      groupHeading.setAttribute('aria-expanded', String(nextExpanded));
      groupHeading.setAttribute('aria-label', `${nextExpanded ? 'طي' : 'إظهار'} مجموعة ${title}`);
      groupHeading.title = `${nextExpanded ? 'طي' : 'إظهار'} مجموعة ${title}`;
      groupIcon.innerHTML = iconSvg(nextExpanded ? 'chevronUp' : 'chevronDown');
    });
    groupHeading.append(groupTitle, groupIcon);
    groupRow.append(groupDragHandle, groupHeading);
    group.append(groupRow, groupContent);

    sections.forEach(({ title: sectionTitle, questions }) => {
      const category = document.createElement('section');
      category.className = 'spring-qa-category';
      const heading = document.createElement('h4');
      heading.textContent = sectionTitle;
      category.append(heading);

      const list = document.createElement('ol');
      list.className = 'spring-qa-list';
      questions.forEach(({ title, sourceTitle, problemDiagram, statement, statementLatex, knownLatex, unknownLatex, methodLatex, requirements, question, questionContinuation, questionDiagram, questionLatex, answer, sources }) => {
        const item = document.createElement('li');
        if (title) item.classList.add('spring-qa-problem-item');
        const questionHeader = document.createElement('div');
        questionHeader.className = 'spring-qa-question-header';
        let questionHeading;
        if (title) {
          questionHeading = document.createElement('h5');
          questionHeading.className = 'spring-qa-problem-title';
          questionHeading.textContent = title;
          questionHeader.append(questionHeading);
        } else {
          questionHeading = document.createElement('h5');
          questionHeading.className = 'spring-qa-question';
          appendMathText(questionHeading, question);
          questionHeader.append(questionHeading);
        }
        item.append(questionHeader);

        if (sourceTitle) {
          const sourceHeading = document.createElement('p');
          sourceHeading.className = 'spring-qa-problem-source-title';
          sourceHeading.textContent = sourceTitle;
          item.append(sourceHeading);
        }

        if (title) {
          const statementBlock = document.createElement('section');
          statementBlock.className = 'spring-qa-problem-statement';
          const statementLabel = document.createElement('strong');
          statementLabel.textContent = 'نص المسألة';
          statementBlock.append(statementLabel);
          const statementContent = document.createElement('div');
          statementContent.className = 'spring-qa-problem-statement-content';
          const statementText = document.createElement('p');
          appendMathText(statementText, statement);
          statementContent.append(statementText);
          if (statementLatex) appendMath(statementContent, statementLatex, 'spring-qa-problem-statement-math');
          if (problemDiagram) {
            const statementLayout = document.createElement('div');
            statementLayout.className = 'spring-qa-problem-statement-layout';
            statementLayout.append(statementContent, createCompoundProblemIllustration(problemDiagram));
            statementBlock.append(statementLayout);
          } else {
            statementBlock.append(statementContent);
          }
          item.append(statementBlock);

          if (knownLatex || unknownLatex || methodLatex) {
            const dataPlan = document.createElement('section');
            dataPlan.className = 'spring-qa-problem-plan';

            if (knownLatex) {
              const known = document.createElement('div');
              known.className = 'spring-qa-problem-plan-row';
              const knownLabel = document.createElement('strong');
              knownLabel.textContent = 'المعلوم';
              known.append(knownLabel);
              appendMath(known, knownLatex, 'spring-qa-problem-plan-math');
              dataPlan.append(known);
            }
            if (unknownLatex) {
              const unknown = document.createElement('div');
              unknown.className = 'spring-qa-problem-plan-row';
              const unknownLabel = document.createElement('strong');
              unknownLabel.textContent = 'المجهول';
              unknown.append(unknownLabel);
              appendMath(unknown, unknownLatex, 'spring-qa-problem-plan-math');
              dataPlan.append(unknown);
            }
            if (methodLatex) {
              const method = document.createElement('div');
              method.className = 'spring-qa-problem-plan-row';
              const methodLabel = document.createElement('strong');
              methodLabel.textContent = 'تسلسل الحل';
              method.append(methodLabel);
              appendMath(method, methodLatex, 'spring-qa-problem-plan-math');
              dataPlan.append(method);
            }
            item.append(dataPlan);
          }

          if (requirements?.length) {
            const requirementsBlock = document.createElement('section');
            requirementsBlock.className = 'spring-qa-problem-requirements';
            const requirementsLabel = document.createElement('strong');
            requirementsLabel.textContent = 'المطلوب';
            requirementsBlock.append(requirementsLabel);
            const requirementsList = document.createElement('ol');
            requirements.forEach((requirement) => {
              const requirementItem = document.createElement('li');
              appendMathText(requirementItem, requirement);
              requirementsList.append(requirementItem);
            });
            requirementsBlock.append(requirementsList);
            item.append(requirementsBlock);
          }
        }

        if (questionDiagram === 'spring-theory-8') {
          const figure = document.createElement('figure');
          figure.className = 'spring-qa-question-figure';
          const image = document.createElement('img');
          image.src = springTheory8Diagram;
          image.alt = 'رسم النواس المرن الأفقي: نابض مثبت إلى جدار وجسم على سطح أملس، مع موضعي المطال ومركز الاهتزاز.';
          image.width = 644;
          image.height = 371;
          image.loading = 'lazy';
          image.decoding = 'async';
          const caption = document.createElement('figcaption');
          caption.textContent = 'الشكل المرافق للسؤال النظري -8';
          figure.append(image, caption);
          item.append(figure);
        } else if (questionDiagram === 'spring-theory-9') {
          const figure = document.createElement('figure');
          figure.className = 'spring-qa-question-figure';
          const image = document.createElement('img');
          image.src = springTheory9Diagram;
          image.alt = 'مخطط عمودي لحالتي انفصال الجسم عن النابض: عند مركز الاهتزاز تكون سرعته نحو الأعلى، وعند المطال الأعظمي الموجب تكون سرعته صفراً.';
          image.width = 720;
          image.height = 360;
          image.loading = 'lazy';
          image.decoding = 'async';
          const caption = document.createElement('figcaption');
          caption.textContent = 'الشكل المرافق للسؤال النظري -9 (المحور الموجب نحو الأسفل)';
          figure.append(image, caption);
          item.append(figure);
        } else if (questionDiagram === 'simple-pendulum-theory-3') {
          const figure = document.createElement('figure');
          figure.className = 'spring-qa-question-figure';
          const image = document.createElement('img');
          image.src = simplePendulumTheory3Diagram;
          image.alt = 'مخطط أصلي للنواس البسيط يوضح موضع التحرير عند θmax والموضع عند θ والموضع الشاقولي، مع فرق الارتفاع h وقوتي الثقل والشد.';
          image.width = 520;
          image.height = 390;
          image.loading = 'lazy';
          image.decoding = 'async';
          const caption = document.createElement('figcaption');
          caption.textContent = 'مخطط توضيحي لحالات النواس وفرق الارتفاع المستخدم في الحل';
          figure.append(image, caption);
          item.append(figure);
        } else if (questionDiagram === 'compound-simple-pendulum-q15') {
          const figure = document.createElement('figure');
          figure.className = 'spring-qa-question-figure';
          const image = document.createElement('img');
          image.src = compoundSimplePendulumQ15Diagram;
          image.alt = 'رسم للنواس الثقلي البسيط يوضح طول الخيط L، وزاوية الانحراف θ عن الشاقول، وكتلة الكرة m، وقوتي الشد T والثقل mg.';
          image.width = 480;
          image.height = 350;
          image.loading = 'lazy';
          image.decoding = 'async';
          const caption = document.createElement('figcaption');
          caption.textContent = 'مخطط توضيحي للنواس الثقلي البسيط والقوى المؤثرة في كرته';
          figure.append(image, caption);
          item.append(figure);
        }

        if (questionContinuation) {
          const continuation = document.createElement('p');
          continuation.className = 'spring-qa-question-continuation';
          appendMathText(continuation, questionContinuation);
          item.append(continuation);
        }

        if (questionLatex) {
          appendMath(item, questionLatex, 'spring-qa-question-math');
        }
        if (sources && !hideSources) {
          const source = document.createElement('small');
          source.className = 'spring-qa-source';
          source.textContent = `المصدر: ${sources}`;
          item.append(source);
        }
        const disclosure = document.createElement('div');
        disclosure.className = 'spring-qa-disclosure';
        disclosure.id = `spring-qa-answer-${++questionDisclosureId}`;
        disclosure.hidden = true;

        const disclosureToggle = document.createElement('button');
        disclosureToggle.className = 'spring-qa-trigger';
        disclosureToggle.type = 'button';
        disclosureToggle.setAttribute('aria-expanded', 'false');
        disclosureToggle.setAttribute('aria-controls', disclosure.id);
        const headingText = question ?? questionHeading.textContent;
        const accessibleHeadingText = headingText.replace(/\$([^$]+)\$/g, '$1');
        disclosureToggle.setAttribute('aria-label', `إظهار إجابة السؤال: ${accessibleHeadingText}`);
        disclosureToggle.title = 'إظهار الإجابة أو طيها';
        const triggerLabel = document.createElement('span');
        triggerLabel.className = 'spring-qa-trigger-label';
        appendMathText(triggerLabel, headingText);
        const triggerIcon = document.createElement('span');
        triggerIcon.className = 'spring-qa-trigger-icon';
        triggerIcon.innerHTML = iconSvg('chevronDown');
        disclosureToggle.append(triggerLabel, triggerIcon);
        disclosureToggle.addEventListener('click', () => {
          const expanded = disclosureToggle.getAttribute('aria-expanded') === 'true';
          const nextExpanded = !expanded;
          disclosure.hidden = !nextExpanded;
          disclosureToggle.setAttribute('aria-expanded', String(nextExpanded));
          disclosureToggle.setAttribute('aria-label', `${nextExpanded ? 'طي' : 'إظهار'} إجابة السؤال: ${accessibleHeadingText}`);
          disclosureToggle.querySelector('.spring-qa-trigger-icon').innerHTML = iconSvg(nextExpanded ? 'chevronUp' : 'chevronDown');
        });
        questionHeading.replaceChildren(disclosureToggle);

        const answerPanel = document.createElement('div');
        answerPanel.className = 'spring-qa-answer';
        const answerLabel = document.createElement('strong');
        answerLabel.className = 'spring-qa-answer-label';
        answerLabel.textContent = 'الإجابة';
        answerPanel.append(answerLabel);

        answer.forEach((block) => {
        if (block.type === 'data') {
          const data = document.createElement('div');
          data.className = 'spring-qa-data';
          const label = document.createElement('strong');
          label.className = 'spring-qa-data-label';
          label.textContent = 'المعطيات';
          data.append(label);
          appendMath(data, block.latex, 'spring-qa-data-math');
          answerPanel.append(data);
          return;
        }

        if (block.type === 'steps') {
          answerPanel.append(createStepsPanel(block.steps));
          return;
        }

        if (block.type === 'tree') {
          const tree = document.createElement('div');
          tree.className = 'spring-qa-tree';
          const root = document.createElement('div');
          root.className = 'spring-qa-tree-root';
          appendMathText(root, block.root);
          if (block.rootLatex) appendMath(root, block.rootLatex, 'spring-qa-tree-root-math');
          tree.append(root);

          const branches = document.createElement('div');
          branches.className = 'spring-qa-tree-branches';
          block.branches.forEach(({ title: branchTitle, steps }) => {
            const branch = document.createElement('section');
            branch.className = 'spring-qa-tree-branch';
            const heading = document.createElement('h6');
            heading.textContent = branchTitle;
            branch.append(heading);

            const list = document.createElement('ol');
            steps.forEach(({ text, latex }) => {
              const item = document.createElement('li');
              appendMathText(item, text);
              if (latex) appendMath(item, latex, 'spring-qa-tree-step-math');
              list.append(item);
            });
            branch.append(list);
            branches.append(branch);
          });
          tree.append(branches);
          answerPanel.append(tree);
          return;
        }

        if (block.type === 'workedCase') {
          const workedCase = document.createElement('section');
          workedCase.className = 'spring-qa-worked-case';
          const title = document.createElement('h6');
          title.className = 'spring-qa-worked-case-title';
          title.textContent = block.title;
          if (block.titleLatex) appendInlineMath(title, block.titleLatex, 'spring-qa-worked-case-math');
          workedCase.append(title, createStepsPanel(block.steps));
          answerPanel.append(workedCase);
          return;
        }

        if (block.type === 'summary') {
          const summary = document.createElement('div');
          summary.className = 'spring-qa-summary';
          const label = document.createElement('strong');
          label.className = 'spring-qa-summary-label';
          label.textContent = 'ملخص خطوات البرهان';
          summary.append(label);
          const flow = document.createElement('div');
          flow.className = 'spring-qa-summary-flow';
          block.boxes.forEach(({ title, text, latex }, index) => {
            const box = document.createElement('div');
            box.className = 'spring-qa-summary-box';
            const boxTitle = document.createElement('strong');
            boxTitle.textContent = title;
            box.append(boxTitle);
            if (text) {
              const expression = document.createElement('span');
              appendMathText(expression, text);
              box.append(expression);
            }
            if (latex) appendMath(box, latex, 'spring-qa-summary-math');
            flow.append(box);
            if (index < block.boxes.length - 1) {
              const arrow = document.createElement('span');
              arrow.className = 'spring-qa-summary-arrow';
              arrow.setAttribute('aria-hidden', 'true');
              arrow.textContent = '←';
              flow.append(arrow);
            }
          });
          summary.append(flow);
          answerPanel.append(summary);
          return;
        }

        if (block.type === 'notes') {
          const notes = document.createElement('aside');
          notes.className = 'spring-qa-notes';
          const label = document.createElement('strong');
          label.className = 'spring-qa-notes-label';
          label.textContent = 'ملاحظات';
          const content = document.createElement('p');
          appendMathText(content, block.text?.trim() || '--');
          notes.append(label, content);
          answerPanel.append(notes);
          return;
        }

        if (block.type === 'plot') {
          const figure = document.createElement('figure');
          figure.className = 'spring-qa-plot';
          const caption = document.createElement('figcaption');
          caption.textContent = block.title;
          figure.append(caption, createDisplacementPlot(block.points, block.options));
          answerPanel.append(figure);
          return;
        }

        if (block.type === 'state') {
          const statePanel = document.createElement('section');
          statePanel.className = 'spring-qa-state';
          const stateTitle = document.createElement('h6');
          stateTitle.className = 'spring-qa-state-title';
          if (block.tone) stateTitle.classList.add(`spring-qa-state-title--${block.tone}`);
          stateTitle.textContent = block.title;
          statePanel.append(stateTitle);
          block.content.forEach((stateBlock) => {
            if (stateBlock.type === 'text') {
              const paragraph = document.createElement('p');
              paragraph.className = 'spring-qa-answer-text';
              appendMathText(paragraph, stateBlock.text);
              statePanel.append(paragraph);
              return;
            }
            if (stateBlock.type === 'law') {
              const law = document.createElement('div');
              law.className = 'spring-qa-law';
              const expression = document.createElement('code');
              expression.dir = 'ltr';
              appendMathText(expression, stateBlock.text);
              law.append(expression);
              statePanel.append(law);
              return;
            }
            if (stateBlock.type === 'equation') {
              const formula = document.createElement('div');
              formula.className = 'spring-qa-equation';
              if (stateBlock.latex) appendMath(formula, stateBlock.latex);
              else appendMathText(formula, stateBlock.text);
              statePanel.append(formula);
              return;
            }
            if (stateBlock.type === 'steps') {
              const stepsPanel = document.createElement('div');
              stepsPanel.className = 'spring-qa-steps';
              stateBlock.steps.forEach(({ step, text, latex }) => {
                const row = document.createElement('div');
                row.className = 'spring-qa-step';
                const number = document.createElement('span');
                number.className = 'spring-qa-step-number';
                number.textContent = step;
                const stepContent = document.createElement('div');
                stepContent.className = 'spring-qa-step-content';
                row.append(number);
                if (text) {
                  const explanation = document.createElement('span');
                  explanation.className = 'spring-qa-step-description';
                  appendMathText(explanation, text);
                  stepContent.append(explanation);
                }
                if (latex) appendMath(stepContent, latex, 'spring-qa-step-math');
                row.append(stepContent);
                stepsPanel.append(row);
              });
              statePanel.append(stepsPanel);
              return;
            }
            throw new Error(`Unknown spring state block type: ${stateBlock.type}`);
          });
          answerPanel.append(statePanel);
          return;
        }

        if (block.type === 'text') {
          const paragraph = document.createElement('p');
          paragraph.className = 'spring-qa-answer-text';
          appendMathText(paragraph, block.text);
          answerPanel.append(paragraph);
          return;
        }

        if (block.type === 'equation' || block.type === 'law') {
          const formula = document.createElement('div');
          formula.className = block.type === 'law' ? 'spring-qa-law' : 'spring-qa-equation';
          if (block.type === 'law') {
            const label = document.createElement('strong');
            label.textContent = 'القانون المستخدم';
            formula.append(label);
          }
          if (block.latex) appendMath(formula, block.latex);
          else {
            const expression = document.createElement('code');
            expression.dir = 'ltr';
            appendMathText(expression, block.text);
            formula.append(expression);
          }
          answerPanel.append(formula);
          return;
        }

        throw new Error(`Unknown spring Q&A block type: ${block.type}`);
        });

        disclosure.append(answerPanel);
        item.append(disclosure);
        list.append(item);
      });
      category.append(list);
      groupContent.append(category);
    });
    target.append(group);
  });

  let multipleChoiceDisclosureId = 0;
  function renderQuizGroup({ title, questions }, target, introText, conceptCards = []) {
    const group = document.createElement('section');
    group.className = 'spring-qa-group spring-mcq-group';
    group.dataset.orderId = target.id;
    const groupRow = document.createElement('div');
    groupRow.className = 'spring-qa-group-row';
    const groupDragHandle = document.createElement('button');
    groupDragHandle.className = 'drag-handle group-drag-handle';
    groupDragHandle.type = 'button';
    groupDragHandle.draggable = true;
    groupDragHandle.setAttribute('aria-label', `سحب مجموعة ${title} لإعادة ترتيبها`);
    groupDragHandle.title = 'اسحب لإعادة الترتيب';
    groupDragHandle.innerHTML = iconSvg('drag');
    const groupHeading = document.createElement('button');
    groupHeading.className = 'spring-qa-group-heading';
    groupHeading.type = 'button';
    groupHeading.id = `spring-mcq-heading-${++multipleChoiceDisclosureId}`;
    groupHeading.setAttribute('aria-expanded', 'false');
    const groupTitle = document.createElement('span');
    groupTitle.className = 'spring-qa-group-title';
    groupTitle.textContent = title;
    const groupContent = document.createElement('div');
    groupContent.className = 'spring-qa-group-content';
    groupContent.id = `spring-mcq-content-${multipleChoiceDisclosureId}`;
    groupContent.hidden = true;
    groupHeading.setAttribute('aria-controls', groupContent.id);
    groupHeading.setAttribute('aria-label', `إظهار أسئلة ${title}`);
    const groupIcon = document.createElement('span');
    groupIcon.className = 'spring-qa-group-icon';
    groupIcon.innerHTML = iconSvg('chevronDown');
    groupHeading.addEventListener('click', () => {
      const expanded = groupHeading.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !expanded;
      groupContent.hidden = !nextExpanded;
      groupHeading.setAttribute('aria-expanded', String(nextExpanded));
      groupHeading.setAttribute('aria-label', `${nextExpanded ? 'طي' : 'إظهار'} أسئلة ${title}`);
      groupIcon.innerHTML = iconSvg(nextExpanded ? 'chevronUp' : 'chevronDown');
    });
    groupHeading.append(groupTitle, groupIcon);
    groupRow.append(groupDragHandle, groupHeading);

    const intro = document.createElement('p');
    intro.className = 'spring-qa-intro';
    intro.textContent = introText;
    let concepts = null;
    if (conceptCards.length) {
      concepts = document.createElement('div');
      concepts.className = 'spring-mcq-concepts';
      conceptCards.forEach(({ title: cardTitle, latex }) => {
        const card = document.createElement('div');
        card.className = 'spring-mcq-concept';
        const cardHeading = document.createElement('strong');
        cardHeading.textContent = cardTitle;
        card.append(cardHeading);
        appendMath(card, latex, 'spring-mcq-concept-math');
        concepts.append(card);
      });
    }
    const score = document.createElement('div');
    score.className = 'spring-mcq-score';
    score.setAttribute('aria-live', 'polite');
    const scoreText = document.createElement('span');
    scoreText.className = 'spring-mcq-score-text';
    const resetButton = document.createElement('button');
    resetButton.className = 'spring-mcq-reset tool-btn secondary';
    resetButton.type = 'button';
    resetButton.textContent = 'إعادة المحاولة';
    score.append(scoreText, resetButton);

    const list = document.createElement('ol');
    list.className = 'spring-mcq-list';
    const randomizedQuestions = shuffleSpringMultipleChoiceQuestions(questions);
    const answers = randomizedQuestions.map(() => null);
    const updateScore = () => {
      const completed = answers.filter((answer) => answer !== null).length;
      const correct = answers.filter((answer) => answer === true).length;
      scoreText.textContent = `النتيجة: ${correct} من ${questions.length} — أُجيب عن ${completed} من ${questions.length}`;
    };
    const questionElements = randomizedQuestions.map(({ question, options, correctIndex, note }, questionIndex) => {
      const item = document.createElement('li');
      item.className = 'spring-mcq-item';
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'spring-mcq-fieldset';
      const legend = document.createElement('legend');
      legend.className = 'spring-mcq-question';
      appendMathText(legend, question);
      fieldset.append(legend);

      const optionList = document.createElement('div');
      optionList.className = 'spring-mcq-options';
      const optionLabels = options.map((option, optionIndex) => {
        const label = document.createElement('label');
        label.className = 'spring-mcq-option';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `spring-mcq-${multipleChoiceDisclosureId}-${questionIndex}`;
        input.value = String(optionIndex);
        const radioMark = document.createElement('span');
        radioMark.className = 'spring-mcq-radio-mark';
        radioMark.setAttribute('aria-hidden', 'true');
        const optionText = document.createElement('span');
        appendMathText(optionText, option);
        label.append(input, radioMark, optionText);
        optionList.append(label);
        return { label, input, radioMark };
      });
      fieldset.append(optionList);

      const responseStatus = document.createElement('span');
      responseStatus.className = 'spring-mcq-visually-hidden';
      responseStatus.setAttribute('role', 'status');
      responseStatus.setAttribute('aria-live', 'polite');
      const noteLine = document.createElement('p');
      noteLine.className = 'spring-mcq-note';
      noteLine.hidden = true;
      const noteLabel = document.createElement('strong');
      noteLabel.textContent = 'ملاحظة: ';
      noteLine.append(noteLabel);
      appendMathText(noteLine, note);
      optionLabels.forEach(({ input, radioMark }, optionIndex) => {
        input.addEventListener('change', () => {
          if (!input.checked || answers[questionIndex] === true) return;
          const isCorrect = optionIndex === correctIndex;
          noteLine.hidden = false;
          noteLine.classList.toggle('is-correct', isCorrect);
          noteLine.classList.toggle('is-incorrect', !isCorrect);
          radioMark.textContent = isCorrect ? '✓' : '×';
          radioMark.classList.toggle('is-correct', isCorrect);
          radioMark.classList.toggle('is-incorrect', !isCorrect);
          responseStatus.textContent = isCorrect
            ? 'إجابة صحيحة.'
            : 'إجابة غير صحيحة، اختر إجابة أخرى.';
          if (!isCorrect) return;

          answers[questionIndex] = true;
          fieldset.querySelectorAll('input').forEach((radio) => { radio.disabled = true; });
          updateScore();
        });
      });
      item.append(fieldset, responseStatus, noteLine);
      return item;
    });
    list.append(...questionElements);

    resetButton.addEventListener('click', () => {
      answers.fill(null);
      list.querySelectorAll('input').forEach((input) => {
        input.checked = false;
        input.disabled = false;
      });
      list.querySelectorAll('.spring-mcq-radio-mark').forEach((mark) => {
        mark.textContent = '';
        mark.classList.remove('is-correct', 'is-incorrect');
      });
      list.querySelectorAll('.spring-mcq-visually-hidden').forEach((status) => { status.textContent = ''; });
      list.querySelectorAll('.spring-mcq-note').forEach((note) => {
        note.hidden = true;
        note.classList.remove('is-correct', 'is-incorrect');
      });
      updateScore();
    });
    updateScore();
    groupContent.append(intro);
    if (concepts) groupContent.append(concepts);
    groupContent.append(score, list);
    group.append(groupRow, groupContent);
    target.append(group);
  }

  function renderQuizMultipleChoice(target, sections, introText, conceptCards = []) {
    sections.forEach((section) => renderQuizGroup(section, target, introText, conceptCards));
  }

  renderQuizMultipleChoice(
    springQaMultipleChoiceSections,
    springMultipleChoiceSections,
    'اختر إجابة لكل سؤال ثم تحقّق منها. انتبه لعلاقات التناسب والنكشات والملاحظات العلمية أسفل الأسئلة.',
  );
  renderQuizMultipleChoice(
    torsionQaMultipleChoiceSections,
    torsionMultipleChoiceSections,
    'اختر إجابة لكل سؤال ثم تحقّق منها. انتبه لتأثير عزم العطالة وثابت الفتل والسعة في الحركة، وراجع الملاحظة التوضيحية.',
    [
      { title: 'مضاعفة الطول', latex: 'L^{\\prime}=2L\\Rightarrow k^{\\prime}=k/2,\\;T_0^{\\prime}=\\sqrt2T_0' },
      { title: 'تنصيف الطول', latex: 'L^{\\prime}=L/2\\Rightarrow k^{\\prime}=2k,\\;T_0^{\\prime}=T_0/\\sqrt2' },
      { title: 'نصفان بالتوازي', latex: 'k_{\\mathrm{eq}}=2k+2k=4k,\\;T_0^{\\prime}=T_0/2' },
    ],
  );
  renderQuizMultipleChoice(
    compoundQaMultipleChoiceSections,
    compoundMultipleChoiceSections,
    'اختر إجابة لكل سؤال ثم تحقّق منها. انتبه لعلاقة الدور بعزم العطالة وبعد مركز عطالتها، ولتقريب الزاوية الصغيرة.',
    [
      { title: 'الدور الخاص', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}' },
      { title: 'النبض الخاص', latex: '\\omega_0=\\sqrt{\\frac{mgd}{I_\\Delta}}' },
      { title: 'الطول المكافئ', latex: 'L_{eq}=\\frac{I_\\Delta}{md}' },
    ],
  );

  function setupReorderableContainer(container, storageKey) {
    if (!container) return;
    const savedOrder = (() => {
      try {
        const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
        return Array.isArray(value) ? value : [];
      } catch {
        return [];
      }
    })();
    if (savedOrder.length) {
      const currentOrder = [...container.children]
        .map((item) => item.dataset.orderId)
        .filter(Boolean);
      const restoredOrder = savedOrder.filter((id) => currentOrder.includes(id));
      currentOrder.filter((id) => !restoredOrder.includes(id)).forEach((id) => {
        const currentIndex = currentOrder.indexOf(id);
        const precedingId = currentOrder.slice(0, currentIndex).reverse()
          .find((candidate) => restoredOrder.includes(candidate));
        const insertionIndex = precedingId ? restoredOrder.indexOf(precedingId) + 1 : 0;
        restoredOrder.splice(insertionIndex, 0, id);
      });
      restoredOrder.forEach((id) => {
        const block = [...container.children].find((item) => item.dataset.orderId === id);
        if (block) container.append(block);
      });
    }

    let dragged = null;
    container.querySelectorAll('.drag-handle').forEach((handle) => {
      handle.addEventListener('dragstart', (event) => {
        dragged = handle.closest('.reorderable-block[data-order-id]')
          || handle.closest('[data-order-id]');
        if (!dragged) return;
        dragged.classList.add('is-dragging');
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', dragged.dataset.orderId);
      });
      handle.addEventListener('dragend', () => {
        if (dragged) dragged.classList.remove('is-dragging');
        dragged = null;
        container.querySelectorAll('.drag-over').forEach((item) => item.classList.remove('drag-over'));
        saveOrder();
      });
      handle.addEventListener('keydown', (event) => {
        if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        const block = handle.closest('[data-order-id]');
        if (!block) return;
        event.preventDefault();
        const direction = event.key === 'ArrowUp' ? -1 : 1;
        const sibling = direction < 0 ? block.previousElementSibling : block.nextElementSibling;
        if (!sibling) return;
        if (direction < 0) container.insertBefore(block, sibling);
        else container.insertBefore(sibling, block);
        saveOrder();
        handle.focus();
      });
    });

    function saveOrder() {
      const order = [...container.children]
        .filter((item) => item.dataset.orderId)
        .map((item) => item.dataset.orderId);
      localStorage.setItem(storageKey, JSON.stringify(order));
    }

    container.addEventListener('dragover', (event) => {
      if (!dragged) return;
      event.preventDefault();
      const target = event.target.closest('.reorderable-block[data-order-id]')
        || event.target.closest('[data-order-id]');
      if (!target || target === dragged || target.parentElement !== container) return;
      container.querySelectorAll('.drag-over').forEach((item) => item.classList.remove('drag-over'));
      target.classList.add('drag-over');
      const rect = target.getBoundingClientRect();
      const insertAfter = event.clientY > rect.top + rect.height / 2;
      container.insertBefore(dragged, insertAfter ? target.nextElementSibling : target);
    });
    container.addEventListener('drop', (event) => {
      event.preventDefault();
      saveOrder();
    });
  }

  setupReorderableContainer(app.querySelector('#below-stage-blocks'), 'pendulum-below-stage-order');
  renderEquations(springQaTheoryPanel);
  renderEquations(springQaProblemsPanel);
  renderEquations(springQaMultipleChoicePanel);
  renderEquations(torsionQaTheoryPanel);
  renderEquations(torsionQaProblemsPanel);
  renderEquations(torsionQaMultipleChoicePanel);
  renderEquations(simpleQaTheoryPanel);
  renderEquations(simpleQaProblemsPanel);
  renderEquations(compoundQaTheoryPanel);
  renderEquations(compoundQaProblemsPanel);
  renderEquations(compoundQaMultipleChoicePanel);
  Object.entries(controlDefinitions).forEach(([mode, definitions]) => {
    const savedParameters = preferences?.parameters?.[mode];
    if (!savedParameters || !pendulums[mode]) return;
    definitions.forEach(({ key, min, max }) => {
      const savedValue = savedParameters[key];
      if (!Number.isFinite(savedValue)) return;
      const dynamicMax = mode === 'torsion' && key === 'r'
        ? Math.max(min, Math.min(max, pendulums.torsion.params.L / 2))
        : max;
      pendulums[mode].params[key] = Math.min(dynamicMax, Math.max(min, savedValue));
    });
  });
  const savedMode = preferences?.activeMode;
  const initialMode = (savedMode === 'all' || pendulums[savedMode])
    && (!paidModes.has(savedMode) || accessUnlocked)
    ? savedMode
    : 'spring';
  const playbackSpeeds = [0.25, 0.5, 1, 2];
  const state = {
    activeMode: initialMode,
    appearance,
    play: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    playbackSpeed: playbackSpeeds.includes(preferences?.playbackSpeed) ? preferences.playbackSpeed : 1,
    showForces: true,
    showEnergy: true,
    showFresnel: true,
    audioEnabled: false,
    realismEnabled: !window.matchMedia('(pointer: coarse)').matches
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      && !document.documentElement.classList.contains('lite'),
    showLabels: true,
    walkMode: false,
  };
  let preferencesSaveTimeout = 0;
  const savePreferencesNow = () => {
    window.clearTimeout(preferencesSaveTimeout);
    preferencesSaveTimeout = 0;
    const parameters = Object.fromEntries(Object.entries(controlDefinitions).map(([mode, definitions]) => [
      mode,
      Object.fromEntries(definitions.map(({ key }) => [key, pendulums[mode].params[key]])),
    ]));
    saveSessionPreferences({
      activeMode: state.activeMode,
      playbackSpeed: state.playbackSpeed,
      appearance: state.appearance,
      parameters,
    });
  };
  const topbar = app.querySelector('.topbar');
  const mobileTopbarQuery = window.matchMedia('(max-width: 600px)');
  let topbarLastScrollY = window.scrollY;
  let topbarPendingFrame = 0;
  const updateMobileTopbar = () => {
    topbarPendingFrame = 0;
    if (!topbar || !mobileTopbarQuery.matches) {
      topbar?.classList.remove('topbar-hidden');
      return;
    }
    const currentScrollY = Math.max(0, window.scrollY);
    const distance = currentScrollY - topbarLastScrollY;
    if (currentScrollY <= 18 || distance < -6) {
      topbar.classList.remove('topbar-hidden');
    } else if (distance > 8 && currentScrollY > 80) {
      topbar.classList.add('topbar-hidden');
    }
    topbarLastScrollY = currentScrollY;
  };
  const scheduleMobileTopbarUpdate = () => {
    if (topbarPendingFrame) return;
    topbarPendingFrame = window.requestAnimationFrame(updateMobileTopbar);
  };
  window.addEventListener('scroll', scheduleMobileTopbarUpdate, { passive: true });
  mobileTopbarQuery.addEventListener?.('change', scheduleMobileTopbarUpdate);

  const appearancePicker = app.querySelector('#appearance-picker');
  const appearanceButtons = [...appearancePicker.querySelectorAll('[data-appearance]')];
  const syncAppearanceButtons = () => {
    appearanceButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.appearance === state.appearance));
    });
  };
  syncAppearanceButtons();
  appearanceButtons.forEach((button) => {
    button.addEventListener('click', () => {
      state.appearance = applyAppearance(button.dataset.appearance);
      syncAppearanceButtons();
      appearancePicker.open = false;
      savePreferencesNow();
    });
  });
  document.addEventListener('pointerdown', (event) => {
    if (!appearancePicker.contains(event.target)) appearancePicker.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && appearancePicker.open) {
      appearancePicker.open = false;
      appearancePicker.querySelector('summary').focus();
    }
  });
  const schedulePreferencesSave = () => {
    window.clearTimeout(preferencesSaveTimeout);
    preferencesSaveTimeout = window.setTimeout(savePreferencesNow, 180);
  };
  window.addEventListener('pagehide', savePreferencesNow);
  const torsionCasesToggle = app.querySelector('#torsion-cases-toggle');
  const sceneDragHint = app.querySelector('#scene-drag-hint');
  const torsionCasesMenu = app.querySelector('#torsion-cases-menu');
  const torsionCaseStatus = app.querySelector('#torsion-case-status');
  let selectedTorsionCase = null;
  const simpleCasesToggle = app.querySelector('#simple-cases-toggle');
  const simpleCasesMenu = app.querySelector('#simple-cases-menu');
  const simpleCaseStatus = app.querySelector('#simple-case-status');
  let selectedSimpleCase = null;
  simpleCasesMenu._closeOnOutsidePointer = (event) => {
    if (!simpleCasesMenu.contains(event.target) && !simpleCasesToggle.contains(event.target)) {
      setSimpleCasesMenuOpen(false);
    }
  };
  const compoundCasesToggle = app.querySelector('#compound-cases-toggle');
  const compoundCasesMenu = app.querySelector('#compound-cases-menu');
  const compoundCaseStatus = app.querySelector('#compound-case-status');
  let selectedCompoundCase = null;
  const controls = [];
  const lawElements = new Map();
  let theoryDisclosureId = 0;
  const comparisonPanel = document.createElement('div');
  comparisonPanel.className = 'source-laws';
  comparisonPanel.innerHTML = `${comprehensiveComparison}${createDynamicComparison()}`;
  const comparison = comparisonPanel.querySelector('.dynamic-comparison');
  comparison.querySelectorAll('[data-compare-select]').forEach((select) => {
    select.addEventListener('change', () => updateDynamicComparison(comparison));
  });
  comparison.querySelector('[data-compare-action="swap"]').addEventListener('click', () => {
    const [first, second] = comparison.querySelectorAll('[data-compare-select]');
    [first.value, second.value] = [second.value, first.value];
    updateDynamicComparison(comparison);
  });
  comparison.querySelector('[data-compare-action="reset"]').addEventListener('click', () => {
    const [first, second] = comparison.querySelectorAll('[data-compare-select]');
    first.value = 'spring';
    second.value = 'torsion';
    updateDynamicComparison(comparison);
  });
  updateDynamicComparison(comparison);
  setupTheoryDisclosures(comparisonPanel);
  let audioContext;
  let ambientGain;
  let ambientOscillators = [];
  let renderedTheoryKey = '';

  function makeTheorySectionCollapsible(section, heading) {
    const comparisonHeading = heading.closest('.comparison-heading');
    const headingBlock = comparisonHeading?.parentElement === section
      ? comparisonHeading
      : heading;
    const content = document.createElement('div');
    content.className = 'theory-disclosure-content';
    content.id = `theory-disclosure-${++theoryDisclosureId}`;
    content.hidden = true;
    Array.from(section.children)
      .filter((child) => child !== headingBlock)
      .forEach((child) => content.append(child));

    const toggle = document.createElement('button');
    toggle.className = 'theory-disclosure-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', content.id);
    toggle.setAttribute('aria-label', 'إظهار القسم');
    toggle.title = 'إظهار القسم';
    toggle.innerHTML = iconSvg('chevronDown');
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !expanded;
      content.hidden = !nextExpanded;
      toggle.setAttribute('aria-expanded', String(nextExpanded));
      toggle.setAttribute('aria-label', nextExpanded ? 'طي القسم' : 'إظهار القسم');
      toggle.title = nextExpanded ? 'طي القسم' : 'إظهار القسم';
      toggle.innerHTML = iconSvg(nextExpanded ? 'chevronUp' : 'chevronDown');
    });

    heading.classList.add('theory-disclosure-heading');
    heading.append(toggle);
    section.append(content);
  }

  function setupTheoryDisclosures(root) {
    root.querySelectorAll('.source-law-card').forEach((section) => {
      const heading = section.querySelector(':scope > h5, :scope > .comparison-heading h5');
      if (heading) makeTheorySectionCollapsible(section, heading);
    });
    root.querySelectorAll('.theory-group').forEach((section) => {
      const heading = section.querySelector(':scope > h4');
      if (heading) makeTheorySectionCollapsible(section, heading);
    });
  }

  function renderSceneSymbols(mode, visibleModes = mode === 'all' ? Object.keys(symbolGuide) : [mode]) {
    const destroyTool = (property) => {
      sceneSymbolList[property]?.destroy();
      sceneSymbolList[property] = null;
    };
    if (mode === 'spring') {
      destroyTool('_torsionTool');
      if (!sceneSymbolList.querySelector('.displacement-tool')) {
        destroyTool('_displacementTool');
        sceneSymbolList._displacementTool = createDisplacementTool(sceneSymbolList, spring);
      }
      return;
    }
    if (mode === 'torsion') {
      destroyTool('_displacementTool');
      if (!sceneSymbolList.querySelector('.torsion-displacement-tool')) {
        destroyTool('_torsionTool');
        sceneSymbolList._torsionTool = createTorsionDisplacementTool(sceneSymbolList, pendulums.torsion);
      }
      return;
    }
    destroyTool('_displacementTool');
    destroyTool('_torsionTool');
    const modes = mode === 'all' ? visibleModes : [mode];
    sceneSymbolList.innerHTML = modes.map((key) => {
      const editable = editableSymbolKeys[key];
      return `
        <section class="scene-symbol-group" data-symbol-mode="${key}">
          <h5>${modeTitles[key]}</h5>
          ${symbolGuide[key].map(([symbol, meaning, unit, law], index) => {
            const parameterKey = Object.keys(editable).find((candidate) => editable[candidate] === symbol);
            const definition = parameterKey
              ? controlDefinitions[key].find((item) => item.key === parameterKey)
              : null;
            const editor = definition
              ? `<div class="scene-symbol-control" data-symbol-control="${parameterKey}"></div>`
              : `<output class="scene-symbol-value" data-symbol-value="${index}"></output>`;
            return `
              <div class="scene-symbol-row" data-symbol-index="${index}">
                <div class="scene-symbol-name"><b dir="ltr">${symbol}</b><span>${meaning}</span></div>
                <div class="scene-symbol-reading${definition ? ' scene-symbol-reading-editable' : ''}">
                  ${editor}${definition ? '' : `<small dir="ltr">${unit}</small>`}
                </div>
                <div class="scene-symbol-law" dir="ltr">${law}</div>
              </div>`;
          }).join('')}
        </section>`;
    }).join('');
    controls.filter(({ mode: controlMode }) => modes.includes(controlMode)).forEach(({ mode: controlMode, key, wrapper }) => {
      const target = sceneSymbolList.querySelector(
        `[data-symbol-mode="${controlMode}"] [data-symbol-control="${key}"]`,
      );
      target?.append(wrapper);
    });
    renderEquations(sceneSymbolList);
    refreshSceneSymbols(modes);
    refreshSpringInitial();
  }

  function refreshSceneSymbols(modes = [state.activeMode]) {
    for (const mode of modes) {
      const pendulum = pendulums[mode];
      const values = sceneSymbolValues(mode, pendulum);
      const section = sceneSymbolList.querySelector(`[data-symbol-mode="${mode}"]`);
      if (!section) continue;
      section.querySelectorAll('[data-symbol-value]').forEach((output) => {
        const [value] = values[symbolGuide[mode][Number(output.dataset.symbolValue)][0]] ?? [];
        output.textContent = typeof value === 'number' ? formatNumber(value) : value ?? '—';
      });
    }
  }

  function stopAmbient() {
    ambientOscillators.forEach((oscillator) => {
      try { oscillator.stop(); } catch { /* already stopped */ }
    });
    ambientOscillators = [];
  }

  function startAmbient() {
    if (!audioContext || state.audioEnabled) {
      if (ambientOscillators.length) return;
    }
    ambientGain = audioContext.createGain();
    ambientGain.gain.setValueAtTime(0.012, audioContext.currentTime);
    ambientGain.connect(audioContext.destination);
    [110, 164.81, 220].forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = index === 0 ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      gain.gain.value = index === 0 ? 0.65 : 0.24;
      oscillator.connect(gain);
      gain.connect(ambientGain);
      oscillator.start();
      ambientOscillators.push(oscillator);
    });
  }

  function playCue(kind = 'eq') {
    if (!state.audioEnabled || !audioContext) return;
    const now = audioContext.currentTime;
    const frequencies = kind === 'main'
      ? [220, 277.18, 329.63]
      : kind === 'q'
        ? [246.94, 329.63]
        : kind === 'sub'
          ? [659.25]
          : [196, 246.94];
    frequencies.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = now + index * (kind === 'main' ? 0.085 : 0);
      oscillator.type = kind === 'sub' ? 'sine' : 'triangle';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(kind === 'sub' ? 0.018 : 0.032, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + (kind === 'sub' ? 0.11 : 0.28));
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + (kind === 'sub' ? 0.12 : 0.3));
    });
  }

  function syncFresnelLayout() {
    document.body.classList.toggle(
      'spring-fresnel-mode',
      state.activeMode === 'spring' && state.showFresnel,
    );
  }

  function syncPlaybackButton() {
    const button = app.querySelector('#toggle-play');
    button.innerHTML = iconSvg(state.play ? 'pause' : 'play');
    button.title = state.play ? 'إيقاف مؤقت' : 'تشغيل الحركة';
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', String(state.play));
  }

  function setTorsionCasesMenuOpen(open) {
    torsionCasesMenu.hidden = !open;
    torsionCasesToggle.setAttribute('aria-expanded', String(open));
  }

  function setSimpleCasesMenuOpen(open) {
    simpleCasesMenu.hidden = !open;
    simpleCasesToggle.setAttribute('aria-expanded', String(open));
  }

  function setCompoundCasesMenuOpen(open) {
    compoundCasesMenu.hidden = !open;
    compoundCasesToggle.setAttribute('aria-expanded', String(open));
  }

  function clearSimpleCaseSelection() {
    selectedSimpleCase = null;
    simpleCaseStatus.hidden = true;
    simpleCaseStatus.textContent = '';
    simpleCasesMenu.querySelectorAll('[data-simple-case]').forEach((button) => {
      button.setAttribute('aria-pressed', 'false');
    });
  }

  function clearCompoundCaseSelection() {
    selectedCompoundCase = null;
    compoundCaseStatus.hidden = true;
    compoundCaseStatus.textContent = '';
    compoundCasesMenu.querySelectorAll('[data-compound-case]').forEach((button) => {
      button.setAttribute('aria-pressed', 'false');
    });
  }

  function clearTorsionCaseSelection() {
    selectedTorsionCase = null;
    torsionCaseStatus.hidden = true;
    torsionCaseStatus.textContent = '';
    torsionCasesMenu.querySelectorAll('[data-torsion-case]').forEach((button) => {
      button.setAttribute('aria-pressed', 'false');
    });
  }

  torsionCasesToggle.addEventListener('click', () => {
    setTorsionCasesMenuOpen(torsionCasesMenu.hidden);
  });
  torsionCasesMenu.querySelectorAll('[data-torsion-case]').forEach((button) => {
    button.addEventListener('click', () => {
      const selectedCase = torsionMotionCases.find(({ id }) => id === button.dataset.torsionCase);
      if (!selectedCase) throw new Error(`Unknown torsion motion case: ${button.dataset.torsionCase}`);
      const torsion = pendulums.torsion;
      torsion.params.M = 0.3;
      torsion.params.m = selectedCase.mass;
      torsion.params.r = selectedCase.radius || 0.2;
      torsion.reset();
      state.play = false;
      syncPlaybackButton();
      syncControls();
      selectedTorsionCase = selectedCase.id;
      torsionCasesMenu.querySelectorAll('[data-torsion-case]').forEach((option) => {
        option.setAttribute('aria-pressed', String(option === button));
      });
      torsionCaseStatus.textContent = `${selectedCase.title} — ${selectedCase.phase} — ${selectedCase.state}`;
      torsionCaseStatus.hidden = false;
      setTorsionCasesMenuOpen(false);
      refreshValues();
    });
  });
  app.addEventListener('click', (event) => {
    if (!torsionCasesMenu.contains(event.target) && !torsionCasesToggle.contains(event.target)) {
      setTorsionCasesMenuOpen(false);
    }
  });
  simpleCasesToggle.addEventListener('click', () => {
    const open = simpleCasesMenu.hidden;
    setSimpleCasesMenuOpen(open);
    if (open) document.addEventListener('pointerdown', simpleCasesMenu._closeOnOutsidePointer);
    else document.removeEventListener('pointerdown', simpleCasesMenu._closeOnOutsidePointer);
  });
  simpleCasesMenu.querySelectorAll('[data-simple-case]').forEach((button) => {
    button.addEventListener('click', () => {
      const selectedCase = simpleMotionCases.find(({ id }) => id === button.dataset.simpleCase);
      if (!selectedCase) throw new Error(`Unknown simple pendulum case: ${button.dataset.simpleCase}`);
      const simple = pendulums.simple;
      simple.params.thetaMax = selectedCase.thetaMax;
      simple.reset();
      selectedSimpleCase = selectedCase.id;
      simpleCasesMenu.querySelectorAll('[data-simple-case]').forEach((option) => {
        option.setAttribute('aria-pressed', String(option === button));
      });
      simpleCaseStatus.textContent = `${selectedCase.title} — ${selectedCase.state}`;
      simpleCaseStatus.hidden = false;
      syncControls();
      setSimpleCasesMenuOpen(false);
      document.removeEventListener('pointerdown', simpleCasesMenu._closeOnOutsidePointer);
      refreshValues();
    });
  });
  simpleCasesMenu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setSimpleCasesMenuOpen(false);
      document.removeEventListener('pointerdown', simpleCasesMenu._closeOnOutsidePointer);
      simpleCasesToggle.focus();
    }
  });
  compoundCasesToggle.addEventListener('click', () => {
    setCompoundCasesMenuOpen(compoundCasesMenu.hidden);
  });
  compoundCasesMenu.querySelectorAll('[data-compound-case]').forEach((button) => {
    button.addEventListener('click', () => {
      const selectedCase = compoundMotionCases.find(({ id }) => id === button.dataset.compoundCase);
      if (!selectedCase) throw new Error(`Unknown compound pendulum case: ${button.dataset.compoundCase}`);
      const compound = pendulums.compound;
      if (selectedCase.id === 'bare-rod') {
        compound.params.mp = 0;
        compound.params.r1 = 0;
        compound.params.mp2 = 0;
        compound.params.r2 = 0;
      }
      if (selectedCase.id === 'rod-one-mass') {
        compound.params.mp = 0.2;
        compound.params.r1 = compound.params.l * (1 - compound.params.f);
        compound.params.mp2 = 0;
      }
      if (selectedCase.id === 'rod-two-masses') {
        compound.params.mp = 0.2;
        compound.params.r1 = compound.params.l * (1 - compound.params.f);
        compound.params.mp2 = 0.2;
        compound.params.r2 = compound.params.l * (0.55 - compound.params.f);
      }
      compound.reset();
      syncCompoundMassPositionControls();
      selectedCompoundCase = selectedCase.id;
      compoundCasesMenu.querySelectorAll('[data-compound-case]').forEach((option) => {
        option.setAttribute('aria-pressed', String(option === button));
      });
      compoundCaseStatus.textContent = `${selectedCase.title} — ${selectedCase.phase}: ${selectedCase.state}`;
      compoundCaseStatus.hidden = false;
      setCompoundCasesMenuOpen(false);
      syncControls();
      refreshValues();
    });
  });
  compoundCasesMenu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setCompoundCasesMenuOpen(false);
      compoundCasesToggle.focus();
    }
  });
  app.addEventListener('click', (event) => {
    if (!compoundCasesMenu.contains(event.target) && !compoundCasesToggle.contains(event.target)) {
      setCompoundCasesMenuOpen(false);
    }
  });

  function refreshSpringInitial() {
    const output = sceneSymbolList.querySelector('.phase-initial');
    if (!output) return;
    const { x, v } = springInitial(spring.params);
    const condition = output.dataset.condition ?? 'حسب الطور المختار';
    output.textContent = `شرط البدء: ${condition} · x̄(0) = ${formatNumber(x)} m ، v̄(0) = ${formatNumber(v)} m/s`;
  }

  function syncCompoundMassPositionControls() {
    const { l, f } = pendulums.compound.params;
    const minimum = 0;
    const maxima = {
      r1: l * (1 - f),
      r2: l * (0.55 - f),
    };
    ['r1', 'r2'].forEach((key) => {
      const control = controls.find((item) => item.mode === 'compound' && item.key === key);
      const definition = controlDefinitions.compound.find((item) => item.key === key);
      const maximum = Math.max(minimum, maxima[key]);
      definition.min = minimum;
      definition.max = maximum;
      control.input.min = String(minimum);
      control.input.max = String(maximum);
      pendulums.compound.params[key] = Math.min(maximum, Math.max(minimum, pendulums.compound.params[key]));
      control.input.value = String(pendulums.compound.params[key]);
      control.output.textContent = `${formatNumber(pendulums.compound.params[key])} ${definition.unit}`;
    });
  }

  function makeControl(mode, definition) {
    const pendulum = pendulums[mode];
    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(definition.min);
    input.max = String(definition.max);
    input.step = String(definition.step);
    input.value = String(pendulum.params[definition.key]);
    input.setAttribute('aria-label', `${definition.label} (${definition.unit})`);
    const output = document.createElement('output');
    const formatValue = (value) => definition.key === 'phi'
      ? formatPhase(value)
      : `${formatNumber(value)} ${definition.unit}`;
    output.textContent = formatValue(pendulum.params[definition.key]);
    let initialCondition;
    input.addEventListener('input', () => {
      const value = Number(input.value);
      pendulum.params[definition.key] = definition.key === 'phi'
        ? Math.round(value / (Math.PI / 12)) * (Math.PI / 12)
        : value;
      if (definition.key === 'phi') input.value = String(pendulum.params.phi);
      if (mode === 'torsion' && definition.key === 'L') {
        const radiusControl = controls.find((control) => control.mode === mode && control.key === 'r');
        const radiusDefinition = controlDefinitions.torsion.find((item) => item.key === 'r');
        const maximumRadius = Number((pendulum.params.L / 2).toFixed(2));
        radiusControl.input.max = String(maximumRadius);
        radiusDefinition.max = Math.max(radiusDefinition.min, maximumRadius);
        if (pendulum.params.r > maximumRadius) {
          pendulum.params.r = maximumRadius;
          radiusControl.input.value = String(maximumRadius);
          radiusControl.output.textContent = `${formatNumber(maximumRadius)} ${radiusDefinition.unit}`;
        }
      }
      output.textContent = formatValue(pendulum.params[definition.key]);
      pendulum.reset();
      if (mode === 'compound' && ['l', 'f'].includes(definition.key)) syncCompoundMassPositionControls();
      if (mode === 'torsion') clearTorsionCaseSelection();
      if (mode === 'simple' && definition.key === 'thetaMax') clearSimpleCaseSelection();
      if (mode === 'compound') clearCompoundCaseSelection();
      if (mode === 'spring') {
        const condition = initialCondition?.dataset.condition;
        if (definition.key === 'phi' && condition) delete initialCondition.dataset.condition;
        refreshSpringInitial();
        if (state.activeMode === 'spring' && state.showFresnel) actions.frontView('spring', true);
      }
      actions.refresh();
      schedulePreferencesSave();
    });
    const wrapper = document.createElement('div');
    wrapper.className = 'control scene-symbol-editor';
    wrapper.append(input, output);
    if (mode === 'spring' && definition.key === 'phi') {
      const presetList = [
        { value: 0, label: 'من +X_max', condition: 'x̄ = +X_max ، v̄ = 0' },
        { value: Math.PI, label: 'من −X_max', condition: 'x̄ = −X_max ، v̄ = 0' },
        { value: Math.PI / 2, label: 'من O للأعلى', condition: 'x̄ = 0 ، v̄ < 0' },
        { value: -Math.PI / 2, label: 'من O للأسفل', condition: 'x̄ = 0 ، v̄ > 0' },
        { value: Math.PI / 3, label: 'x̄ = ½ X_max، v̄ < 0', condition: 'x̄ = ½ X_max ، v̄ < 0' },
        { value: -Math.PI / 3, label: 'x̄ = ½ X_max، v̄ > 0', condition: 'x̄ = ½ X_max ، v̄ > 0' },
      ];
      const presets = document.createElement('div');
      presets.className = 'phase-presets';
      presets.setAttribute('aria-label', 'شروط البدء الجاهزة');
      presets.innerHTML = presetList.map(({ value, label }) => (
        `<button type="button" class="phase-preset" data-phase="${value}">${label}</button>`
      )).join('');
      initialCondition = document.createElement('p');
      initialCondition.className = 'phase-initial';
      initialCondition.setAttribute('aria-live', 'polite');
      wrapper.append(presets, initialCondition);
      presets.querySelectorAll('button').forEach((button, index) => {
        button.title = presetList[index].condition;
        button.addEventListener('click', () => {
          pendulum.params.phi = Number(button.dataset.phase);
          initialCondition.dataset.condition = presetList[index].condition;
          input.value = String(pendulum.params.phi);
          output.textContent = formatValue(pendulum.params.phi);
          pendulum.reset();
          refreshSpringInitial();
          actions.refresh();
          schedulePreferencesSave();
        });
      });

      const calculator = document.createElement('details');
      calculator.className = 'phase-calculator';
      calculator.innerHTML = `
        <summary>عيّن φ من شروط البدء</summary>
        <label class="phase-calculator-control">x̄(0) / X_max
          <input id="phase-ratio" type="range" min="-1" max="1" step="0.01" value="0">
          <output>0</output>
        </label>
        <label class="phase-calculator-control">اتجاه السرعة
          <select id="phase-direction" aria-label="اتجاه السرعة الابتدائية">
            <option value="-1">v̄ &lt; 0</option>
            <option value="1">v̄ &gt; 0</option>
            <option value="0">v̄ = 0</option>
          </select>
        </label>
        <p class="phase-calculator-result" role="status"></p>`;
      const ratioInput = calculator.querySelector('input');
      const ratioOutput = calculator.querySelector('output');
      const velocityDirection = calculator.querySelector('select');
      const calculatorResult = calculator.querySelector('.phase-calculator-result');
      const updateCalculator = () => {
        const ratio = Number(ratioInput.value);
        const atExtreme = Math.abs(ratio) === 1;
        velocityDirection.querySelector('option[value="0"]').disabled = !atExtreme;
        velocityDirection.querySelectorAll('option[value="-1"], option[value="1"]')
          .forEach((option) => { option.disabled = atExtreme; });
        if (atExtreme && velocityDirection.value !== '0') velocityDirection.value = '0';
        if (!atExtreme && velocityDirection.value === '0') velocityDirection.value = '-1';
        ratioOutput.value = ratio.toFixed(2);
        try {
          const phi = springPhaseFromInitial({
            x0: ratio * pendulum.params.Xmax,
            v: Number(velocityDirection.value),
            Xmax: pendulum.params.Xmax,
          });
          calculatorResult.textContent = `φ = ${formatPhase(phi)}`;
          calculatorResult.dataset.phase = String(phi);
        } catch (error) {
          calculatorResult.textContent = error.message;
          delete calculatorResult.dataset.phase;
        }
      };
      const applyCalculatedPhase = () => {
        updateCalculator();
        if (calculatorResult.dataset.phase === undefined) return;
        pendulum.params.phi = Number(calculatorResult.dataset.phase);
        input.value = String(pendulum.params.phi);
        output.textContent = formatValue(pendulum.params.phi);
        pendulum.reset();
        delete initialCondition.dataset.condition;
        refreshSpringInitial();
        actions.refresh();
        schedulePreferencesSave();
      };
      ratioInput.addEventListener('input', updateCalculator);
      velocityDirection.addEventListener('change', updateCalculator);
      const applyButton = document.createElement('button');
      applyButton.type = 'button';
      applyButton.className = 'phase-apply';
      applyButton.textContent = 'اعتماد الطور المحسوب';
      applyButton.addEventListener('click', applyCalculatedPhase);
      calculator.append(applyButton);
      wrapper.append(calculator);
      updateCalculator();
      refreshSpringInitial();
    }
    controls.push({ mode, key: definition.key, input, output, wrapper });
    return wrapper;
  }

  Object.entries(controlDefinitions).forEach(([mode, definitions]) => {
    definitions.forEach((definition) => makeControl(mode, definition));
    const laws = document.createElement('div');
    laws.className = 'source-laws';
    laws.innerHTML = sourceLawContent[mode];
    lawElements.set(mode, laws);
    setupTheoryDisclosures(laws);
  });
  syncCompoundMassPositionControls();

  function isEnergyRow(label) {
    return /^(E|Eₖ|Eₚ)$/.test(label);
  }

  function refreshSpringTimeline() {
    const axis = app.querySelector('#spring-time-axis');
    const timeline = app.querySelector('#spring-timeline');
    const timeReadout = app.querySelector('#timeline-time-readout');
    const ratioReadout = app.querySelector('#timeline-ratio-readout');
    if (!axis || !timeline || !timeReadout || !ratioReadout) return;
    axis.hidden = state.activeMode !== 'spring';
    if (state.activeMode !== 'spring') return;
    const values = spring.stats();
    const maxTime = 2 * values.T0;
    if (document.activeElement !== timeline) timeline.max = String(maxTime);
    timeline.value = String(Math.min(spring.time, maxTime));
    timeline.style.setProperty('--timeline-progress', `${Math.min(100, spring.time / maxTime * 100)}%`);
    const ratio = values.T0 > 0 ? spring.time / values.T0 : 0;
    timeReadout.textContent = `t = ${spring.time.toFixed(2)} s`;
    ratioReadout.textContent = `t/T = ${ratio.toFixed(2)}`;
  }

  function refreshValues() {
    refreshSpringInitial();
    refreshSpringTimeline();
    const visibleModes = visibleModesFor(state.activeMode);
    refreshSceneSymbols(visibleModes);
    if (state.activeMode === 'torsion') sceneSymbolList._torsionTool?.refresh();
    app.querySelectorAll('.energy-row').forEach((row) => row.classList.toggle('energy-hidden', !state.showEnergy));

    const theoryKey = visibleModes.map((mode) => `${mode}:${
      ['simple', 'compound'].includes(mode) && pendulums[mode].params.thetaMax > 0.24
    }`).join('|');
    if (theoryKey !== renderedTheoryKey) {
      infoBox.innerHTML = visibleModes.map((mode) => {
        const theoryHTML = mode === 'spring' ? springTheoryHTML : pendulums[mode].theoryHTML;
        if (!theoryHTML) return '';
        return `<section class="theory-group"><h4>${modeTitles[mode]}</h4>${theoryHTML}
          ${['simple', 'compound'].includes(mode) && pendulums[mode].params.thetaMax > 0.24
          ? '<p class="large-angle-badge">سعة كبيرة: الحركة غير جيبية</p>'
          : ''}</section>`;
      }).join('');
      setupTheoryDisclosures(infoBox);
      renderEquations(infoBox);
      renderedTheoryKey = theoryKey;
    }
  }

  function syncControls() {
    controls.forEach(({ mode, key, input, output }) => {
      const definition = controlDefinitions[mode].find((item) => item.key === key);
      const pendulum = pendulums[mode];
      input.value = String(pendulum.params[key]);
      output.textContent = definition.key === 'phi'
        ? formatPhase(pendulum.params[key])
        : `${formatNumber(pendulum.params[key])} ${definition.unit}`;
      if (mode === 'torsion' && key === 'r') {
        definition.max = Math.max(definition.min, Math.min(0.5, pendulum.params.L / 2));
        input.max = String(definition.max);
      }
    });
  }

  function stopWalkMode() {
    if (!state.walkMode) return;
    state.walkMode = false;
    actions.setWalkMode?.(false);
    const walkToggle = app.querySelector('#scene-walk-toggle');
    walkToggle.setAttribute('aria-pressed', 'false');
    walkToggle.querySelector('span').textContent = 'بدء التجوّل';
  }

  function setLabelsVisible(visible) {
    state.showLabels = Boolean(visible);
    actions.setLabelsVisible?.(state.showLabels);
    const labelsToggle = app.querySelector('#scene-labels-toggle');
    labelsToggle.setAttribute('aria-pressed', String(state.showLabels));
    labelsToggle.querySelector('span').textContent = state.showLabels ? 'إخفاء العلامات' : 'إظهار العلامات';
  }

  function setMode(mode) {
    if (mode !== 'all' && !pendulums[mode]) throw new Error(`Unknown pendulum mode: ${mode}`);
    if (paidModes.has(mode) && !accessUnlocked) {
      openAccessDialog(mode);
      return;
    }
    const visibleModes = visibleModesFor(mode);
    stopWalkMode();
    if (mode !== 'torsion') {
      setTorsionCasesMenuOpen(false);
      clearTorsionCaseSelection();
    }
    torsionCasesToggle.hidden = mode !== 'torsion';
    sceneDragHint.hidden = mode === 'all';
    if (mode !== 'simple') {
      setSimpleCasesMenuOpen(false);
      clearSimpleCaseSelection();
    }
    simpleCasesToggle.hidden = mode !== 'simple';
    state.activeMode = mode;
    app.querySelector('.scene-header h3').textContent = mode === 'all'
      ? 'مشهد النواسات الأربعة ثلاثي الأبعاد'
      : `مشهد ${modeTitles[mode]} ثلاثي الأبعاد`;
    app.querySelector('.controls-panel-title').textContent = mode === 'all'
      ? 'معاملات النواسات'
      : `معاملات ${modeTitles[mode]}`;
    const showSpringQuestions = mode === 'spring';
    springQaTheoryPanel.hidden = !showSpringQuestions;
    springQaProblemsPanel.hidden = !showSpringQuestions;
    springQaMultipleChoicePanel.hidden = !showSpringQuestions;
    torsionQaTheoryPanel.hidden = mode !== 'torsion';
    torsionQaProblemsPanel.hidden = mode !== 'torsion';
    torsionQaMultipleChoicePanel.hidden = mode !== 'torsion';
    const showSimpleQuestions = mode === 'simple';
    simpleQaTheoryPanel.hidden = !showSimpleQuestions;
    simpleQaProblemsPanel.hidden = !showSimpleQuestions;
    const showCompoundQuestions = mode === 'compound';
    compoundQaTheoryPanel.hidden = !showCompoundQuestions;
    compoundQaProblemsPanel.hidden = !showCompoundQuestions;
    compoundQaMultipleChoicePanel.hidden = !showCompoundQuestions;
    renderSceneSymbols(mode, visibleModes);
    const symbolGuideRoot = app.querySelector('#symbol-guide-content');
    symbolGuideRoot.innerHTML = renderSymbolGuide(mode, visibleModes);
    renderEquations(symbolGuideRoot);
    scheduleSymbolCarouselSetup(symbolGuideRoot);
    app.querySelector('.scene-key-label').textContent = mode === 'all'
      ? 'دليل رموز النواسات الأربعة: المعاني والوحدات والقوانين'
      : `دليل رموز ${modeTitles[mode]}: المعاني والوحدات والقوانين`;
    app.querySelectorAll('.nav-tab').forEach((button) => {
      const selected = button.dataset.mode === mode;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const lawDock = app.querySelector('#law-dock');
    const visibleLaws = visibleModes
      .map((key) => lawElements.get(key))
      .filter((element) => element?.innerHTML.trim());
    if (mode === 'all' && accessUnlocked) visibleLaws.push(comparisonPanel);
    lawDock.replaceChildren(...visibleLaws);
    gsap.fromTo(lawDock,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
    );
    const fresnelButton = app.querySelector('#toggle-fresnel');
    fresnelButton.hidden = mode !== 'spring';
    fresnelButton.innerHTML = iconSvg('fresnel');
    fresnelButton.title = state.showFresnel ? 'إخفاء تمثيل فرينل' : 'إظهار تمثيل فرينل';
    fresnelButton.setAttribute('aria-pressed', String(state.showFresnel));
    setSimpleCasesMenuOpen(false);
    document.removeEventListener('pointerdown', simpleCasesMenu._closeOnOutsidePointer);
    simpleCaseStatus.hidden = mode !== 'simple' || !selectedSimpleCase;
    if (mode !== 'compound') {
      setCompoundCasesMenuOpen(false);
      clearCompoundCaseSelection();
    }
    compoundCasesToggle.hidden = mode !== 'compound';
    compoundCaseStatus.hidden = mode !== 'compound' || !selectedCompoundCase;
    app.querySelector('#paid-scenes-note').hidden = mode !== 'all' || accessUnlocked;
    const walkToggle = app.querySelector('#scene-walk-toggle');
    walkToggle.disabled = mode === 'all';
    walkToggle.setAttribute('aria-label', mode === 'all'
      ? 'التجوّل متاح عند اختيار نواس واحد'
      : 'بدء أو إيقاف التجوّل داخل الغرفة');
    syncFresnelLayout();
    actions.setMode(mode, { showFresnel: state.showFresnel, visibleModes });
    playCue(mode === 'all' ? 'main' : 'q');
    refreshValues();
    schedulePreferencesSave();
  }

  app.querySelectorAll('.nav-tab').forEach((button) => {
    button.addEventListener('click', () => setMode(button.dataset.mode));
  });
  app.querySelectorAll('[data-scene-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (link.dataset.homeMode) setMode(link.dataset.homeMode);
      app.querySelector('#scene-wrap').scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      });
    });
  });
  const rail = app.querySelector('#pendulum-rail');
  const railBackdrop = app.querySelector('#rail-backdrop');
  const menuToggle = app.querySelector('#menu-toggle');
  rail.inert = true;
  rail.setAttribute('aria-hidden', 'true');
  const sidebarToggle = app.querySelector('#toggle-sidebar');
  const restoreSidebar = app.querySelector('#restore-sidebar');
  const sidebarToggleIcon = sidebarToggle.querySelector('.controls-panel-icon');
  const shell = app.querySelector('.app-shell');
  const scenePanel = app.querySelector('.scene-panel');
  const sceneSidebarToggle = app.querySelector('#scene-sidebar-toggle');
  const sceneFocusToggle = app.querySelector('#scene-focus-toggle');
  const sceneFullscreenToggle = app.querySelector('#scene-fullscreen-toggle');
  const setSidebarExpanded = (nextExpanded) => {
    shell.classList.toggle('sidebar-collapsed', !nextExpanded);
    sidebarToggle.setAttribute('aria-expanded', String(nextExpanded));
    sidebarToggle.setAttribute('aria-label', nextExpanded ? 'إخفاء لوحة التحكم' : 'إظهار لوحة التحكم');
    sidebarToggle.title = nextExpanded ? 'إخفاء لوحة التحكم' : 'إظهار لوحة التحكم';
    sidebarToggleIcon.innerHTML = iconSvg(nextExpanded ? 'chevronUp' : 'chevronDown');
    restoreSidebar.setAttribute('aria-expanded', String(nextExpanded));
    sceneSidebarToggle.setAttribute('aria-expanded', String(nextExpanded));
    sceneSidebarToggle.title = nextExpanded ? 'إخفاء المعاملات' : 'إظهار المعاملات';
    sceneSidebarToggle.setAttribute('aria-label', nextExpanded ? 'إخفاء لوحة المعاملات' : 'إظهار لوحة المعاملات');
    sceneSidebarToggle.innerHTML = `${iconSvg(nextExpanded ? 'panelCollapse' : 'panelExpand')}<span>المعاملات</span>`;
    sceneSidebarToggle.classList.toggle('is-active', nextExpanded);
  };
  const sidebarExpanded = () => !shell.classList.contains('sidebar-collapsed');
  sidebarToggle.addEventListener('click', () => setSidebarExpanded(false));
  restoreSidebar.addEventListener('click', () => setSidebarExpanded(true));
  sceneSidebarToggle.addEventListener('click', () => setSidebarExpanded(!sidebarExpanded()));
  const refreshSceneSize = () => {
    window.requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  };
  const setFocusMode = (on) => {
    shell.classList.toggle('scene-focus', on);
    sceneFocusToggle.setAttribute('aria-pressed', String(on));
    sceneFocusToggle.classList.toggle('is-active', on);
    sceneFocusToggle.title = on ? 'إنهاء وضع التركيز' : 'وضع التركيز';
    sceneFocusToggle.setAttribute('aria-label', on ? 'إنهاء وضع التركيز' : 'تفعيل وضع التركيز');
    refreshSceneSize();
  };
  sceneFocusToggle.addEventListener('click', () => setFocusMode(!shell.classList.contains('scene-focus')));
  const setFullscreenPressed = (on) => {
    sceneFullscreenToggle.setAttribute('aria-pressed', String(on));
    sceneFullscreenToggle.classList.toggle('is-active', on);
    sceneFullscreenToggle.title = on ? 'إنهاء ملء الشاشة' : 'ملء الشاشة';
    sceneFullscreenToggle.setAttribute('aria-label', on ? 'إنهاء ملء الشاشة' : 'ملء الشاشة');
    sceneFullscreenToggle.innerHTML = `${iconSvg(on ? 'collapse' : 'expand')}<span>${on ? 'إنهاء' : 'ملء الشاشة'}</span>`;
    refreshSceneSize();
  };
  sceneFullscreenToggle.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await scenePanel.requestFullscreen?.();
    } catch {
      // The browser may refuse fullscreen (permissions or unsupported API).
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const on = document.fullscreenElement === scenePanel;
    shell.classList.toggle('scene-fullscreen', on);
    setFullscreenPressed(on);
  });
  const sceneRealismToggle = app.querySelector('#scene-realism-toggle');
  const setRealismPressed = (on) => {
    state.realismEnabled = Boolean(on) && !document.documentElement.classList.contains('lite');
    sceneRealismToggle.setAttribute('aria-pressed', String(state.realismEnabled));
    sceneRealismToggle.classList.toggle('is-active', state.realismEnabled);
    sceneRealismToggle.disabled = document.documentElement.classList.contains('lite');
    sceneRealismToggle.title = sceneRealismToggle.disabled
      ? 'أوقف الوضع الواقعي تلقائيا لتخفيف الأداء'
      : state.realismEnabled ? 'إيقاف الوضع الواقعي' : 'تفعيل الوضع الواقعي';
    sceneRealismToggle.setAttribute('aria-label', sceneRealismToggle.title);
  };
  sceneRealismToggle.addEventListener('click', () => setRealismPressed(!state.realismEnabled));
  window.addEventListener('lite-mode', () => setRealismPressed(false));
  setRealismPressed(state.realismEnabled);
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (document.fullscreenElement) return;
    if (state.walkMode) {
      event.preventDefault();
      stopWalkMode();
      walkToggle.focus();
      return;
    }
    if (!shell.classList.contains('scene-focus')) return;
    setFocusMode(false);
    sceneFocusToggle.focus();
  });
  setSidebarExpanded(false);
  const closeMenu = () => {
    rail.classList.remove('open');
    app.querySelector('.app-shell').classList.remove('menu-open');
    rail.inert = true;
    rail.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'فتح قائمة النواسات');
    menuToggle.innerHTML = iconSvg('menu');
  };
  document.addEventListener('pointerdown', (event) => {
    if (!rail.classList.contains('open')
      || rail.contains(event.target)
      || railBackdrop.contains(event.target)
      || menuToggle.contains(event.target)) return;
    closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && rail.classList.contains('open')) {
      closeMenu();
      menuToggle.focus();
    }
  });
  const sceneControlsToggle = app.querySelector('#scene-controls-toggle');
  const sceneControlsPanel = app.querySelector('#scene-controls-panel');
  let sceneIdleTimer = 0;
  let sceneFadeTimeout = 0;
  let timelineWasPlaying = false;
  let draggingTimeline = false;
  const resetSceneIdle = () => {
    window.clearTimeout(sceneFadeTimeout);
    sceneControlsPanel.classList.remove('is-idle');
    sceneFadeTimeout = window.setTimeout(() => {
      if (!sceneControlsPanel.matches(':hover, :focus-within') && !draggingTimeline) {
        sceneControlsPanel.classList.add('is-idle');
      }
    }, 4000);
  };
  const closeSceneControls = () => {
    window.clearTimeout(sceneFadeTimeout);
    sceneControlsPanel.hidden = true;
    sceneControlsPanel.setAttribute('aria-hidden', 'true');
    sceneControlsToggle.hidden = false;
    sceneControlsToggle.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', closeOnOutsidePointer);
  };
  const closeOnOutsidePointer = (event) => {
    if (!sceneControlsPanel.contains(event.target) && !sceneControlsToggle.contains(event.target)) {
      closeSceneControls();
    }
  };
  const closeOpenCaseMenus = () => {
    ['#torsion-cases-toggle', '#simple-cases-toggle', '#compound-cases-toggle'].forEach((selector) => {
      const toggle = app.querySelector(selector);
      if (toggle && toggle.getAttribute('aria-expanded') === 'true') toggle.click();
    });
  };
  const openSceneControls = () => {
    closeSceneHelp();
    closeOpenCaseMenus();
    sceneControlsPanel.hidden = false;
    sceneControlsToggle.hidden = true;
    sceneControlsToggle.setAttribute('aria-expanded', 'true');
    sceneControlsPanel.setAttribute('aria-hidden', 'false');
    resetSceneIdle();
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    app.querySelector('#scene-controls-close').focus();
  };
  sceneControlsToggle.addEventListener('click', openSceneControls);
  app.querySelector('#scene-controls-close').addEventListener('click', () => {
    closeSceneControls();
    sceneControlsToggle.focus();
  });
  sceneControlsPanel.addEventListener('pointermove', resetSceneIdle);
  sceneControlsPanel.addEventListener('pointerdown', resetSceneIdle);
  sceneControlsPanel.addEventListener('focusin', resetSceneIdle);
  sceneControlsPanel.addEventListener('mouseenter', resetSceneIdle);
  sceneControlsPanel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeSceneControls();
      sceneControlsToggle.focus();
    }
  });
  const sceneHelpToggle = app.querySelector('#scene-help-toggle');
  const sceneHelpPanel = app.querySelector('#scene-help-panel');
  app.querySelector('#onboarding-open').addEventListener('click', openOnboarding);
  const closeSceneHelp = () => {
    sceneHelpPanel.hidden = true;
    sceneHelpToggle.setAttribute('aria-expanded', 'false');
  };
  sceneHelpToggle.addEventListener('click', () => {
    const willOpen = sceneHelpPanel.hidden;
    if (willOpen) {
      closeSceneControls();
      closeOpenCaseMenus();
    }
    sceneHelpPanel.hidden = !willOpen;
    sceneHelpToggle.setAttribute('aria-expanded', String(willOpen));
  });
  app.querySelector('#scene-help-close').addEventListener('click', closeSceneHelp);
  ['#torsion-cases-toggle', '#simple-cases-toggle', '#compound-cases-toggle'].forEach((selector) => {
    const toggle = app.querySelector(selector);
    toggle?.addEventListener('click', () => {
      if (toggle.getAttribute('aria-expanded') === 'true') {
        closeSceneHelp();
        closeSceneControls();
      }
    });
  });
  sceneHelpPanel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeSceneHelp();
      sceneHelpToggle.focus();
    }
  });
  window.setTimeout(() => {
    sceneDragHint.hidden = true;
  }, 6000);
  sceneDragHint.addEventListener('click', () => {
    sceneDragHint.hidden = true;
  }, { once: true });

  app.querySelectorAll('[data-camera-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      stopWalkMode();
      actions.setCameraPreset?.(state.activeMode, button.dataset.cameraPreset);
    });
  });
  const walkToggle = app.querySelector('#scene-walk-toggle');
  walkToggle.addEventListener('click', () => {
    state.walkMode = !state.walkMode;
    actions.setWalkMode?.(state.walkMode);
    walkToggle.setAttribute('aria-pressed', String(state.walkMode));
    walkToggle.querySelector('span').textContent = state.walkMode ? 'إيقاف التجوّل' : 'بدء التجوّل';
  });
  const labelsToggle = app.querySelector('#scene-labels-toggle');
  labelsToggle.addEventListener('click', () => {
    setLabelsVisible(!state.showLabels);
  });
  const sceneToolName = app.querySelector('#scene-tool-name');
  const sceneToolCaptions = {
    'zoom-out': 'تصغير',
    'zoom-in': 'تكبير',
    'front-view': 'ملاءمة',
    'toggle-forces': 'القوى',
    'toggle-energy': 'الطاقة',
    'toggle-fresnel': 'فرينل',
    'toggle-audio': 'الصوت',
  };
  app.querySelectorAll('.scene-tools .icon-tool').forEach((button) => {
    const captionKey = Object.keys(sceneToolCaptions).find((key) => button.id === key);
    if (captionKey) {
      const caption = document.createElement('span');
      caption.className = 'scene-tool-caption';
      caption.setAttribute('aria-hidden', 'true');
      caption.textContent = sceneToolCaptions[captionKey];
      button.append(caption);
    }
    const showName = () => {
      if (sceneToolName) sceneToolName.textContent = button.title || button.getAttribute('aria-label') || '';
    };
    button.addEventListener('mouseenter', showName);
    button.addEventListener('focus', showName);
  });
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;
    const target = event.target;
    const editing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;
    if (!editing && event.key.toLowerCase() === 't') {
      event.preventDefault();
      if (sceneControlsPanel.hidden) sceneControlsToggle.click();
      else closeSceneControls();
    }
    if (!editing && event.code === 'Space') {
      event.preventDefault();
      app.querySelector('#toggle-play').click();
    }
  });
  menuToggle.addEventListener('click', () => {
    const open = rail.classList.toggle('open');
    app.querySelector('.app-shell').classList.toggle('menu-open', open);
    rail.inert = !open;
    rail.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'إغلاق قائمة النواسات' : 'فتح قائمة النواسات');
    menuToggle.innerHTML = iconSvg(open ? 'close' : 'menu');
  });
  app.querySelector('#menu-close').addEventListener('click', closeMenu);
  railBackdrop.addEventListener('click', closeMenu);
  app.querySelectorAll('.rail-tab').forEach((button) => {
    button.addEventListener('click', closeMenu);
  });
  app.querySelector('#toggle-audio').addEventListener('click', async (event) => {
    if (!audioContext) {
      audioContext = new AudioContext();
    }
    if (audioContext.state === 'suspended') await audioContext.resume();
    state.audioEnabled = !state.audioEnabled;
    event.currentTarget.setAttribute('aria-pressed', String(state.audioEnabled));
    event.currentTarget.title = state.audioEnabled ? 'إيقاف الصوت الهادئ' : 'تشغيل الصوت الهادئ';
    event.currentTarget.setAttribute('aria-label', state.audioEnabled ? 'إيقاف الصوت الهادئ' : 'تشغيل الصوت الهادئ');
    if (state.audioEnabled) {
      if (!ambientOscillators.length) startAmbient();
      playCue('main');
    } else {
      stopAmbient();
    }
  });
  app.querySelector('#toggle-play').addEventListener('click', (event) => {
    state.play = !state.play;
    if (state.play && state.activeMode === 'torsion') clearTorsionCaseSelection();
    syncPlaybackButton();
  });
  app.querySelector('#reset-motion').addEventListener('click', () => {
    Object.values(pendulums).forEach((pendulum) => pendulum.reset());
    clearTorsionCaseSelection();
    syncControls();
    refreshValues();
  });
  app.querySelector('#step-forward').addEventListener('click', () => {
    state.play = false;
    if (state.activeMode === 'torsion') clearTorsionCaseSelection();
    syncPlaybackButton();
    const pendulum = pendulums[state.activeMode];
    if (pendulum?.setTime) pendulum.setTime(pendulum.time + pendulum.stats().T0 / 100);
    refreshValues();
  });
  app.querySelector('#step-back').addEventListener('click', () => {
    state.play = false;
    if (state.activeMode === 'torsion') clearTorsionCaseSelection();
    syncPlaybackButton();
    const pendulum = pendulums[state.activeMode];
    if (pendulum?.setTime) pendulum.setTime(pendulum.time - pendulum.stats().T0 / 100);
    refreshValues();
  });
  const syncSpeedButtons = () => {
    app.querySelectorAll('[data-speed]').forEach((item) => {
      const active = Number(item.dataset.speed) === state.playbackSpeed;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  };
  app.querySelectorAll('[data-speed]').forEach((button) => {
    button.addEventListener('click', () => {
      state.playbackSpeed = Number(button.dataset.speed);
      syncSpeedButtons();
      schedulePreferencesSave();
    });
  });
  syncSpeedButtons();
  app.querySelector('#spring-timeline').addEventListener('input', (event) => {
    state.play = false;
    syncPlaybackButton();
    if (spring.setTime) spring.setTime(Number(event.target.value));
    refreshValues();
  });
  const timelineInput = app.querySelector('#spring-timeline');
  timelineInput.addEventListener('pointerdown', () => {
    draggingTimeline = true;
    timelineWasPlaying = state.play;
    state.play = false;
    syncPlaybackButton();
  });
  timelineInput.addEventListener('pointerup', () => {
    draggingTimeline = false;
    state.play = timelineWasPlaying;
    syncPlaybackButton();
  });
  timelineInput.addEventListener('pointercancel', () => {
    draggingTimeline = false;
    state.play = timelineWasPlaying;
    syncPlaybackButton();
  });
  app.querySelector('#zoom-in').addEventListener('click', () => actions.zoomIn?.());
  app.querySelector('#zoom-out').addEventListener('click', () => actions.zoomOut?.());
  app.querySelector('#toggle-forces').addEventListener('click', (event) => {
    state.showForces = !state.showForces;
    event.currentTarget.title = state.showForces ? 'إخفاء القوى' : 'إظهار القوى';
    event.currentTarget.setAttribute('aria-label', state.showForces ? 'إخفاء القوى' : 'إظهار القوى');
    event.currentTarget.setAttribute('aria-pressed', String(state.showForces));
    event.currentTarget.classList.toggle('is-off', !state.showForces);
  });
  app.querySelector('#toggle-energy').addEventListener('click', (event) => {
    state.showEnergy = !state.showEnergy;
    event.currentTarget.title = state.showEnergy ? 'إخفاء الطاقة' : 'إظهار الطاقة';
    event.currentTarget.setAttribute('aria-label', state.showEnergy ? 'إخفاء الطاقة' : 'إظهار الطاقة');
    event.currentTarget.setAttribute('aria-pressed', String(state.showEnergy));
    event.currentTarget.classList.toggle('is-off', !state.showEnergy);
    app.querySelectorAll('.energy-row').forEach((row) => row.classList.toggle('energy-hidden', !state.showEnergy));
  });
  app.querySelector('#front-view').addEventListener('click', () => {
    stopWalkMode();
    actions.frontView(state.activeMode);
  });
  app.querySelector('#toggle-fresnel').addEventListener('click', () => {
    state.showFresnel = !state.showFresnel;
    const button = app.querySelector('#toggle-fresnel');
    button.title = state.showFresnel ? 'إخفاء تمثيل فرينل' : 'إظهار تمثيل فرينل';
    button.setAttribute('aria-label', state.showFresnel ? 'إخفاء تمثيل فرينل' : 'إظهار تمثيل فرينل');
    button.setAttribute('aria-pressed', String(state.showFresnel));
    button.classList.toggle('is-off', !state.showFresnel);
    syncFresnelLayout();
    actions.frontView(state.activeMode, state.showFresnel);
  });
  setMode(state.activeMode);
  if (shouldShowOnboarding) openOnboarding();

  function setPlayback(playing) {
    const next = Boolean(playing);
    if (state.play !== next) {
      state.play = next;
      if (state.play && state.activeMode === 'torsion') clearTorsionCaseSelection();
    }
    syncPlaybackButton();
  }

  function clearActiveCaseSelection() {
    clearTorsionCaseSelection();
    clearSimpleCaseSelection();
    clearCompoundCaseSelection();
  }

  return {
    state,
    setMode,
    refresh: refreshValues,
    syncControls,
    setPlayback,
    clearActiveCaseSelection,
    clearTorsionCaseSelection,
    stopWalkMode,
    setLabelsVisible,
  };
}
