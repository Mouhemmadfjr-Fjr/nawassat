import { springTable } from './physics.js';
import Chart from 'chart.js/auto';

const CHARTS = [
  { id: 'x', label: 'x̄(t)' },
  { id: 'v', label: 'v̄(t)' },
  { id: 'a', label: 'ā(t)' },
  { id: 'energy-time', label: 'الطاقة بدلالة t' },
  { id: 'energy-position', label: 'الطاقة بدلالة x̄' },
];

const TABLE_ROWS = [
  { key: 'x', label: 'x̄', unit: 'm', symbol: 'Xₘₐₓ' },
  { key: 'v', label: 'v̄', unit: 'm/s', symbol: 'ω₀Xₘₐₓ' },
  { key: 'a', label: 'ā', unit: 'm/s²', symbol: 'ω₀²Xₘₐₓ' },
];

const QUARTER_LABELS = ['0', 'T₀/4', 'T₀/2', '3T₀/4', 'T₀', '5T₀/4', '3T₀/2', '7T₀/4', '2T₀'];

function formatNumber(value) {
  if (!Number.isFinite(value)) return '—';
  return Math.abs(value) < 0.0001 && value !== 0 ? value.toExponential(2) : value.toFixed(4);
}

function exactNumber(value) {
  return Number(value.toPrecision(12)).toString();
}

function formatTableValue(value, unitScale, symbol, unit) {
  const ratio = value / unitScale;
  if (Math.abs(ratio) <= 1e-9) return '0';
  if (Math.abs(Math.abs(ratio) - 1) <= 1e-9) {
    return `${ratio < 0 ? '−' : '+'}${symbol}`;
  }
  return `${formatNumber(value)} ${unit}`;
}

function chartValues(chartId, spring, state, time) {
  const { m, k, Xmax, phi } = spring.params;
  const omega0 = Math.sqrt(k / m);
  const phase = omega0 * time + phi;
  const totalEnergy = 0.5 * k * Xmax ** 2;
  const displacement = Xmax * Math.cos(phase);
  const kinetic = totalEnergy * Math.sin(phase) ** 2;
  const potential = totalEnergy * Math.cos(phase) ** 2;
  const values = {
    x: displacement,
    v: -omega0 * Xmax * Math.sin(phase),
    a: -(omega0 ** 2) * displacement,
    'energy-time': { kinetic, potential, total: totalEnergy },
    'energy-position': {
      kinetic: 0.5 * k * (Xmax ** 2 - state.x ** 2),
      potential: 0.5 * k * state.x ** 2,
      total: totalEnergy,
    },
  };
  return values[chartId];
}

export function createSpringGraphs(root, spring) {
  if (!(root instanceof HTMLElement)) throw new TypeError('Spring graph root must be an HTML element.');

  root.innerHTML = `
    <div class="spring-graph-tabs" role="tablist" aria-label="رسوم النواس المرن">
      ${CHARTS.map(({ id, label }, index) => `
        <button id="spring-tab-${id}" type="button" role="tab" aria-selected="${index === 0}"
          aria-controls="spring-chart-panel" data-chart="${id}">${label}</button>`).join('')}
    </div>
    <div id="spring-chart-panel" role="tabpanel" aria-labelledby="spring-tab-x">
      <canvas class="spring-chart-canvas" aria-label="الرسم البياني المختار للنواس المرن"></canvas>
      <output class="spring-chart-tooltip" aria-live="polite"></output>
    </div>
    <div class="chartjs-wrap">
      <canvas id="spring-chartjs-canvas" aria-label="منحنى نواس مرن بتقنية Chart.js"></canvas>
    </div>
    <div class="spring-table-wrap">
      <table class="spring-table">
        <caption>جدول القيم عند t = kT₀/4</caption>
        <thead><tr><th scope="col">k</th>${QUARTER_LABELS.map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>
        <tbody></tbody>
      </table>
    </div>`;

  const buttons = [...root.querySelectorAll('[data-chart]')];
  const canvas = root.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create a canvas context for spring graphs.');
  const chartCanvas = root.querySelector('#spring-chartjs-canvas');
  const chartTheme = () => {
    const style = getComputedStyle(root);
    return {
      primary: style.getPropertyValue('--graph-primary').trim() || '#c5a880',
      fill: style.getPropertyValue('--graph-fill').trim() || 'rgba(197,168,128,.12)',
      axis: style.getPropertyValue('--graph-axis').trim() || '#a7a7a7',
      grid: style.getPropertyValue('--graph-grid').trim() || 'rgba(255,255,255,.08)',
      text: style.getPropertyValue('--graph-text').trim() || '#a7a7a7',
    };
  };
  const initialChartTheme = chartTheme();
  const chart = new Chart(chartCanvas, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'x̄(t)',
        data: [],
        borderColor: initialChartTheme.primary,
        backgroundColor: initialChartTheme.fill,
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.28,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 180 },
      plugins: {
        legend: { labels: { color: initialChartTheme.text, font: { family: 'Cairo' } } },
      },
      scales: {
        x: { ticks: { color: initialChartTheme.axis }, grid: { color: initialChartTheme.grid } },
        y: { ticks: { color: initialChartTheme.axis }, grid: { color: initialChartTheme.grid } },
      },
    },
  });
  window.addEventListener('appearancechange', () => {
    const nextTheme = chartTheme();
    chart.data.datasets[0].borderColor = nextTheme.primary;
    chart.data.datasets[0].backgroundColor = nextTheme.fill;
    chart.options.plugins.legend.labels.color = nextTheme.text;
    Object.values(chart.options.scales).forEach((scale) => {
      scale.ticks.color = nextTheme.axis;
      scale.grid.color = nextTheme.grid;
    });
    chart.update('none');
  });
  const tooltip = root.querySelector('.spring-chart-tooltip');
  const tableBody = root.querySelector('tbody');
  const chartPanel = root.querySelector('[role="tabpanel"]');
  let selectedChart = 'x';
  let currentState = spring.stats();
  let time = spring.time;
  let plotBounds;

  function setChart(chartId) {
    selectedChart = chartId;
    buttons.forEach((button) => {
      const selected = button.dataset.chart === chartId;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    chartPanel.setAttribute('aria-labelledby', `spring-tab-${chartId}`);
    draw();
  }

  function colors() {
    const style = getComputedStyle(root);
    return {
      axis: style.getPropertyValue('--graph-axis').trim(),
      grid: style.getPropertyValue('--graph-grid').trim(),
      text: style.getPropertyValue('--graph-text').trim(),
      primary: style.getPropertyValue('--graph-primary').trim(),
      secondary: style.getPropertyValue('--graph-secondary').trim(),
      reference: style.getPropertyValue('--graph-reference').trim(),
      cursor: style.getPropertyValue('--graph-cursor').trim(),
    };
  }

  function drawTable() {
    const { m, k, Xmax } = spring.params;
    const omega0 = Math.sqrt(k / m);
    const table = springTable({ ...spring.params });
    const column = Math.round(((time % (2 * currentState.T0)) + 2 * currentState.T0) % (2 * currentState.T0)
      / (currentState.T0 / 4)) % table.length;
    tableBody.innerHTML = TABLE_ROWS.map((row) => `
      <tr>
        <th scope="row">${row.label}</th>
        ${table.map((entry, index) => `
          <td${index === column ? ' class="current-column" aria-current="time"' : ''}>
            ${formatTableValue(entry[row.key], row.key === 'x' ? Xmax
    : row.key === 'v' ? omega0 * Xmax : omega0 ** 2 * Xmax, row.symbol, row.unit)}
          </td>`).join('')}
      </tr>`).join('');
  }

  function draw() {
    const width = Math.max(160, Math.round(canvas.getBoundingClientRect().width));
    const height = 220;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      canvas.style.height = `${height}px`;
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    const colorsNow = colors();
    const left = 55;
    const right = width - 12;
    const top = 16;
    const bottom = height - 34;
    const plotWidth = right - left;
    const plotHeight = bottom - top;
    plotBounds = { left, right, top, bottom, plotWidth, plotHeight };
    const { m, k, Xmax, phi } = spring.params;
    const omega0 = Math.sqrt(k / m);
    const totalEnergy = 0.5 * k * Xmax ** 2;
    const timeWindow = 2 * currentState.T0;
    const displayedTime = ((time % timeWindow) + timeWindow) % timeWindow;
    const isEnergy = selectedChart.startsWith('energy-');
    const positionChart = selectedChart === 'energy-position';
    const xMin = positionChart ? -Xmax : 0;
    const xMax = positionChart ? Xmax : timeWindow;
    const yMin = isEnergy ? 0 : -1.15;
    const yMax = isEnergy ? 1.15 : 1.15;
    const xToCanvas = (value) => left + ((value - xMin) / (xMax - xMin)) * plotWidth;
    const yToCanvas = (value) => bottom - ((value - yMin) / (yMax - yMin)) * plotHeight;

    context.lineWidth = 1;
    context.font = '11px Cairo, Arial, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.strokeStyle = colorsNow.grid;
    context.fillStyle = colorsNow.text;
    const yTicks = isEnergy ? [0, 0.5, 1] : [-1, 0, 1];
    yTicks.forEach((tick) => {
      const y = yToCanvas(isEnergy ? tick : tick);
      context.beginPath();
      context.moveTo(left, y);
      context.lineTo(right, y);
      context.stroke();
      context.fillText(
        isEnergy ? (tick === 0 ? '0' : `${tick === 1 ? '' : tick}E`) : (tick === 0 ? '0' : `${tick > 0 ? '+' : '−'}${selectedChart === 'x' ? 'Xₘₐₓ' : selectedChart === 'v' ? 'ω₀Xₘₐₓ' : 'ω₀²Xₘₐₓ'}`),
        left - 6,
        y,
      );
    });
    context.strokeStyle = colorsNow.axis;
    context.beginPath();
    context.moveTo(left, top);
    context.lineTo(left, bottom);
    context.lineTo(right, bottom);
    context.stroke();

    const timeTicks = selectedChart === 'energy-time'
      ? Array.from({ length: 5 }, (_, index) => index / 4 * timeWindow)
      : Array.from({ length: 9 }, (_, index) => index / 8 * timeWindow);
    const energyTicks = [
      -Xmax,
      -Xmax / Math.SQRT2,
      0,
      Xmax / Math.SQRT2,
      Xmax,
    ];
    const ticks = positionChart ? energyTicks : timeTicks;
    const tickLabels = positionChart
      ? ['−Xₘₐₓ', '−Xₘₐₓ/√2', '0', '+Xₘₐₓ/√2', '+Xₘₐₓ']
      : selectedChart === 'energy-time'
        ? ['0', 'T₀/2', 'T₀', '3T₀/2', '2T₀']
        : QUARTER_LABELS;
    ticks.forEach((tick, index) => {
      const x = xToCanvas(tick);
      context.strokeStyle = colorsNow.grid;
      context.beginPath();
      context.moveTo(x, top);
      context.lineTo(x, bottom);
      context.stroke();
      context.fillStyle = colorsNow.text;
      context.fillText(tickLabels[index], x, bottom + 17);
    });

    const series = isEnergy
      ? [
        { key: 'potential', color: colorsNow.primary },
        { key: 'kinetic', color: colorsNow.secondary },
        { key: 'total', color: colorsNow.reference },
      ]
      : [{ key: selectedChart, color: colorsNow.primary }];
    const valueAt = (key, timeValue, positionValue) => {
      if (positionChart) {
        const x = positionValue;
        if (key === 'potential') return 0.5 * k * x ** 2 / totalEnergy;
        if (key === 'kinetic') return 0.5 * k * (Xmax ** 2 - x ** 2) / totalEnergy;
        return 1;
      }
      const phase = omega0 * timeValue + phi;
      if (selectedChart === 'energy-time') {
        if (key === 'potential') return Math.cos(phase) ** 2;
        if (key === 'kinetic') return Math.sin(phase) ** 2;
        return 1;
      }
      if (selectedChart === 'x') return Math.cos(phase);
      if (selectedChart === 'v') return -Math.sin(phase);
      return -Math.cos(phase);
    };

    series.forEach(({ key, color }) => {
      context.beginPath();
      context.lineWidth = key === 'total' ? 1.5 : 2.2;
      context.strokeStyle = color;
      const samples = 240;
      for (let index = 0; index <= samples; index += 1) {
        const progress = index / samples;
        const timeValue = progress * timeWindow;
        const positionValue = -Xmax + 2 * Xmax * progress;
        const xValue = positionChart ? positionValue : timeValue;
        const rawValue = valueAt(key, timeValue, positionValue);
        const yValue = isEnergy ? rawValue : rawValue;
        const x = xToCanvas(xValue);
        const y = yToCanvas(yValue);
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    });

    const markerValues = chartValues(selectedChart, spring, currentState, time);
    const markerDescription = selectedChart === 'x'
      ? `x̄(t) = ${exactNumber(currentState.x)} m`
      : selectedChart === 'v'
        ? `v̄(t) = ${exactNumber(currentState.v)} m/s`
        : selectedChart === 'a'
          ? `ā(t) = ${exactNumber(currentState.a)} m/s²`
          : `Eₚ = ${exactNumber(currentState.Ep)} J; Eₖ = ${exactNumber(currentState.Ek)} J; E = ${exactNumber(currentState.E)} J`;
    canvas.setAttribute('aria-label', `${markerDescription}; t = ${exactNumber(displayedTime)} s`);
    if (positionChart) {
      const markerX = xToCanvas(currentState.x);
      context.setLineDash([3, 3]);
      context.strokeStyle = colorsNow.cursor;
      context.beginPath();
      context.moveTo(markerX, top);
      context.lineTo(markerX, bottom);
      context.stroke();
      context.setLineDash([]);
      [
        { key: 'potential', value: markerValues.potential / totalEnergy, color: colorsNow.primary },
        { key: 'kinetic', value: markerValues.kinetic / totalEnergy, color: colorsNow.secondary },
        { key: 'total', value: 1, color: colorsNow.reference },
      ].forEach(({ value, color }) => {
        context.beginPath();
        context.fillStyle = color;
        context.arc(markerX, yToCanvas(value), 4, 0, 2 * Math.PI);
        context.fill();
      });
    } else {
      const normalizedValue = selectedChart === 'energy-time'
        ? 0
        : selectedChart === 'x'
          ? currentState.x / Xmax
          : selectedChart === 'v'
            ? currentState.v / (omega0 * Xmax)
            : currentState.a / (omega0 ** 2 * Xmax);
      const markerX = xToCanvas(displayedTime);
      const markerY = selectedChart === 'energy-time'
        ? top
        : yToCanvas(normalizedValue);
      if (selectedChart === 'energy-time') {
        [
          { value: markerValues.potential / totalEnergy, color: colorsNow.primary },
          { value: markerValues.kinetic / totalEnergy, color: colorsNow.secondary },
          { value: 1, color: colorsNow.reference },
        ].forEach(({ value, color }) => {
          context.beginPath();
          context.fillStyle = color;
          context.arc(markerX, yToCanvas(value), 4, 0, 2 * Math.PI);
          context.fill();
        });
      } else {
        context.beginPath();
        context.fillStyle = colorsNow.cursor;
        context.arc(markerX, markerY, 4, 0, 2 * Math.PI);
        context.fill();
      }
    }

    context.textAlign = 'left';
    context.fillStyle = colorsNow.primary;
    context.fillText(isEnergy ? 'Eₚ' : selectedChart === 'x' ? 'x̄' : selectedChart === 'v' ? 'v̄' : 'ā', left, 10);
    if (isEnergy) {
      context.fillStyle = colorsNow.secondary;
      context.fillText('Eₖ', left + 30, 10);
      context.fillStyle = colorsNow.reference;
      context.fillText('E', left + 58, 10);
    }
  }

  function updateTooltip(event) {
    if (!plotBounds) return;
    const rectangle = canvas.getBoundingClientRect();
    const pointerX = event.clientX - rectangle.left;
    const isPosition = selectedChart === 'energy-position';
    const xValue = Math.max(0, Math.min(1, (pointerX - plotBounds.left) / plotBounds.plotWidth));
    const { Xmax } = spring.params;
    if (isPosition) {
      const x = -Xmax + 2 * Xmax * xValue;
      const potential = 0.5 * spring.params.k * x ** 2;
      const kinetic = 0.5 * spring.params.k * (Xmax ** 2 - x ** 2);
      const total = 0.5 * spring.params.k * Xmax ** 2;
      tooltip.textContent = `x̄ = ${formatNumber(x)} m · Eₚ = ${formatNumber(potential)} J · Eₖ = ${formatNumber(kinetic)} J · E = ${formatNumber(total)} J`;
      return;
    }
    const timeValue = xValue * 2 * currentState.T0;
    const values = chartValues(selectedChart, spring, currentState, timeValue);
    const text = typeof values === 'number'
      ? `${selectedChart}(t) عند t = ${formatNumber(timeValue)} s: ${formatNumber(values)}`
      : `t = ${formatNumber(timeValue)} s · Eₚ = ${formatNumber(values.potential)} J · Eₖ = ${formatNumber(values.kinetic)} J · E = ${formatNumber(values.total)} J`;
    tooltip.textContent = text;
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => setChart(button.dataset.chart));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0
        : event.key === 'End' ? buttons.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next].focus();
      setChart(buttons[next].dataset.chart);
    });
  });
  canvas.addEventListener('pointermove', updateTooltip);
  canvas.addEventListener('pointerleave', () => {
    tooltip.textContent = '';
  });
  const resizeObserver = new ResizeObserver(draw);
  resizeObserver.observe(root);

  function refresh() {
    currentState = spring.stats();
    time = spring.time;
    drawTable();
    draw();
    const { m, k, Xmax, phi } = spring.params;
    const omega0 = Math.sqrt(k / m);
    const timeWindow = 2 * currentState.T0;
    const samples = 72;
    const labels = [];
    const data = [];
    for (let index = 0; index <= samples; index += 1) {
      const t = timeWindow * index / samples;
      labels.push(t.toFixed(2));
      data.push(Xmax * Math.cos(omega0 * t + phi));
    }
    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.update('none');
  }

  refresh();
  return { refresh };
}
