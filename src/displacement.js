export const EPSILON = 1e-9;

export function normalizePhase(phase) {
  const result = ((phase % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return result;
}

export function getOmega({ period, omega }) {
  const value = omega !== null && omega !== undefined
    ? Number(omega)
    : 2 * Math.PI / Number(period);
  if (!Number.isFinite(value) || value <= 0) throw new RangeError('النبض الخاص يجب أن يكون أكبر من الصفر.');
  return value;
}

export function displacementAt({ amplitude, omega, phase, time }) {
  if (!Number.isFinite(amplitude) || amplitude <= 0) throw new RangeError('المطال الأعظمي يجب أن يكون أكبر من الصفر.');
  const motionPhase = omega * time + phase;
  return {
    omega,
    phase: motionPhase,
    normalizedPhase: normalizePhase(motionPhase),
    displacement: amplitude * Math.cos(motionPhase),
  };
}

export function equilibriumPassTime({ omega, passage }) {
  if (!Number.isFinite(omega) || omega <= 0) throw new RangeError('النبض الخاص يجب أن يكون أكبر من الصفر.');
  if (!Number.isInteger(passage) || passage < 1 || passage > 4) {
    throw new RangeError('رقم المرور يجب أن يكون بين 1 و4.');
  }
  return (Math.PI / 2 + Math.PI * (passage - 1)) / omega;
}

export function phaseSolutions({ amplitude, omega, time, displacement, direction = 'unknown' }) {
  if (!Number.isFinite(amplitude) || amplitude <= 0) throw new RangeError('المطال الأعظمي يجب أن يكون أكبر من الصفر.');
  if (!Number.isFinite(displacement) || Math.abs(displacement) > amplitude + EPSILON) {
    throw new RangeError('المطال اللحظي لا يمكن أن يتجاوز المطال الأعظمي.');
  }
  const clamped = Math.max(-1, Math.min(1, displacement / amplitude));
  const alpha = Math.acos(clamped);
  const positive = normalizePhase(alpha - omega * time);
  const negative = normalizePhase(-alpha - omega * time);
  if (direction === 'positive') return [negative];
  if (direction === 'negative') return [positive];
  return [...new Set([positive, negative].map((value) => normalizePhase(value)))];
}

export function timeSolutions({ amplitude, omega, phase, displacement, branch = 'all', maximumPeriods = 2 }) {
  if (!Number.isFinite(amplitude) || amplitude <= 0) throw new RangeError('المطال الأعظمي يجب أن يكون أكبر من الصفر.');
  if (!Number.isFinite(displacement) || Math.abs(displacement) > amplitude + EPSILON) {
    throw new RangeError('المطال المطلوب خارج مجال المطال الأعظمي.');
  }
  const ratio = Math.max(-1, Math.min(1, displacement / amplitude));
  const alpha = Math.acos(ratio);
  const period = 2 * Math.PI / omega;
  const limit = maximumPeriods * period;
  const solutions = [];

  const groups = branch === 'negative'
    ? [{ name: 'باتجاه المطال السالب', base: alpha, sign: 1 }]
    : branch === 'positive'
      ? [{ name: 'باتجاه المطال الموجب', base: -alpha, sign: -1 }]
      : [
        { name: 'باتجاه المطال السالب', base: alpha, sign: 1 },
        { name: 'باتجاه المطال الموجب', base: -alpha, sign: -1 },
      ];

  for (const group of groups) {
    for (let n = -20; n <= 20; n += 1) {
      const time = (group.base - phase + 2 * Math.PI * n) / omega;
      if (time >= -EPSILON && time <= limit + EPSILON) {
        const normalizedTime = Math.max(0, time);
        if (!solutions.some((item) => item.branch === group.name && Math.abs(item.time - normalizedTime) < EPSILON)) {
          solutions.push({ time: normalizedTime, branch: group.name });
        }
      }
    }
  }
  return solutions
    .sort((a, b) => a.time - b.time)
    .filter((item, index, sorted) => index === 0 || Math.abs(item.time - sorted[index - 1].time) >= EPSILON);
}

export function createDisplacementTool(root, spring) {
  if (!(root instanceof HTMLElement)) throw new TypeError('Displacement tool root must be an HTML element.');

  root.innerHTML = `
    <section class="displacement-tool" dir="rtl">
      <header>
        <h3>تابع المطال للنواس المرن</h3>
        <p>احسب المطال أو الطور الابتدائي أو زمن المرور، وشاهد تغير موضع الجسم على المخطط البياني.</p>
      </header>
      <div class="displacement-tabs" role="tablist" aria-label="عمليات تابع المطال">
        <button type="button" role="tab" aria-selected="true" data-operation="displacement">حساب المطال</button>
        <button type="button" role="tab" aria-selected="false" data-operation="phase">حساب الطور الابتدائي</button>
        <button type="button" role="tab" aria-selected="false" data-operation="time">زمن المرور</button>
      </div>
      <div class="displacement-grid">
        <div class="displacement-inputs" id="displacement-inputs"></div>
        <div class="displacement-solution" id="displacement-solution" aria-live="polite"></div>
      </div>
      <div class="displacement-chart-card">
        <canvas id="displacement-chart" aria-label="مخطط تابع المطال مقابل الزمن"></canvas>
        <div class="displacement-chart-readout" id="displacement-chart-readout"></div>
      </div>
    </section>`;

  const tabs = [...root.querySelectorAll('[data-operation]')];
  const inputs = root.querySelector('#displacement-inputs');
  const solution = root.querySelector('#displacement-solution');
  const sceneSymbolPanel = root.closest('#scene-symbol-panel');
  const canvas = root.querySelector('#displacement-chart');
  const readout = root.querySelector('#displacement-chart-readout');
  const context = canvas.getContext('2d');
  let operation = 'displacement';
  let viewPeriods = 1;
  let markedTimes = [];
  let selectedTime = 0;
  let selectedPhase = 0;
  let selectedPositionLabel = '+Xₘₐₓ';
  let selectedTimeLabel = '0';
  let selectedTimeFractionMarkup = '0';
  let selectedPassageLabel = 't₁';

  const defaults = {
    amplitude: spring.params.Xmax,
    omega: Math.sqrt(spring.params.k / spring.params.m),
  };

  function renderInputs() {
    sceneSymbolPanel?.classList.add('displacement-calculator-active');
    inputs.classList.add('displacement-detailed-inputs');

    if (operation === 'displacement') {
      inputs.innerHTML = `
        <label class="displacement-field" for="displacement-time">
          <span>اختر الزمن t بالنسبة للدور الخاص</span>
          <select id="displacement-time">
            <option value="0">t = 0</option>
            <option value="0.25">t = T₀/4</option>
            <option value="0.5">t = T₀/2</option>
            <option value="0.75">t = 3T₀/4</option>
            <option value="1">t = T₀</option>
          </select>
        </label>
        <p class="displacement-initial-condition" dir="ltr">φ = 0 (قيمة ثابتة)</p>
        <button type="button" class="displacement-calculate">احسب المطال</button>`;
    } else if (operation === 'phase') {
      inputs.innerHTML = `
        <label class="displacement-field" for="phase-position">
          <span>اختر قيمة المطال الابتدائي x</span>
          <select id="phase-position">
            <option value="1">+Xₘₐₓ</option>
            <option value="-1">−Xₘₐₓ</option>
            <option value="0">0</option>
            <option value="0.5">+Xₘₐₓ/2</option>
            <option value="-0.5">−Xₘₐₓ/2</option>
          </select>
          <output class="displacement-initial-condition" id="phase-position-value" dir="ltr"></output>
        </label>
        <label class="displacement-field" for="phase-direction">
          <span>جهة السرعة عند البدء</span>
          <select id="phase-direction">
            <option value="negative">v &lt; 0</option>
            <option value="positive">v &gt; 0</option>
            <option value="zero" selected>v = 0</option>
          </select>
        </label>
        <button type="button" class="displacement-calculate">احسب الطور الابتدائي</button>`;
    } else {
      inputs.innerHTML = `
        <label class="displacement-field" for="equilibrium-passage"><span>اختر رقم المرور بموضع التوازن x = 0</span>
          <select id="equilibrium-passage">
            <option value="1">المرور الأول</option>
            <option value="2">المرور الثاني</option>
            <option value="3">المرور الثالث</option>
            <option value="4">المرور الرابع</option>
          </select>
        </label>
        <p class="displacement-initial-condition" dir="ltr">شروط البدء ثابتة: x = +Xₘₐₓ، φ = 0</p>
        <button type="button" class="displacement-calculate">احسب زمن المرور</button>`;
    }

    inputs.querySelectorAll('input, select').forEach((element) => element.addEventListener('input', calculate));
    inputs.querySelectorAll('input, select').forEach((element) => element.addEventListener('change', calculate));
    inputs.querySelector('.displacement-calculate').addEventListener('click', calculate);
  }

  function readParameters() {
    const amplitude = Number(spring.params.Xmax);
    const mass = Number(spring.params.m);
    const stiffness = Number(spring.params.k);
    const omega = mass > 0 && stiffness > 0 ? Math.sqrt(stiffness / mass) : NaN;
    if (!Number.isFinite(amplitude) || amplitude <= 0) throw new RangeError('المطال الأعظمي يجب أن يكون أكبر من الصفر.');
    if (!Number.isFinite(omega) || omega <= 0) throw new RangeError('يجب أن تكون الكتلة وثابت النابض موجبين لحساب النبض الخاص.');
    return { amplitude, omega };
  }

  function format(value) {
    if (!Number.isFinite(value)) return '—';
    if (Math.abs(value) < EPSILON) return '0';
    return value.toFixed(4);
  }

  function principalPhase(value) {
    const normalized = normalizePhase(value);
    return normalized > Math.PI ? normalized - 2 * Math.PI : normalized;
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

  function formatPositionRatio(value) {
    return ({
      1: '+Xₘₐₓ',
      '-1': '−Xₘₐₓ',
      0: '0',
      0.5: '+Xₘₐₓ/2',
      '-0.5': '−Xₘₐₓ/2',
    })[value];
  }

  function formatCosineRatio(value) {
    return ({
      1: '+1',
      '-1': '−1',
      0: '0',
      0.5: '+1/2',
      '-0.5': '−1/2',
    })[value];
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

  function calculate() {
    markedTimes = [];
    selectedTime = 0;
    selectedPhase = 0;
    solution.classList.add('displacement-detailed-solution');
    try {
      const { amplitude, omega } = readParameters();
      if (operation === 'displacement') {
        const timeFraction = Number(inputs.querySelector('#displacement-time').value);
        const timeCases = {
          0: { time: '0', fraction: '0', angle: '0', cosine: '1', displacement: '+Xₘₐₓ' },
          0.25: { time: 'T₀/4', fraction: '1/4', angle: 'π/2', cosine: '0', displacement: '0' },
          0.5: { time: 'T₀/2', fraction: '1/2', angle: 'π', cosine: '−1', displacement: '−Xₘₐₓ' },
          0.75: { time: '3T₀/4', fraction: '3/4', angle: '3π/2', cosine: '0', displacement: '0' },
          1: { time: 'T₀', fraction: '1', angle: '2π', cosine: '1', displacement: '+Xₘₐₓ' },
        };
        const timeCase = timeCases[timeFraction];
        if (!timeCase) throw new RangeError('اختر إحدى قيم الزمن المرتبطة بالدور الخاص.');
        const period = 2 * Math.PI / omega;
        selectedTime = timeFraction * period;
        selectedTimeLabel = timeCase.time;
        selectedPositionLabel = timeCase.displacement;
        viewPeriods = 1;
        solution.innerHTML = solutionMarkup('خطوات الحل', [
          ['1. المعطيات', `t = ${timeCase.time}، φ = 0`],
          ['2. القانون', 'x = Xₘₐₓ cos(ω₀t + φ)'],
          ['3. نعوّض ω₀ = 2π/T₀', `x = Xₘₐₓ cos(2π × ${timeCase.fraction} + 0)`],
          ['4. نحسب الزاوية', `x = Xₘₐₓ cos(${timeCase.angle})`],
          ['5. نحسب المطال', `x = Xₘₐₓ × ${timeCase.cosine}`],
        ], `x = ${timeCase.displacement}`);
      } else if (operation === 'phase') {
        const positionRatio = Number(inputs.querySelector('#phase-position').value);
        const direction = inputs.querySelector('#phase-direction');
        const positionOutput = inputs.querySelector('#phase-position-value');
        const positionLabel = formatPositionRatio(positionRatio);
        const cosineLabel = formatCosineRatio(positionRatio);
        if (!positionLabel || !cosineLabel) {
          throw new RangeError('اختر إحدى قيم المطال الخمس المعروضة.');
        }
        const initialDisplacement = positionRatio * amplitude;
        const atExtreme = Math.abs(Math.abs(positionRatio) - 1) < EPSILON;
        const zeroVelocityOption = direction.querySelector('option[value="zero"]');
        zeroVelocityOption.disabled = !atExtreme;
        direction.querySelectorAll('option:not([value="zero"])').forEach((option) => {
          option.disabled = atExtreme;
        });
        if (atExtreme) {
          direction.value = 'zero';
        } else if (direction.value === 'zero') {
          direction.value = 'negative';
        }
        const selectedDirection = direction.value === 'zero' ? 'unknown' : direction.value;
        const allPhases = phaseSolutions({
          amplitude,
          omega,
          time: 0,
          displacement: initialDisplacement,
          direction: 'unknown',
        }).map(principalPhase);
        const selectedPhases = phaseSolutions({
          amplitude,
          omega,
          time: 0,
          displacement: initialDisplacement,
          direction: selectedDirection,
        });
        selectedPhase = principalPhase(selectedPhases[0]);
        const uniquePhases = [...new Set(allPhases.map((phase) => phase.toFixed(10)))].map(Number).sort((a, b) => a - b);
        selectedPositionLabel = positionLabel;
        const velocityCondition = atExtreme
          ? 'v = 0'
          : direction.value === 'negative' ? 'v < 0' : 'v > 0';
        const velocityRule = direction.value === 'negative'
          ? 'v < 0 ⟹ sin φ > 0'
          : direction.value === 'positive'
            ? 'v > 0 ⟹ sin φ < 0'
            : 'عند المطالين الأعظميين تكون السرعة صفراً';
        positionOutput.textContent = `x = ${positionLabel}`;
        solution.innerHTML = solutionMarkup('خطوات الحل', [
          ['1. شروط البدء', `t = 0، x = ${positionLabel}، ${velocityCondition}`],
          ['2. القانون', 'x = Xₘₐₓ cos(ω₀t + φ)'],
          ['3. التعويض عند t = 0', `${positionLabel} = Xₘₐₓ cos φ`],
          ['4. نختصر Xₘₐₓ', `cos φ = ${cosineLabel}`],
          ['5. قيم φ الممكنة', uniquePhases.map(formatPhase).join(' أو ')],
          ['6. نختار الزاوية بحسب إشارة السرعة', velocityRule],
        ], `φ = ${formatPhase(selectedPhase)}`);
      } else {
        const passage = Number(inputs.querySelector('#equilibrium-passage').value);
        if (!Number.isInteger(passage) || passage < 1 || passage > 4) throw new RangeError('اختر المرور الأول أو الثاني أو الثالث أو الرابع.');
        const passageIndex = passage - 1;
        selectedTime = equilibriumPassTime({ omega, passage });
        viewPeriods = passage > 2 ? 2 : 1;
        markedTimes = [selectedTime];
        const periodNumerator = 2 * passageIndex + 1;
        const periodFraction = periodNumerator === 1 ? 'T₀/4' : `${periodNumerator}T₀/4`;
        const periodFractionMarkup = fractionMarkup(periodNumerator === 1 ? 'T₀' : `${periodNumerator}T₀`, '4');
        const generalTimeFraction = fractionMarkup('(2k + 1)T₀', '4');
        const substitutedTimeFraction = fractionMarkup(`(2 × ${passageIndex} + 1)T₀`, '4');
        selectedTimeLabel = periodFraction;
        selectedTimeFractionMarkup = periodFractionMarkup;
        selectedPassageLabel = `t${['₁', '₂', '₃', '₄'][passageIndex]}`;
        solution.innerHTML = solutionMarkup('خطوات حساب زمن المرور', [
          ['1. شروط البدء', 't = 0، x = +Xₘₐₓ، v = 0، φ = 0'],
          ['2. موضع المرور', 'x = 0'],
          ['3. القانون', 'x = Xₘₐₓ cos(ω₀t + φ)'],
          ['4. نعوّض x = 0 وφ = 0', 'cos(ω₀t) = 0'],
          ['5. زوايا المرور', `ω₀t = ${fractionMarkup('π', '2')} + πk`],
          ['6. نختار رقم المرور', `المرور ${passage} ⟹ k = ${passageIndex}`],
          ['7. نحسب الدور ثم نعوّض قيمة k', `T₀ = ${fractionMarkup('2π', 'ω₀')}، ${selectedPassageLabel} = ${generalTimeFraction} = ${substitutedTimeFraction} = ${periodFractionMarkup}`],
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
    let amplitude = defaults.amplitude;
    let omega = defaults.omega;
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
    const plotWidth = right - left;
    const plotHeight = bottom - top;
    const xToCanvas = (time) => left + time / timeMax * plotWidth;
    const yToCanvas = (displacement) => bottom - (displacement + amplitude) / (2 * amplitude) * plotHeight;

    context.font = '11px Cairo, Arial, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    [-amplitude, 0, amplitude].forEach((tick) => {
      const y = yToCanvas(tick);
      context.strokeStyle = tick === 0 ? 'rgba(197,168,128,.58)' : 'rgba(148,163,184,.22)';
      context.beginPath();
      context.moveTo(left, y);
      context.lineTo(right, y);
      context.stroke();
      context.fillStyle = '#a7a7a7';
      const tickLabel = tick === 0
        ? '0'
        : operation === 'phase' || operation === 'displacement' || operation === 'time'
          ? `${tick > 0 ? '+' : '−'}Xₘₐₓ`
          : `${tick > 0 ? '+' : ''}${format(tick)} m`;
      context.fillText(tickLabel, left - 32, y);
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
      const timeLabel = operation === 'displacement' || operation === 'time'
        ? ['0', 'T₀/4', 'T₀/2', '3T₀/4', 'T₀', '5T₀/4', '3T₀/2', '7T₀/4', '2T₀'][index]
        : `${format(time)} s`;
      context.fillText(timeLabel, x, bottom + 18);
    }

    context.strokeStyle = '#c5a880';
    context.lineWidth = 2.2;
    context.beginPath();
    for (let index = 0; index <= 360; index += 1) {
      const time = timeMax * index / 360;
      const displacement = amplitude * Math.cos(omega * time + phase);
      const x = xToCanvas(time);
      const y = yToCanvas(displacement);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();

    markedTimes.forEach((time) => {
      const y = yToCanvas(amplitude * Math.cos(omega * time + phase));
      const x = xToCanvas(time);
      context.fillStyle = '#16a34a';
      context.beginPath();
      context.arc(x, y, 5, 0, 2 * Math.PI);
      context.fill();
    });

    if (operation !== 'time' || markedTimes.length === 0) {
      const time = Math.min(selectedTime, timeMax);
      const displacement = amplitude * Math.cos(omega * time + phase);
      const x = xToCanvas(time);
      const y = yToCanvas(displacement);
      context.setLineDash([4, 4]);
      context.strokeStyle = '#d97706';
      context.beginPath();
      context.moveTo(x, top);
      context.lineTo(x, bottom);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = '#d97706';
      context.beginPath();
      context.arc(x, y, 5, 0, 2 * Math.PI);
      context.fill();
      readout.textContent = operation === 'phase'
        ? `t = 0 s · x = ${selectedPositionLabel}`
        : operation === 'displacement'
          ? `t = ${selectedTimeLabel} · x = ${selectedPositionLabel}`
          : `t = ${format(selectedTime)} s · x(t) = ${format(displacement)} m`;
    } else {
      readout.innerHTML = `زمن المرور: ${selectedPassageLabel} = ${selectedTimeFractionMarkup}`;
    }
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

  viewPeriods = 1;
  renderInputs();
  calculate();
  const resizeObserver = new ResizeObserver(draw);
  resizeObserver.observe(root);

  return {
    refresh: calculate,
    destroy() {
      resizeObserver.disconnect();
      sceneSymbolPanel?.classList.remove('displacement-calculator-active');
    },
  };
}
