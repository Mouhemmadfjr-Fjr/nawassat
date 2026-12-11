import { G } from './physics.js';

const HISTORY_SECONDS = 8;
const MAX_SAMPLES = 240;
const MIN_SAMPLE_INTERVAL = 0.08;
const GRAPH_HEIGHT = 190;
const MODE_TITLES = {
  spring: 'النواس المرن',
  torsion: 'نواس الفتل',
  simple: 'النواس البسيط',
  compound: 'النواس المركب',
};

export function liveGraphSample(mode, stats, time) {
  const isSpring = mode === 'spring';
  const position = Number(isSpring ? stats.x : stats.theta);
  const velocity = Number(isSpring ? stats.v : stats.angularVelocity ?? stats.omega);
  if (!MODE_TITLES[mode] || !Number.isFinite(time) || !Number.isFinite(position) || !Number.isFinite(velocity)) {
    return null;
  }
  return { mode, time, position, velocity };
}

export function liveGraphMeasurements(mode, stats, time, params) {
  const sample = liveGraphSample(mode, stats, time);
  if (!sample) return [];
  const isSpring = mode === 'spring';
  const period = Number(stats.T0 ?? stats.period);
  const angularFrequency = Number(stats.omega0 ?? stats.frequency);
  const mass = mode === 'torsion'
    ? Number(params.M) + 2 * Number(params.m)
    : Number(mode === 'compound' ? stats.m : params.m);
  const length = Number(params.L ?? params.l);
  const amplitude = Number(isSpring ? params.Xmax : params.thetaMax);
  const angularVelocity = Number(stats.angularVelocity ?? stats.omega);
  const theta = Number(stats.theta);
  const kinetic = Number.isFinite(stats.Ek)
    ? stats.Ek
    : Number.isFinite(stats.kineticEnergy)
      ? stats.kineticEnergy
      : mode === 'simple'
        ? 0.5 * mass * (length * angularVelocity) ** 2
        : mode === 'compound'
          ? 0.5 * Number(stats.I) * angularVelocity ** 2
          : Number.NaN;
  const potential = Number.isFinite(stats.Ep)
    ? stats.Ep
    : Number.isFinite(stats.potentialEnergy)
      ? stats.potentialEnergy
      : mode === 'simple'
        ? mass * Number(params.g) * length * (1 - Math.cos(theta))
        : mode === 'compound'
          ? mass * G * Number(stats.d) * (1 - Math.cos(theta))
          : Number.NaN;
  const totalEnergy = Number(stats.E ?? stats.energy);
  const rows = [
    ['الزمن', time, 's'],
    ['الدور', period, 's'],
    ['التردد', angularFrequency / (2 * Math.PI), 'Hz'],
    ['الطول', length, 'm'],
    ['الكتلة', mass, 'kg'],
    ['السعة', amplitude, isSpring ? 'm' : 'rad'],
    ['الطاقة الحركية', kinetic, 'J'],
    ['الطاقة الكامنة', potential, 'J'],
    ['الطاقة الكلية', Number.isFinite(totalEnergy) ? totalEnergy : kinetic + potential, 'J'],
  ];
  return rows.filter(([, value]) => Number.isFinite(value));
}

export function createLiveGraphs(root) {
  if (!(root instanceof HTMLElement)) throw new TypeError('Live graph root must be an HTML element.');

  const timeCanvas = root.querySelector('[data-live-graph="time"]');
  const phaseCanvas = root.querySelector('[data-live-graph="phase"]');
  const summary = root.querySelector('#live-graph-summary');
  const modeLabel = root.querySelector('#live-graph-mode');
  const measurements = root.querySelector('#live-measurements');
  const timeContext = timeCanvas?.getContext('2d');
  const phaseContext = phaseCanvas?.getContext('2d');
  if (!timeCanvas || !phaseCanvas || !timeContext || !phaseContext || !summary || !modeLabel) {
    throw new Error('The live graph elements or canvas contexts are unavailable.');
  }

  let currentMode = null;
  let points = [];

  function prepareCanvas(canvas, context) {
    const width = Math.max(220, Math.round(canvas.getBoundingClientRect().width));
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(GRAPH_HEIGHT * pixelRatio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    canvas.style.height = `${GRAPH_HEIGHT}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, GRAPH_HEIGHT);
    return width;
  }

  function drawAxes(context, width, labels, range, colors) {
    const plot = { left: 48, right: width - 12, top: 14, bottom: GRAPH_HEIGHT - 30 };
    const y = (value) => plot.bottom - ((value + range) / (range * 2)) * (plot.bottom - plot.top);
    context.font = '11px Cairo, Arial, sans-serif';
    context.textAlign = 'right';
    context.textBaseline = 'middle';
    for (let index = 0; index <= 4; index += 1) {
      const value = range - index * range / 2;
      const yPosition = y(value);
      context.strokeStyle = colors.grid;
      context.beginPath();
      context.moveTo(plot.left, yPosition);
      context.lineTo(plot.right, yPosition);
      context.stroke();
      context.fillStyle = colors.text;
      context.fillText(`${value.toPrecision(2)}`, plot.left - 7, yPosition);
    }
    context.strokeStyle = colors.axis;
    context.beginPath();
    context.moveTo(plot.left, plot.top);
    context.lineTo(plot.left, plot.bottom);
    context.lineTo(plot.right, plot.bottom);
    context.stroke();
    context.textAlign = 'left';
    context.fillStyle = colors.text;
    context.fillText(labels.y, 4, plot.top + 6);
    context.textAlign = 'right';
    context.fillText(labels.x, plot.right, GRAPH_HEIGHT - 10);
    return { plot, y };
  }

  function colors() {
    const style = getComputedStyle(root);
    return {
      axis: style.getPropertyValue('--graph-axis').trim() || 'rgba(255,255,255,.55)',
      grid: style.getPropertyValue('--graph-grid').trim() || 'rgba(255,255,255,.12)',
      text: style.getPropertyValue('--graph-text').trim() || '#cbd5e1',
      line: style.getPropertyValue('--graph-primary').trim() || '#67e8c1',
      marker: style.getPropertyValue('--graph-cursor').trim() || '#fbbf24',
    };
  }

  function draw() {
    if (points.length === 0) return;
    const mode = points.at(-1).mode;
    const isSpring = mode === 'spring';
    const labels = isSpring
      ? { x: 't (s)', y: 'x̄ (m)', position: 'x̄ (m)', velocity: 'v̄ (m/s)' }
      : { x: 't (s)', y: 'θ (rad)', position: 'θ (rad)', velocity: 'ω (rad/s)' };
    const palette = colors();
    const latest = points.at(-1);
    const firstTime = Math.max(0, latest.time - HISTORY_SECONDS);
    const timeRange = Math.max(0.01, latest.time - firstTime);
    const positionRange = Math.max(0.01, ...points.map(({ position }) => Math.abs(position))) * 1.15;
    const velocityRange = Math.max(0.01, ...points.map(({ velocity }) => Math.abs(velocity))) * 1.15;
    const timeWidth = prepareCanvas(timeCanvas, timeContext);
    const timeAxes = drawAxes(timeContext, timeWidth, { x: labels.x, y: labels.y }, positionRange, palette);
    const timeX = (value) => timeAxes.plot.left
      + ((value - firstTime) / timeRange) * (timeAxes.plot.right - timeAxes.plot.left);
    timeCanvas.setAttribute('aria-label', `${labels.y} بدلالة الزمن، ${MODE_TITLES[mode]}`);
    timeContext.beginPath();
    points.forEach((point, index) => {
      const x = timeX(point.time);
      const y = timeAxes.y(point.position);
      if (index === 0) timeContext.moveTo(x, y);
      else timeContext.lineTo(x, y);
    });
    timeContext.strokeStyle = palette.line;
    timeContext.lineWidth = 2.2;
    timeContext.stroke();
    timeContext.beginPath();
    timeContext.arc(timeX(latest.time), timeAxes.y(latest.position), 4, 0, 2 * Math.PI);
    timeContext.fillStyle = palette.marker;
    timeContext.fill();

    const phaseWidth = prepareCanvas(phaseCanvas, phaseContext);
    const phaseAxes = drawAxes(
      phaseContext,
      phaseWidth,
      { x: labels.position, y: labels.velocity },
      velocityRange,
      palette,
    );
    const phaseX = (value) => phaseAxes.plot.left
      + ((value + positionRange) / (positionRange * 2)) * (phaseAxes.plot.right - phaseAxes.plot.left);
    const phaseY = (value) => phaseAxes.plot.bottom
      - ((value + velocityRange) / (velocityRange * 2)) * (phaseAxes.plot.bottom - phaseAxes.plot.top);
    phaseCanvas.setAttribute('aria-label', `مخطط الطور ${labels.position} مقابل ${labels.velocity}، ${MODE_TITLES[mode]}`);
    phaseContext.beginPath();
    points.forEach((point, index) => {
      const x = phaseX(point.position);
      const y = phaseY(point.velocity);
      if (index === 0) phaseContext.moveTo(x, y);
      else phaseContext.lineTo(x, y);
    });
    phaseContext.strokeStyle = palette.line;
    phaseContext.lineWidth = 2.2;
    phaseContext.stroke();
    phaseContext.beginPath();
    phaseContext.arc(phaseX(latest.position), phaseY(latest.velocity), 4, 0, 2 * Math.PI);
    phaseContext.fillStyle = palette.marker;
    phaseContext.fill();
    summary.textContent = `${isSpring ? 'x̄' : 'θ'} = ${latest.position.toFixed(3)} ${isSpring ? 'm' : 'rad'} · ${isSpring ? 'v̄' : 'ω'} = ${latest.velocity.toFixed(3)} ${isSpring ? 'm/s' : 'rad/s'}`;
  }

  function update(mode, stats, time, params = {}) {
    const sample = liveGraphSample(mode, stats, time);
    if (!sample) return;
    if (mode !== currentMode || (points.length && time < points.at(-1).time)) {
      currentMode = mode;
      points = [];
    }
    const previous = points.at(-1);
    if (previous && time - previous.time < MIN_SAMPLE_INTERVAL) {
      if (Math.abs(time - previous.time) < 1e-6) points[points.length - 1] = sample;
      else return;
    } else {
      points.push(sample);
      while (points.length > MAX_SAMPLES || points.length > 1 && time - points[0].time > HISTORY_SECONDS) {
        points.shift();
      }
    }
    modeLabel.textContent = MODE_TITLES[mode];
    if (measurements) {
      const fragment = document.createDocumentFragment();
      liveGraphMeasurements(mode, stats, time, params).forEach(([label, value, unit]) => {
        const row = document.createElement('div');
        const name = document.createElement('dt');
        const reading = document.createElement('dd');
        name.textContent = label;
        reading.dir = 'ltr';
        reading.textContent = `${Number(value).toLocaleString('ar', { maximumFractionDigits: 3 })} ${unit}`;
        row.append(name, reading);
        fragment.append(row);
      });
      measurements.replaceChildren(fragment);
    }
    draw();
  }

  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(draw);
  observer?.observe(root);
  return { update };
}
