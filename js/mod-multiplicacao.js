/**
 * mod-multiplicacao.js — Módulo 3: Retângulo de Multiplicação (Bilíngue Matben)
 * Grade interativa 1x1 a 10x10 (sliders, clique e arraste de canto com Pointer Events),
 * ferramenta "Cortar Retângulo" (propriedade distributiva) e 3 desafios guiados.
 */
(function () {
  'use strict';

  const MODULE_ID = 'multiplicacao';
  const GRID_SIZE = 10;
  const t = (key, params) => window.MatbenI18n.t(key, params);

  const CHALLENGES = [
    {
      id: 1,
      instructionKey: 'mult.c1',
      initial: { rows: 2, cols: 2, splitEnabled: false, splitAt: 1 },
      check: (s) => s.rows === 4 && s.cols === 6,
      hint: (s) => t('mult.hint1', { rows: s.rows, cols: s.cols, area: s.rows * s.cols }),
      successKey: 'mult.success1'
    },
    {
      id: 2,
      instructionKey: 'mult.c2',
      initial: { rows: 6, cols: 7, splitEnabled: false, splitAt: 3 },
      check: (s) => s.rows === 6 && s.cols === 7 && s.splitEnabled && (s.splitAt === 5 || s.splitAt === 2),
      hint: (s) => {
        if (s.rows !== 6 || s.cols !== 7) return t('mult.hint2Dims', { rows: s.rows, cols: s.cols });
        if (!s.splitEnabled) return t('mult.hint2Split');
        return t('mult.hint2Pos', { a: s.splitAt, b: s.cols - s.splitAt });
      },
      successKey: 'mult.success2'
    },
    {
      id: 3,
      instructionKey: 'mult.c3',
      initial: { rows: 6, cols: 6, splitEnabled: false, splitAt: 3 },
      check: (s) => s.rows * s.cols === 36 && s.rows !== 6,
      hint: (s) => {
        const area = s.rows * s.cols;
        if (s.rows === 6 && s.cols === 6) return t('mult.hint3Same');
        if (area < 36) return t('mult.hint3Less', { area, rows: s.rows, cols: s.cols, diff: 36 - area });
        return t('mult.hint3More', { area, rows: s.rows, cols: s.cols, diff: area - 36 });
      },
      successKey: 'mult.success3'
    }
  ];

  const state = {
    rows: 4,
    cols: 5,
    splitEnabled: false,
    splitAt: 2,
    activeChallenge: null
  };

  const headerContainer = document.getElementById('module-header');
  const challengeContainer = document.getElementById('challenge-container');
  const eqMain = document.getElementById('mult-eq-main');
  const eqSub = document.getElementById('mult-eq-sub');
  const axisTop = document.getElementById('axis-top');
  const axisLeft = document.getElementById('axis-left');
  const gridEl = document.getElementById('mult-grid');
  const resizeHandle = document.getElementById('resize-handle');
  const sliderRows = document.getElementById('slider-rows');
  const sliderCols = document.getElementById('slider-cols');
  const valRows = document.getElementById('val-rows');
  const valCols = document.getElementById('val-cols');
  const btnRowsDec = document.getElementById('btn-rows-dec');
  const btnRowsInc = document.getElementById('btn-rows-inc');
  const btnColsDec = document.getElementById('btn-cols-dec');
  const btnColsInc = document.getElementById('btn-cols-inc');
  const btnToggleSplit = document.getElementById('btn-toggle-split');
  const splitBtnLabel = document.getElementById('split-btn-label');
  const btnSwapDims = document.getElementById('btn-swap-dims');
  const splitPanel = document.getElementById('split-slider-panel');
  const sliderSplit = document.getElementById('slider-split');
  const valSplit = document.getElementById('val-split');
  const btnSplitDec = document.getElementById('btn-split-dec');
  const btnSplitInc = document.getElementById('btn-split-inc');
  const chipPartA = document.getElementById('chip-part-a');
  const chipPartB = document.getElementById('chip-part-b');

  const cells = [];
  const topLabels = [];
  const leftLabels = [];

  let headerApi = null;
  let challengeCtrl = null;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function buildGridDOM() {
    axisTop.innerHTML = '';
    axisLeft.innerHTML = '';
    gridEl.innerHTML = '';

    for (let i = 1; i <= GRID_SIZE; i++) {
      const top = document.createElement('span');
      top.className = 'axis-label';
      top.textContent = String(i);
      axisTop.appendChild(top);
      topLabels.push(top);

      const left = document.createElement('span');
      left.className = 'axis-label';
      left.textContent = String(i);
      axisLeft.appendChild(left);
      leftLabels.push(left);
    }

    for (let r = 1; r <= GRID_SIZE; r++) {
      for (let c = 1; c <= GRID_SIZE; c++) {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        cell.addEventListener('pointerdown', (e) => {
          if (e.target === resizeHandle) return;
          setDimensions(r, c);
        });
        gridEl.appendChild(cell);
        cells.push(cell);
      }
    }
  }

  function normalizeSplit() {
    if (state.cols < 2) {
      state.splitEnabled = false;
      state.splitAt = 1;
    } else {
      state.splitAt = clamp(state.splitAt, 1, state.cols - 1);
    }
  }

  function setDimensions(rows, cols) {
    state.rows = clamp(rows, 1, GRID_SIZE);
    state.cols = clamp(cols, 1, GRID_SIZE);
    normalizeSplit();
    render();
    evaluateChallenge();
  }

  function setSplitAt(splitCol) {
    if (state.cols < 2) return;
    state.splitAt = clamp(splitCol, 1, state.cols - 1);
    render();
    evaluateChallenge();
  }

  function toggleSplit() {
    if (state.cols < 2) {
      challengeCtrl.showHint(t('mult.hintNeed2Cols'));
      return;
    }
    state.splitEnabled = !state.splitEnabled;
    normalizeSplit();
    render();
    evaluateChallenge();
  }

  function evaluateChallenge() {
    const ch = state.activeChallenge;
    if (!ch) return;
    if (ch.check(state)) {
      challengeCtrl.markCurrentCompleted(t(ch.successKey));
    } else {
      challengeCtrl.showHint(ch.hint(state));
    }
  }

  function render() {
    normalizeSplit();
    const { rows, cols, splitEnabled, splitAt } = state;
    const total = rows * cols;

    topLabels.forEach((el, idx) => el.classList.toggle('is-active', idx + 1 === cols));
    leftLabels.forEach((el, idx) => el.classList.toggle('is-active', idx + 1 === rows));

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const r = Number(cell.dataset.row);
      const c = Number(cell.dataset.col);
      const inside = r <= rows && c <= cols;
      cell.classList.remove('is-part-a', 'is-part-b', 'is-split-edge');
      if (inside) {
        cell.classList.add(splitEnabled && c > splitAt ? 'is-part-b' : 'is-part-a');
        if (splitEnabled && c === splitAt) cell.classList.add('is-split-edge');
      }
    }

    const pctX = (cols / GRID_SIZE) * 100;
    const pctY = (rows / GRID_SIZE) * 100;
    resizeHandle.style.left = `calc(4px + (100% - 8px) * ${pctX / 100})`;
    resizeHandle.style.top = `calc(4px + (100% - 8px) * ${pctY / 100})`;

    if (splitEnabled && cols >= 2) {
      const leftCols = splitAt;
      const rightCols = cols - splitAt;
      const areaA = rows * leftCols;
      const areaB = rows * rightCols;

      eqMain.innerHTML =
        `${rows} × ${cols} = ` +
        `<span class="eq-part-a">(${rows} × ${leftCols})</span> + ` +
        `<span class="eq-part-b">(${rows} × ${rightCols})</span> = ` +
        `<span class="eq-part-a">${areaA}</span> + ` +
        `<span class="eq-part-b">${areaB}</span> = ${total}`;
      eqSub.textContent = t('mult.subSplit', { cols, a: leftCols, b: rightCols });
      chipPartA.textContent = `${rows} × ${leftCols} = ${areaA}`;
      chipPartB.textContent = `${rows} × ${rightCols} = ${areaB}`;
      valSplit.textContent = `${leftCols} + ${rightCols}`;
    } else {
      eqMain.textContent = `${rows} × ${cols} = ${total}`;
      eqSub.textContent = t('mult.subNormal', { rows, cols });
    }

    gridEl.setAttribute('aria-label', t('mult.gridAria', { rows, cols, total }));

    sliderRows.value = String(rows);
    sliderCols.value = String(cols);
    valRows.textContent = String(rows);
    valCols.textContent = String(cols);

    btnRowsDec.disabled = rows <= 1;
    btnRowsInc.disabled = rows >= GRID_SIZE;
    btnColsDec.disabled = cols <= 1;
    btnColsInc.disabled = cols >= GRID_SIZE;

    btnToggleSplit.setAttribute('aria-pressed', String(splitEnabled));
    splitBtnLabel.textContent = splitEnabled ? t('mult.joinBtn') : t('mult.splitBtn');
    btnToggleSplit.classList.toggle('btn-primary', !splitEnabled);
    btnToggleSplit.classList.toggle('btn-secondary', splitEnabled);

    splitPanel.hidden = !splitEnabled;
    if (splitEnabled && cols >= 2) {
      sliderSplit.max = String(cols - 1);
      sliderSplit.value = String(splitAt);
      btnSplitDec.disabled = splitAt <= 1;
      btnSplitInc.disabled = splitAt >= cols - 1;
    }
  }

  function setupResizeDrag() {
    let dragging = false;
    let pointerId = null;

    function updateFromPoint(clientX, clientY) {
      const rect = gridEl.getBoundingClientRect();
      const relX = clamp((clientX - rect.left) / rect.width, 0.05, 1);
      const relY = clamp((clientY - rect.top) / rect.height, 0.05, 1);
      const newCols = clamp(Math.ceil(relX * GRID_SIZE), 1, GRID_SIZE);
      const newRows = clamp(Math.ceil(relY * GRID_SIZE), 1, GRID_SIZE);
      if (newRows !== state.rows || newCols !== state.cols) {
        setDimensions(newRows, newCols);
      }
    }

    resizeHandle.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.stopPropagation();
      dragging = true;
      pointerId = e.pointerId;
      try { resizeHandle.setPointerCapture(e.pointerId); } catch (_) {}
    });

    resizeHandle.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      updateFromPoint(e.clientX, e.clientY);
    });

    function endDrag(e) {
      if (e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
    }

    resizeHandle.addEventListener('pointerup', endDrag);
    resizeHandle.addEventListener('pointercancel', endDrag);
  }

  buildGridDOM();
  setupResizeDrag();

  headerApi = window.MatbenUI.renderModuleHeader(headerContainer, {
    moduleId: MODULE_ID,
    titleKey: 'mult.title',
    subtitleKey: 'mult.subtitle'
  });

  challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: challengeContainer,
    freeInstructionKey: 'mult.freeInstruction',
    challenges: CHALLENGES,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      state.activeChallenge = activeChallenge;
      if (activeChallenge) {
        Object.assign(state, activeChallenge.initial);
      } else {
        state.rows = 4;
        state.cols = 5;
        state.splitEnabled = false;
        state.splitAt = 2;
      }
      render();
    }
  });

  sliderRows.addEventListener('input', () => setDimensions(Number(sliderRows.value), state.cols));
  sliderCols.addEventListener('input', () => setDimensions(state.rows, Number(sliderCols.value)));
  btnRowsDec.addEventListener('click', () => setDimensions(state.rows - 1, state.cols));
  btnRowsInc.addEventListener('click', () => setDimensions(state.rows + 1, state.cols));
  btnColsDec.addEventListener('click', () => setDimensions(state.rows, state.cols - 1));
  btnColsInc.addEventListener('click', () => setDimensions(state.rows, state.cols + 1));
  btnToggleSplit.addEventListener('click', toggleSplit);
  btnSwapDims.addEventListener('click', () => setDimensions(state.cols, state.rows));
  sliderSplit.addEventListener('input', () => setSplitAt(Number(sliderSplit.value)));
  btnSplitDec.addEventListener('click', () => setSplitAt(state.splitAt - 1));
  btnSplitInc.addEventListener('click', () => setSplitAt(state.splitAt + 1));

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
