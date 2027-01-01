import katex from 'katex';
import {
  displacementAt,
  equilibriumPassTime,
  phaseSolutions,
} from './displacement.js';

const EPSILON = 1e-9;

export function torsionInertiaBreakdown({ M, L, masses, shape = 'rod' } = {}) {
  const safeLength = THREE_SAFE_CLAMP(Number(L) || 1, 0.5, 4);
  const bodyMass = Number(M);
  const selectedShape = ['rod', 'disk', 'ring'].includes(shape) ? shape : 'rod';
  const radius = safeLength / 2;
  const bodyInertia = Number.isFinite(bodyMass) && bodyMass > 0
    ? selectedShape === 'disk'
      ? bodyMass * radius ** 2 / 2
      : selectedShape === 'ring'
        ? bodyMass * radius ** 2
        : bodyMass * safeLength ** 2 / 12
    : 0;
  const pointInertias = [];

  if (Array.isArray(masses)) {
    for (const mass of masses) {
      const pointMass = Number(mass?.m);
      const rawRadius = Number(mass?.r);
      if (!(Number.isFinite(pointMass) && pointMass > 0 && Number.isFinite(rawRadius))) continue;
      const pointRadius = THREE_SAFE_CLAMP(rawRadius, 0.02, safeLength / 2);
      pointInertias.push({
        id: String(mass.id ?? ''),
        m: pointMass,
        r: pointRadius,
        inertia: pointMass * pointRadius ** 2,
      });
    }
  }

  const totalInertia = bodyInertia + pointInertias.reduce((sum, item) => sum + item.inertia, 0);
  return {
    shape: selectedShape,
    radius,
    bodyInertia: Number.isFinite(bodyInertia) ? bodyInertia : 0,
    pointInertias,
    totalInertia: Number.isFinite(totalInertia) ? totalInertia : 0,
  };
}

function THREE_SAFE_CLAMP(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function classifyTorsionPhaseChoices({ candidates, direction = 'unknown' }) {
  if (!Array.isArray(candidates)) throw new TypeError('قيم الطور يجب أن تكون مصفوفة.');
  const accepted = [];
  const rejected = [];
  candidates.forEach((candidate) => {
    if (!Number.isFinite(candidate)) throw new RangeError('كل قيمة طور يجب أن تكون عدداً.');
    const normalized = ((candidate % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const principal = normalized > Math.PI ? normalized - 2 * Math.PI : normalized;
    const isAccepted = direction === 'negative'
      ? Math.sin(principal) > EPSILON
      : direction === 'positive'
        ? Math.sin(principal) < -EPSILON
        : true;
    (isAccepted ? accepted : rejected).push(principal);
  });
  return { accepted, rejected };
}

export function torsionEquilibriumPassageTimes({ omega, phase = 0, maximumPeriods = 2 }) {
  if (!Number.isFinite(omega) || omega <= 0) throw new RangeError('النبض الخاص يجب أن يكون أكبر من الصفر.');
  if (!Number.isFinite(phase)) throw new RangeError('الطور الابتدائي يجب أن يكون عدداً.');
  if (!Number.isFinite(maximumPeriods) || maximumPeriods <= 0) {
    throw new RangeError('عدد الدورات المطلوب يجب أن يكون أكبر من الصفر.');
  }
  const period = 2 * Math.PI / omega;
  const limit = maximumPeriods * period;
  const times = [];
  for (let n = -40; n <= 40; n += 1) {
    const time = (Math.PI / 2 + n * Math.PI - phase) / omega;
    if (time >= -EPSILON && time <= limit + EPSILON) {
      const normalizedTime = Math.max(0, time);
      if (!times.some((item) => Math.abs(item.time - normalizedTime) < EPSILON)) {
        const motionPhase = omega * normalizedTime + phase;
        const velocitySign = -Math.sin(motionPhase) >= 0 ? 'الموجب' : 'السالب';
        times.push({ time: normalizedTime, n, direction: velocitySign });
      }
    }
  }
  return times.sort((left, right) => left.time - right.time);
}

export function createTorsionDisplacementTool(root, torsion) {
  if (!(root instanceof HTMLElement)) throw new TypeError('Torsion tool root must be an HTML element.');

  root.innerHTML = `
    <section class="displacement-tool torsion-displacement-tool" dir="rtl">
      <header>
        <h3>تابع الإزاحة الزاوية لنواس الفتل</h3>
        <p>احسب الإزاحة الزاوية أو الطور الابتدائي أو زمن المرور، وشاهد الحركة على المخطط.</p>
      </header>
      <div class="displacement-tabs" role="tablist" aria-label="عمليات تابع الإزاحة الزاوية">
        <button type="button" role="tab" aria-selected="true" data-operation="displacement">حساب الإزاحة الزاوية</button>
        <button type="button" role="tab" aria-selected="false" data-operation="phase">حساب الطور الابتدائي</button>
        <button type="button" role="tab" aria-selected="false" data-operation="time">زمن المرور</button>
        <button type="button" role="tab" aria-selected="false" data-operation="inertia">حساب عزم العطالة</button>
      </div>
      <div class="displacement-grid">
        <div class="displacement-inputs" id="torsion-displacement-inputs"></div>
        <div class="displacement-solution" id="torsion-displacement-solution" aria-live="polite"></div>
      </div>
      <div class="displacement-chart-card">
        <canvas id="torsion-displacement-chart" aria-label="مخطط الإزاحة الزاوية مقابل الزمن"></canvas>
        <div class="displacement-chart-readout" id="torsion-displacement-readout"></div>
      </div>
    </section>`;

  const tabs = [...root.querySelectorAll('[data-operation]')];
  const inputs = root.querySelector('#torsion-displacement-inputs');
  const solution = root.querySelector('#torsion-displacement-solution');
  const sceneSymbolPanel = root.closest('#scene-symbol-panel');
  const canvas = root.querySelector('#torsion-displacement-chart');
  const chartCard = root.querySelector('.displacement-chart-card');
  const readout = root.querySelector('#torsion-displacement-readout');
  const context = canvas.getContext('2d');
  let operation = 'displacement';
  let selectedBodyShape = 'rod';
  let selectedTime = 0;
  let selectedPhase = 0;
  let markedTimes = [];
  let viewPeriods = 1;
  let lastParametersKey = '';

  function readParameters() {
    const amplitude = Number(torsion.params.thetaMax);
    const values = torsion.stats();
    const { omega0: omega, phi: phase } = values;
    if (!Number.isFinite(amplitude) || amplitude <= 0) {
      throw new RangeError('السعة الزاوية يجب أن تكون أكبر من الصفر.');
    }
    if (!Number.isFinite(omega) || omega <= 0) {
      throw new RangeError('يجب أن يكون عزم العطالة وثابت الفتل موجبين لحساب النبض الخاص.');
    }
    return { amplitude, omega, phase: Number.isFinite(phase) ? phase : 0 };
  }

  function format(value) {
    if (!Number.isFinite(value)) return '—';
    if (Math.abs(value) < EPSILON) return '0';
    return value.toFixed(4);
  }

  function formatPhase(value) {
    const twelfths = Math.round(value / (Math.PI / 12));
    if (Math.abs(value - twelfths * Math.PI / 12) > 1e-8) return `${format(value)} rad`;
    if (twelfths === 0) return '0 rad';
    const gcd = (left, right) => right ? gcd(right, left % right) : left;
    const divisor = gcd(Math.abs(twelfths), 12);
    const numerator = twelfths / divisor;
    const denominator = 12 / divisor;
    const sign = numerator < 0 ? '−' : '';
    const coefficient = Math.abs(numerator) === 1 ? '' : Math.abs(numerator);
    return denominator === 1
      ? `${sign}${coefficient}π rad`
      : `${sign}${coefficient}π/${denominator} rad`;
  }

  function principalPhase(value) {
    const normalized = ((value % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    return normalized > Math.PI ? normalized - 2 * Math.PI : normalized;
  }

  function angleLabel(ratio) {
    if (Math.abs(ratio - 1) < EPSILON) return '+θₘₐₓ';
    if (Math.abs(ratio + 1) < EPSILON) return '−θₘₐₓ';
    if (Math.abs(ratio - 0.5) < EPSILON) return '+θₘₐₓ/2';
    if (Math.abs(ratio + 0.5) < EPSILON) return '−θₘₐₓ/2';
    if (Math.abs(ratio) < EPSILON) return '0';
    return `${format(ratio * torsion.params.thetaMax)} rad`;
  }

  function cosineRatioLabel(ratio) {
    if (Math.abs(ratio - 1) < EPSILON) return '+1';
    if (Math.abs(ratio + 1) < EPSILON) return '−1';
    if (Math.abs(ratio - 0.5) < EPSILON) return '+1/2';
    if (Math.abs(ratio + 0.5) < EPSILON) return '−1/2';
    if (Math.abs(ratio) < EPSILON) return '0';
    return format(ratio);
  }

  function solutionMarkup(title, rows, result) {
    return `
      <h4>${title}</h4>
      <dl class="displacement-result-steps">
        ${rows.map(([label, value]) => `<div><dt>${label}</dt><dd dir="ltr">${value}</dd></div>`).join('')}
      </dl>
      <div class="displacement-result" dir="ltr">${result}</div>`;
  }

  function fractionMarkup(numerator, denominator) {
    return `<span class="displacement-fraction" role="math" aria-label="${numerator} على ${denominator}"><span>${numerator}</span><span>${denominator}</span></span>`;
  }

  function renderInertiaEquations() {
    inputs.querySelectorAll('[data-katex]').forEach((element) => {
      if (element.dataset.katexRendered) return;
      katex.render(element.dataset.katex, element, {
        throwOnError: false,
        strict: 'error',
        displayMode: element.classList.contains('katex-display'),
      });
      element.dataset.katexRendered = 'true';
    });
    solution.querySelectorAll('[data-katex]').forEach((element) => {
      if (element.dataset.katexRendered) return;
      katex.render(element.dataset.katex, element, {
        throwOnError: false,
        strict: 'error',
        displayMode: element.classList.contains('katex-display'),
      });
      element.dataset.katexRendered = 'true';
    });
  }

  function renderInertiaPanel() {
    const breakdown = torsionInertiaBreakdown({
      M: torsion.params.M,
      L: torsion.params.L,
      masses: torsion.params.masses,
      shape: selectedBodyShape,
    });
    selectedBodyShape = breakdown.shape;
    const shapeDetails = {
      rod: {
        label: 'الساق',
        symbol: 'I_{\\Delta}',
        law: 'I_{\\Delta}=\\frac{ML^2}{12}',
        substitution: `I_{\\Delta}=\\frac{(${format(Number(torsion.params.M))})(${format(Number(torsion.params.L))})^2}{12}`,
        parameters: `M=${format(Number(torsion.params.M))}\\,\\mathrm{kg},\\quad L=${format(Number(torsion.params.L))}\\,\\mathrm{m}`,
      },
      disk: {
        label: 'القرص',
        symbol: 'I_{\\Delta}',
        law: 'I_{\\Delta}=\\frac{MR^2}{2}',
        substitution: `I_{\\Delta}=\\frac{(${format(Number(torsion.params.M))})(${format(breakdown.radius)})^2}{2}`,
        parameters: `M=${format(Number(torsion.params.M))}\\,\\mathrm{kg},\\quad R=L/2=${format(breakdown.radius)}\\,\\mathrm{m}`,
      },
      ring: {
        label: 'الحلقة',
        symbol: 'I_{\\Delta}',
        law: 'I_{\\Delta}=MR^2',
        substitution: `I_{\\Delta}=(${format(Number(torsion.params.M))})(${format(breakdown.radius)})^2`,
        parameters: `M=${format(Number(torsion.params.M))}\\,\\mathrm{kg},\\quad R=L/2=${format(breakdown.radius)}\\,\\mathrm{m}`,
      },
    }[breakdown.shape];
    const points = breakdown.pointInertias.map((item, index) => {
      const massSymbol = `m_{${index + 1}}`;
      const radiusSymbol = `r_{${index + 1}}`;
      const inertiaSymbol = `I_{\\Delta/${massSymbol}}`;
      return `
      <div class="inertia-point-row">
        <dt>الكتلة <span data-katex="${massSymbol}"></span>${item.id && item.id !== `m${index + 1}` ? ` (${item.id})` : ''}</dt>
        <dd dir="ltr" class="inertia-calculation">
          <span class="inertia-parameters" data-katex="${massSymbol}=${format(item.m)}\\,\\mathrm{kg},\\quad ${radiusSymbol}=${format(item.r)}\\,\\mathrm{m}"></span>
          <span class="inertia-law katex-display" data-katex="${inertiaSymbol}=${massSymbol}${radiusSymbol}^2"></span>
          <span class="inertia-substitution katex-display" data-katex="${inertiaSymbol}=(${format(item.m)})(${format(item.r)})^2"></span>
          <span class="inertia-result-badge katex-display" data-katex="${inertiaSymbol}=${format(item.inertia)}\\,\\mathrm{kg\\cdot m^2}"></span>
        </dd>
      </div>`;
    }).join('');

    inputs.innerHTML = `
      <label class="displacement-field inertia-shape-field" for="torsion-inertia-shape">
        <span>شكل الجسم</span>
        <select id="torsion-inertia-shape">
          <option value="rod" ${breakdown.shape === 'rod' ? 'selected' : ''}>ساق</option>
          <option value="disk" ${breakdown.shape === 'disk' ? 'selected' : ''}>قرص</option>
          <option value="ring" ${breakdown.shape === 'ring' ? 'selected' : ''}>حلقة</option>
        </select>
      </label>
      <div class="inertia-equation" role="math" aria-label="عزم ${shapeDetails.label} متجانسة زائد مجموع عزوم الكتل النقطية" dir="ltr">
        <span data-katex="I_{\\Delta}=${shapeDetails.symbol}+\\sum mr^2" class="katex-display"></span>
      </div>`;
    inputs.querySelector('#torsion-inertia-shape').addEventListener('change', (event) => {
      selectedBodyShape = event.currentTarget.value;
      renderInertiaPanel();
    });
    solution.classList.add('displacement-detailed-solution');
    solution.innerHTML = `
      <h4>تفصيل عزم العطالة</h4>
      <dl class="displacement-result-steps">
        <div>
          <dt>عزم ${shapeDetails.label} متجانسة</dt>
          <dd dir="ltr" class="inertia-calculation">
            <span class="inertia-parameters" data-katex="${shapeDetails.parameters}"></span>
            <span class="inertia-law katex-display" data-katex="${shapeDetails.law}"></span>
            <span class="inertia-substitution katex-display" data-katex="${shapeDetails.substitution}"></span>
            <span class="inertia-result-badge katex-display" data-katex="${shapeDetails.symbol}=${format(breakdown.bodyInertia)}\\,\\mathrm{kg\\cdot m^2}"></span>
          </dd>
        </div>
        ${points || '<div><dt>الكتل النقطية الفعالة</dt><dd dir="ltr">لا توجد كتل فعالة</dd></div>'}
      </dl>
      <div class="displacement-result inertia-total" dir="rtl">
        <span class="inertia-total-label">العزم الكلي للجسم</span>
        <div class="inertia-total-equation" dir="ltr">
          <span class="inertia-shape-label">${shapeDetails.label}</span>
          <span class="katex-display" data-katex="I_{\\Delta}=I_{\\Delta/\\mathrm{${breakdown.shape === 'rod' ? 'rod' : breakdown.shape === 'disk' ? 'disk' : 'ring'}}}+\\sum_{i=1}^{n}I_{\\Delta/m_i}"></span>
        </div>
        <span class="inertia-substitution katex-display" data-katex="I_{\\Delta}=${format(breakdown.bodyInertia)}+${format(breakdown.totalInertia - breakdown.bodyInertia)}"></span>
        <span class="inertia-result-badge katex-display" data-katex="I_{\\Delta}=${format(breakdown.totalInertia)}\\,\\mathrm{kg\\cdot m^2}"></span>
      </div>`;
    renderInertiaEquations();
  }

  function renderInputs() {
    sceneSymbolPanel?.classList.add('displacement-calculator-active');
    chartCard.hidden = operation === 'inertia';
    inputs.classList.add('displacement-detailed-inputs');
    if (operation === 'displacement') {
      inputs.innerHTML = `
        <label class="displacement-field" for="torsion-displacement-time">
          <span>اختر الزمن t بالنسبة للدور الخاص</span>
          <select id="torsion-displacement-time">
            <option value="0">t = 0</option>
            <option value="0.25">t = T₀/4</option>
            <option value="0.5">t = T₀/2</option>
            <option value="0.75">t = 3T₀/4</option>
            <option value="1">t = T₀</option>
          </select>
        </label>
        <p class="displacement-initial-condition" id="torsion-initial-condition" dir="ltr"></p>
        <button type="button" class="displacement-calculate">احسب الإزاحة الزاوية</button>`;
    } else if (operation === 'phase') {
      inputs.innerHTML = `
        <label class="displacement-field" for="torsion-phase-position">
          <span>اختر الإزاحة الزاوية الابتدائية θ</span>
          <select id="torsion-phase-position">
            <option value="1">+θₘₐₓ</option>
            <option value="-1">−θₘₐₓ</option>
            <option value="0">0</option>
            <option value="0.5">+θₘₐₓ/2</option>
            <option value="-0.5">−θₘₐₓ/2</option>
          </select>
          <output class="displacement-initial-condition" id="torsion-phase-position-value" dir="ltr"></output>
        </label>
        <label class="displacement-field" for="torsion-phase-direction">
          <span>جهة السرعة الزاوية عند البدء</span>
          <select id="torsion-phase-direction">
            <option value="negative">ω &lt; 0</option>
            <option value="positive">ω &gt; 0</option>
            <option value="zero" selected>ω = 0</option>
          </select>
        </label>
        <button type="button" class="displacement-calculate">احسب الطور الابتدائي</button>`;
    } else if (operation === 'time') {
      inputs.innerHTML = `
        <label class="displacement-field" for="torsion-equilibrium-passage">
          <span>اختر رقم المرور بموضع التوازن θ = 0</span>
          <select id="torsion-equilibrium-passage">
            <option value="1">المرور الأول</option>
            <option value="2">المرور الثاني</option>
            <option value="3">المرور الثالث</option>
            <option value="4">المرور الرابع</option>
          </select>
        </label>
        <p class="displacement-initial-condition" id="torsion-initial-condition" dir="ltr"></p>
        <button type="button" class="displacement-calculate">احسب زمن المرور</button>`;
    } else if (operation === 'inertia') {
      renderInertiaPanel();
      return;
    }

    inputs.querySelectorAll('input, select').forEach((element) => {
      element.addEventListener('input', calculate);
      element.addEventListener('change', calculate);
    });
    inputs.querySelector('.displacement-calculate').addEventListener('click', calculate);
  }

  function calculate() {
    if (operation === 'inertia') {
      renderInertiaPanel();
      return;
    }
    markedTimes = [];
    selectedTime = 0;
    selectedPhase = 0;
    solution.classList.add('displacement-detailed-solution');
    try {
      const { amplitude, omega, phase } = readParameters();
      const period = 2 * Math.PI / omega;
      if (operation === 'displacement') {
        const timeFraction = Number(inputs.querySelector('#torsion-displacement-time').value);
        const timeLabel = ({
          0: '0',
          0.25: 'T₀/4',
          0.5: 'T₀/2',
          0.75: '3T₀/4',
          1: 'T₀',
        })[timeFraction];
        if (!timeLabel) throw new RangeError('اختر إحدى قيم الزمن المرتبطة بالدور الخاص.');
        const timeCase = {
          0: { fraction: '0', angle: '0', cosine: '1', angleLabel: '+θₘₐₓ' },
          0.25: { fraction: '1/4', angle: 'π/2', cosine: '0', angleLabel: '0' },
          0.5: { fraction: '1/2', angle: 'π', cosine: '−1', angleLabel: '−θₘₐₓ' },
          0.75: { fraction: '3/4', angle: '3π/2', cosine: '0', angleLabel: '0' },
          1: { fraction: '1', angle: '2π', cosine: '1', angleLabel: '+θₘₐₓ' },
        }[timeFraction];
        if (!timeCase) throw new RangeError('اختر إحدى قيم الزمن المرتبطة بالدور الخاص.');
        const time = timeFraction * period;
        const result = displacementAt({ amplitude, omega, phase: 0, time });
        selectedTime = time;
        viewPeriods = 1;
        inputs.querySelector('#torsion-initial-condition').textContent = 'φ = 0 (قيمة ثابتة)';
        solution.innerHTML = solutionMarkup('خطوات الحل', [
          ['1. المعطيات', `t = ${timeLabel}، φ = 0`],
          ['2. القانون', 'θ = θₘₐₓ cos(ω₀t + φ)'],
          ['3. نعوض ω₀ = 2π/T₀', `θ = θₘₐₓ cos(2π × ${timeCase.fraction} + 0)`],
          ['4. نحسب الزاوية', `θ = θₘₐₓ cos(${timeCase.angle})`],
          ['5. نحسب الإزاحة الزاوية', `θ = θₘₐₓ × ${timeCase.cosine}`],
        ], `θ = ${timeCase.angleLabel}`);
      } else if (operation === 'phase') {
        const positionRatio = Number(inputs.querySelector('#torsion-phase-position').value);
        const direction = inputs.querySelector('#torsion-phase-direction');
        const positionOutput = inputs.querySelector('#torsion-phase-position-value');
        const initialAngle = positionRatio * amplitude;
        const atExtreme = Math.abs(Math.abs(positionRatio) - 1) < EPSILON;
        const zeroVelocityOption = direction.querySelector('option[value="zero"]');
        zeroVelocityOption.disabled = !atExtreme;
        direction.querySelector('option[value="zero"]').disabled = !atExtreme;
        direction.querySelectorAll('option:not([value="zero"])').forEach((option) => {
          option.disabled = atExtreme;
        });
        if (atExtreme) direction.value = 'zero';
        else if (direction.value === 'zero') direction.value = 'negative';
        const selectedDirection = direction.value === 'zero' ? 'unknown' : direction.value;
        const allPhases = phaseSolutions({
          amplitude,
          omega,
          time: 0,
          displacement: initialAngle,
          direction: 'unknown',
        }).map(principalPhase);
        const selectedPhases = phaseSolutions({
          amplitude,
          omega,
          time: 0,
          displacement: initialAngle,
          direction: selectedDirection,
        }).map(principalPhase);
        selectedPhase = principalPhase(selectedPhases[0]);
        const uniquePhases = [...new Set(allPhases.map((phase) => phase.toFixed(10)))].map(Number).sort((left, right) => left - right);
        const classification = classifyTorsionPhaseChoices({
          candidates: uniquePhases,
          direction: atExtreme ? 'unknown' : selectedDirection,
        });
        positionOutput.textContent = `θ = ${angleLabel(positionRatio)}`;
        const velocityCondition = atExtreme
          ? 'ω = 0'
          : direction.value === 'negative' ? 'ω < 0' : 'ω > 0';
        const velocityRule = direction.value === 'negative'
          ? 'ω < 0 ⟹ sin φ > 0'
          : direction.value === 'positive'
            ? 'ω > 0 ⟹ sin φ < 0'
            : 'عند الزاويتين الطرفيتين تكون السرعة الزاوية صفراً';
        const acceptedText = classification.accepted.length
          ? classification.accepted.map(formatPhase).join(' أو ')
          : 'لا توجد قيمة مقبولة';
        const rejectedText = classification.rejected.length
          ? classification.rejected.map(formatPhase).join(' أو ')
          : 'لا توجد قيمة مرفوضة';
        solution.innerHTML = solutionMarkup('خطوات الحل', [
          ['1. شروط البدء', `t = 0، θ = ${angleLabel(positionRatio)}، ${velocityCondition}`],
          ['2. القانون', 'θ = θₘₐₓ cos(ω₀t + φ)'],
          ['3. التعويض عند t = 0', `${angleLabel(positionRatio)} = θₘₐₓ cos φ`],
          ['4. نختصر θₘₐₓ', `cos φ = ${cosineRatioLabel(positionRatio)}`],
          ['5. قيم φ الممكنة', uniquePhases.map(formatPhase).join(' أو ')],
          ['6أ. القيم المقبولة بحسب إشارة السرعة', `${velocityRule}، مقبول: ${acceptedText}`],
          ['6ب. القيم المرفوضة بحسب إشارة السرعة', `مرفوض: ${rejectedText}`],
        ], `φ = ${formatPhase(selectedPhase)}`);
      } else {
        const passage = Number(inputs.querySelector('#torsion-equilibrium-passage').value);
        if (!Number.isInteger(passage) || passage < 1 || passage > 4) {
          throw new RangeError('اختر المرور الأول أو الثاني أو الثالث أو الرابع.');
        }
        selectedTime = equilibriumPassTime({ omega, passage });
        markedTimes = [selectedTime];
        viewPeriods = passage > 2 ? 2 : 1;
        const fraction = selectedTime / period;
        const passageIndex = passage - 1;
        const periodNumerator = 2 * passageIndex + 1;
        const periodFraction = periodNumerator === 1 ? 'T₀/4' : `${periodNumerator}T₀/4`;
        const periodFractionMarkup = fractionMarkup(periodNumerator === 1 ? 'T₀' : `${periodNumerator}T₀`, '4');
        const generalTimeFraction = fractionMarkup('(2k + 1)T₀', '4');
        const substitutedTimeFraction = fractionMarkup(`(2 × ${passageIndex} + 1)T₀`, '4');
        const selectedPassageLabel = `t${['₁', '₂', '₃', '₄'][passageIndex]}`;
        inputs.querySelector('#torsion-initial-condition').textContent = 'شروط البدء ثابتة: θ = +θₘₐₓ، φ = 0';
        solution.innerHTML = solutionMarkup('خطوات حساب زمن المرور', [
          ['1. شروط البدء', 't = 0، θ = +θₘₐₓ، ω = 0، φ = 0'],
          ['2. موضع المرور', 'θ = 0'],
          ['3. القانون', 'θ = θₘₐₓ cos(ω₀t + φ)'],
          ['4. التعويض θ = 0 وφ = 0', 'cos(ω₀t) = 0'],
          ['5. زوايا المرور', `ω₀t = ${fractionMarkup('π', '2')} + πk`],
          ['6. نختار رقم المرور', `المرور ${passage} ⟹ k = ${passageIndex}`],
          ['7. نحسب الدور ثم نعوض k', `T₀ = ${fractionMarkup('2π', 'ω₀')}، ${selectedPassageLabel} = ${generalTimeFraction} = ${substitutedTimeFraction} = ${periodFractionMarkup}`],
        ], `${selectedPassageLabel} = ${periodFractionMarkup}`);
      }
      draw();
    } catch (error) {
      markedTimes = [];
      solution.innerHTML = `<div class="displacement-error">${error.message}</div>`;
      draw();
    }
  }

  function draw() {
    if (!context) return;
    let amplitude;
    let omega;
    let phase = operation === 'phase' ? selectedPhase : 0;
    try {
      ({ amplitude, omega } = readParameters());
      phase = operation === 'phase' ? selectedPhase : 0;
    } catch {
      return;
    }

    const period = 2 * Math.PI / omega;
    const timeMax = period * viewPeriods;
    const width = Math.max(260, Math.round(canvas.getBoundingClientRect().width || canvas.clientWidth || 520));
    const height = 260;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const left = 58;
    const right = width - 16;
    const top = 18;
    const bottom = height - 38;
    const xToCanvas = (time) => left + time / timeMax * (right - left);
    const yToCanvas = (angle) => bottom - (angle + amplitude) / (2 * amplitude) * (bottom - top);
    context.font = '11px Cairo, Arial, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    [-amplitude, 0, amplitude].forEach((angle) => {
      const y = yToCanvas(angle);
      context.strokeStyle = angle === 0 ? 'rgba(197,168,128,.58)' : 'rgba(148,163,184,.22)';
      context.beginPath();
      context.moveTo(left, y);
      context.lineTo(right, y);
      context.stroke();
      context.fillStyle = '#a7a7a7';
      context.fillText(angle === 0 ? '0' : `${angle > 0 ? '+' : '−'}θₘₐₓ`, left - 32, y);
    });
    for (let index = 0; index <= 4 * viewPeriods; index += 1) {
      const time = timeMax * index / (4 * viewPeriods);
      const x = xToCanvas(time);
      context.strokeStyle = 'rgba(148,163,184,.12)';
      context.beginPath();
      context.moveTo(x, top);
      context.lineTo(x, bottom);
      context.stroke();
      context.fillStyle = '#a7a7a7';
      context.fillText(['0', 'T₀/4', 'T₀/2', '3T₀/4', 'T₀', '5T₀/4', '3T₀/2', '7T₀/4', '2T₀'][index], x, bottom + 18);
    }
    context.strokeStyle = '#c5a880';
    context.lineWidth = 2.2;
    context.beginPath();
    for (let index = 0; index <= 360; index += 1) {
      const time = timeMax * index / 360;
      const angle = amplitude * Math.cos(omega * time + phase);
      if (index === 0) context.moveTo(xToCanvas(time), yToCanvas(angle));
      else context.lineTo(xToCanvas(time), yToCanvas(angle));
    }
    context.stroke();

    markedTimes.forEach((time) => {
      const angle = amplitude * Math.cos(omega * time + phase);
      context.fillStyle = '#16a34a';
      context.beginPath();
      context.arc(xToCanvas(time), yToCanvas(angle), 5, 0, 2 * Math.PI);
      context.fill();
    });
    const time = Math.min(selectedTime, timeMax);
    const angle = amplitude * Math.cos(omega * time + phase);
    context.setLineDash([4, 4]);
    context.strokeStyle = '#d97706';
    context.beginPath();
    context.moveTo(xToCanvas(time), top);
    context.lineTo(xToCanvas(time), bottom);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = '#d97706';
    context.beginPath();
    context.arc(xToCanvas(time), yToCanvas(angle), 5, 0, 2 * Math.PI);
    context.fill();
    readout.textContent = `t = ${format(time)} s · θ = ${format(angle)} rad`;
  }

  function refresh() {
    if (operation === 'inertia') {
      renderInertiaPanel();
      return;
    }
    let parametersKey;
    try {
      const { amplitude, omega, phase } = readParameters();
      parametersKey = `${amplitude}:${omega}:${phase}:${torsion.params.M}:${torsion.params.L}:${JSON.stringify(torsion.params.masses)}`;
    } catch {
      parametersKey = 'invalid';
    }
    if (parametersKey === lastParametersKey) return;
    lastParametersKey = parametersKey;
    calculate();
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      operation = tab.dataset.operation;
      viewPeriods = 1;
      tabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
      renderInputs();
      calculate();
    });
  });

  renderInputs();
  calculate();
  const resizeObserver = new ResizeObserver(draw);
  resizeObserver.observe(root);

  return {
    refresh,
    destroy() {
      resizeObserver.disconnect();
      sceneSymbolPanel?.classList.remove('displacement-calculator-active');
    },
  };
}
