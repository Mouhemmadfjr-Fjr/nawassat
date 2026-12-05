import labels from './i18n/ar.json';
import { checkAnswer, createProgressStore, starsForAttempts } from './level-manager.js';

function formatNumber(value) {
  return Number(value).toLocaleString('ar', { maximumFractionDigits: 3 });
}

export function mountGameUI({ levels, pendulums, ui, app = document.querySelector('#app') }) {
  if (!app) throw new Error('The game interface requires the application root.');
  const progress = createProgressStore(levels, window.localStorage);
  const root = document.createElement('section');
  root.className = 'game-panel';
  root.setAttribute('aria-labelledby', 'game-title');
  const content = app.querySelector('#below-stage-blocks') ?? app.querySelector('.layout');
  if (!content?.parentElement) throw new Error('The game interface could not find a mount location.');
  content.parentElement.insertBefore(root, content);

  let activeLevel = levels[0];
  let questionIndex = 0;
  let attempts = 0;
  let selectedAnswer = null;
  let numericAnswer = '';
  let timerStartedAt = null;
  let timerInterval = null;
  let timerValue = null;
  let feedback = null;
  let levelComplete = false;

  function stopTimer() {
    if (timerInterval !== null) window.clearInterval(timerInterval);
    timerInterval = null;
    timerStartedAt = null;
  }

  function chooseLevel(level) {
    if (!progress.isUnlocked(level)) return;
    stopTimer();
    activeLevel = level;
    questionIndex = 0;
    attempts = 0;
    selectedAnswer = null;
    numericAnswer = '';
    timerValue = null;
    feedback = null;
    levelComplete = false;
    ui.setMode(level.pendulumId);
    render();
  }

  function renderLevelList() {
    const state = progress.getState();
    return `<nav class="game-level-list" aria-label="${labels.selectLevel}">
      ${levels.map((level) => {
        const unlocked = progress.isUnlocked(level);
        const stars = state.stars[level.id] ?? 0;
        const selected = level.id === activeLevel.id;
        return `<button class="game-level-button${selected ? ' is-selected' : ''}" type="button"
          data-level-id="${level.id}" ${unlocked ? '' : 'disabled'}
          aria-current="${selected ? 'step' : 'false'}">
          <span>${level.title}</span>
          <small>${unlocked ? labels.unlocked : labels.locked} · ${labels.stars}: ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</small>
        </button>`;
      }).join('')}
    </nav>`;
  }

  function renderQuestion() {
    const question = activeLevel.questions[questionIndex];
    if (!question) return `<div class="game-complete" role="status">${labels.complete}</div>`;
    const isNumeric = question.type === 'numeric' || question.type === 'measure';
    const timerControl = question.type === 'measure'
      ? `<button class="game-timer-button" id="game-timer" type="button">${timerStartedAt === null ? labels.startTimer : labels.stopTimer}</button>
        <span class="game-timer-value" id="game-timer-value">${timerValue === null ? labels.timerReady : `${formatNumber(timerValue)} ${labels.seconds}`}</span>`
      : '';
    const answerControl = isNumeric
      ? `<label class="game-answer-label" for="game-answer">${question.type === 'measure' ? labels.seconds : question.unit ?? labels.seconds}
          <input id="game-answer" type="number" step="any" inputmode="decimal"
            placeholder="${labels.answerPlaceholder}" value="${numericAnswer}" />
        </label>${timerControl}`
      : `<div class="game-options" role="radiogroup" aria-label="${labels.question} ${questionIndex + 1}">
          ${question.options.map((option, index) => `<button class="game-option${selectedAnswer === index ? ' is-selected' : ''}"
            type="button" role="radio" aria-checked="${selectedAnswer === index}" data-option="${index}">${option}</button>`).join('')}
        </div>`;
    const questionFeedback = feedback
      ? `<div class="game-feedback ${feedback.correct ? 'is-correct' : 'is-incorrect'}" role="status">
          <strong>${feedback.correct ? labels.correct : labels.incorrect}</strong>
          <p>${feedback.correct ? question.explanation : question.hint ?? question.explanation}</p>
          ${feedback.correct && isNumeric && feedback.expected !== undefined
            ? `<small>${labels.expected ?? 'القيمة المرجعية'}: ${formatNumber(feedback.expected)} ${labels.seconds}</small>`
            : ''}
        </div>`
      : '';
    const nextButton = feedback?.correct
      ? `<button class="game-primary-button" id="game-next" type="button">${questionIndex + 1 === activeLevel.questions.length ? labels.complete : labels.nextQuestion}</button>`
      : `<button class="game-primary-button" id="game-check" type="button">${labels.check}</button>`;

    return `<div class="game-question-card">
      <div class="game-question-meta">${labels.question} ${questionIndex + 1} / ${activeLevel.questions.length}
        <span>${labels.attempts}: ${attempts}</span></div>
      <h3>${question.text}</h3>
      ${answerControl}
      ${questionFeedback}
      <div class="game-question-actions">${nextButton}</div>
    </div>`;
  }

  function render() {
    const state = progress.getState();
    const unlockedCount = levels.filter((level) => progress.isUnlocked(level)).length;
    root.innerHTML = `<div class="game-panel-header">
      <div><span class="game-eyebrow">${labels.title}</span><h2 id="game-title">${activeLevel.title}</h2>
        <p>${labels.intro}</p></div>
      <button class="game-reset-button" id="game-reset" type="button">${labels.reset}</button>
    </div>
    <div class="game-progress" role="status">${labels.level} ${activeLevel.order} / ${levels.length}
      <span>${unlockedCount} / ${levels.length} ${labels.unlocked}</span></div>
    ${renderLevelList()}
    ${levelComplete
      ? `<div class="game-complete" role="status"><strong>${activeLevel.order === levels.length ? labels.gameComplete : labels.complete}</strong>
          <p>${labels.reward}: ${'★'.repeat(state.stars[activeLevel.id] ?? 1)}</p>
          ${levels.find((level) => level.order === activeLevel.order + 1)
            ? `<button class="game-primary-button" id="game-next-level" type="button">${labels.nextLevel}</button>`
            : ''}
        </div>`
      : renderQuestion()}`;

    root.querySelectorAll('[data-level-id]').forEach((button) => {
      button.addEventListener('click', () => {
        const level = levels.find((candidate) => candidate.id === button.dataset.levelId);
        if (level) chooseLevel(level);
      });
    });
    root.querySelector('#game-reset').addEventListener('click', () => {
      if (!window.confirm(labels.confirmReset)) return;
      stopTimer();
      progress.reset();
      chooseLevel(levels[0]);
    });

    root.querySelector('#game-timer')?.addEventListener('click', (event) => {
      const readout = root.querySelector('#game-timer-value');
      if (timerStartedAt === null) {
        timerValue = null;
        timerStartedAt = performance.now();
        event.currentTarget.textContent = labels.stopTimer;
        timerInterval = window.setInterval(() => {
          readout.textContent = `${formatNumber((performance.now() - timerStartedAt) / 1000)} ${labels.seconds}`;
        }, 100);
      } else {
        timerValue = (performance.now() - timerStartedAt) / 1000;
        stopTimer();
        event.currentTarget.textContent = labels.startTimer;
        readout.textContent = `${formatNumber(timerValue)} ${labels.seconds}`;
        const input = root.querySelector('#game-answer');
        input.value = timerValue.toFixed(3);
        numericAnswer = input.value;
      }
    });
    root.querySelector('#game-answer')?.addEventListener('input', (event) => {
      numericAnswer = event.currentTarget.value;
    });

    root.querySelectorAll('[data-option]').forEach((button) => {
      button.addEventListener('click', () => {
        selectedAnswer = Number(button.dataset.option);
        render();
      });
    });
    root.querySelector('#game-check')?.addEventListener('click', submit);
    root.querySelector('#game-next')?.addEventListener('click', advanceQuestion);
    root.querySelector('#game-next-level')?.addEventListener('click', () => {
      const next = levels.find((level) => level.order === activeLevel.order + 1);
      if (next) chooseLevel(next);
    });
  }

  function submit() {
    const question = activeLevel.questions[questionIndex];
    let answer = selectedAnswer;
    if (question.type !== 'mcq') {
      numericAnswer = root.querySelector('#game-answer')?.value ?? numericAnswer;
      answer = numericAnswer;
    }
    attempts += 1;
    const result = checkAnswer(question, answer, activeLevel.pendulumId, pendulums[activeLevel.pendulumId].params);
    feedback = result;
    render();
  }

  function advanceQuestion() {
    if (!feedback?.correct) return;
    stopTimer();
    if (questionIndex + 1 < activeLevel.questions.length) {
      questionIndex += 1;
      selectedAnswer = null;
      numericAnswer = '';
      timerValue = null;
      feedback = null;
      render();
      return;
    }

    const awardedStars = starsForAttempts(attempts, activeLevel.questions.length);
    progress.complete(activeLevel, awardedStars);
    levelComplete = true;
    feedback = null;
    render();
  }

  chooseLevel(levels.find((level) => progress.isUnlocked(level)) ?? levels[0]);
  return {
    dispose() {
      stopTimer();
      root.remove();
    },
  };
}

export function mountMobileControls(container, movementKeys) {
  const pad = document.createElement('div');
  pad.className = 'voxel-mobile-pad';
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', labels.move);
  pad.innerHTML = `
    <button type="button" class="voxel-pad-up" data-key="w" aria-label="${labels.forward}">↑</button>
    <button type="button" class="voxel-pad-left" data-key="a" aria-label="${labels.left}">←</button>
    <button type="button" class="voxel-pad-down" data-key="s" aria-label="${labels.backward}">↓</button>
    <button type="button" class="voxel-pad-right" data-key="d" aria-label="${labels.right}">→</button>`;
  container.append(pad);

  const release = (event) => {
    const button = event.target.closest('[data-key]');
    if (button) movementKeys.delete(button.dataset.key);
  };
  pad.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('[data-key]');
    if (!button) return;
    movementKeys.add(button.dataset.key);
    button.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  pad.addEventListener('pointerup', release);
  pad.addEventListener('pointercancel', release);
  pad.addEventListener('lostpointercapture', release);
  return () => {
    movementKeys.clear();
    pad.remove();
  };
}
