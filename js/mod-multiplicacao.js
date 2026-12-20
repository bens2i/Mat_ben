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

  function makeDimsChallenge(id, level, tr, tc, initial, instructionKey, successKey) {
    return {
      id, level, instructionKey, successKey, initial,
      check: (s) => s.rows === tr && s.cols === tc,
      hint: (s) => t('mult.hintDims', { rows: s.rows, cols: s.cols, area: s.rows * s.cols, tr, tc })
    };
  }

  function makeSplitChallenge(id, level, tr, tc, a, b, initial, instructionKey, successKey) {
    return {
      id, level, instructionKey, successKey, initial,
      check: (s) => s.rows === tr && s.cols === tc && s.splitEnabled && (s.splitAt === a || s.splitAt === b),
      hint: (s) => {
        if (s.rows !== tr || s.cols !== tc) return t('mult.hintSplitDims', { rows: s.rows, cols: s.cols, tr, tc });
        if (!s.splitEnabled) return t('mult.hintSplitOn', { tc, a, b });
        return t('mult.hintSplitPos', { ca: s.splitAt, cb: s.cols - s.splitAt, a, b });
      }
    };
  }

  function makeAreaChallenge(id, level, target, forbidSide, requireSquare, initial, instructionKey, successKey) {
    return {
      id, level, instructionKey, successKey, initial,
      check: (s) => {
        if (s.rows * s.cols !== target) return false;
        if (requireSquare && s.rows !== s.cols) return false;
        if (forbidSide && (s.rows === forbidSide || s.cols === forbidSide)) return false;
        return true;
      },
      hint: (s) => {
        const area = s.rows * s.cols;
        if (requireSquare && (area !== target || s.rows !== s.cols)) {
          return t('mult.hintSquare', { area, rows: s.rows, cols: s.cols, target });
        }
        if (forbidSide && area === target && (s.rows === forbidSide || s.cols === forbidSide)) {
          return t('mult.hintForbidden', { target, forbid: forbidSide });
        }
        if (area < target) return t('mult.hintAreaLess', { area, rows: s.rows, cols: s.cols, diff: target - area, target });
        return t('mult.hintAreaMore', { area, rows: s.rows, cols: s.cols, diff: area - target, target });
      }
    };
  }

  const CHALLENGES = [
    makeDimsChallenge(1, 'easy', 4, 6, { rows: 2, cols: 2, splitEnabled: false, splitAt: 1 }, 'mult.c1', 'mult.success1'),
    makeDimsChallenge(2, 'easy', 5, 5, { rows: 2, cols: 3, splitEnabled: false, splitAt: 1 }, 'mult.c2', 'mult.success2'),
    makeDimsChallenge(3, 'easy', 7, 3, { rows: 3, cols: 7, splitEnabled: false, splitAt: 3 }, 'mult.c3', 'mult.success3'),
    makeSplitChallenge(4, 'medium', 6, 7, 5, 2, { rows: 6, cols: 7, splitEnabled: false, splitAt: 3 }, 'mult.c4', 'mult.success4'),
    makeAreaChallenge(5, 'medium', 36, 6, false, { rows: 6, cols: 6, splitEnabled: false, splitAt: 3 }, 'mult.c5', 'mult.success5'),
    makeSplitChallenge(6, 'medium', 8, 6, 3, 3, { rows: 8, cols: 6, splitEnabled: false, splitAt: 2 }, 'mult.c6', 'mult.success6'),
    makeAreaChallenge(7, 'medium', 24, 4, false, { rows: 4, cols: 6, splitEnabled: false, splitAt: 2 }, 'mult.c7', 'mult.success7'),
    makeSplitChallenge(8, 'hard', 7, 9, 5, 4, { rows: 7, cols: 9, splitEnabled: false, splitAt: 3 }, 'mult.c8', 'mult.success8'),
    makeAreaChallenge(9, 'hard', 64, null, true, { rows: 4, cols: 4, splitEnabled: false, splitAt: 2 }, 'mult.c9', 'mult.success9'),
    makeSplitChallenge(10, 'hard', 9, 8, 5, 3, { rows: 9, cols: 8, splitEnabled: false, splitAt: 4 }, 'mult.c10', 'mult.success10')
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomChallenge(prev) {
    const validAreas = [12, 16, 18, 20, 24, 30, 32, 36, 40, 48, 56, 63];
    for (let attempt = 0; attempt < 12; attempt++) {
      const pick = randInt(0, 2);
      let ch;
      if (pick === 0) {
        const r = randInt(2, 9);
        const c = randInt(2, 9);
        ch = {
          sig: `d-${r}-${c}`,
          initial: { rows: 2, cols: 2, splitEnabled: false, splitAt: 1 },
          getInstruction: () => t('mult.randDims', { r, c }),
          check: (s) => s.rows === r && s.cols === c,
          hint: (s) => t('mult.hintDims', { rows: s.rows, cols: s.cols, area: s.rows * s.cols, tr: r, tc: c })
        };
      } else if (pick === 1) {
        const r = randInt(3, 9);
        const c = randInt(6, 9);
        const a = 5;
        const b = c - 5;
        ch = {
          sig: `s-${r}-${c}`,
          initial: { rows: r, cols: c, splitEnabled: false, splitAt: 2 },
          getInstruction: () => t('mult.randSplit', { r, c, a, b }),
          check: (s) => s.rows === r && s.cols === c && s.splitEnabled && (s.splitAt === a || s.splitAt === b),
          hint: (s) => {
            if (s.rows !== r || s.cols !== c) return t('mult.hintSplitDims', { rows: s.rows, cols: s.cols, tr: r, tc: c });
            if (!s.splitEnabled) return t('mult.hintSplitOn', { tc: c, a, b });
            return t('mult.hintSplitPos', { ca: s.splitAt, cb: s.cols - s.splitAt, a, b });
          }
        };
      } else {
        const area = validAreas[randInt(0, validAreas.length - 1)];
        ch = {
          sig: `a-${area}`,
          initial: { rows: 2, cols: 2, splitEnabled: false, splitAt: 1 },
          getInstruction: () => t('mult.randArea', { area }),
          check: (s) => s.rows * s.cols === area,
          hint: (s) => {
            const cur = s.rows * s.cols;
            if (cur < area) return t('mult.hintAreaLess', { area: cur, rows: s.rows, cols: s.cols, diff: area - cur, target: area });
            return t('mult.hintAreaMore', { area: cur, rows: s.rows, cols: s.cols, diff: cur - area, target: area });
          }
        };
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    return {
      sig: 'd-4-7',
      initial: { rows: 2, cols: 2, splitEnabled: false, splitAt: 1 },
      getInstruction: () => t('mult.randDims', { r: 4, c: 7 }),
      check: (s) => s.rows === 4 && s.cols === 7,
      hint: (s) => t('mult.hintDims', { rows: s.rows, cols: s.cols, area: s.rows * s.cols, tr: 4, tc: 7 })
    };
  }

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
      const successFn = ch.successKey
        ? () => t(ch.successKey)
        : () => t('mult.successRand', { rows: state.rows, cols: state.cols, area: state.rows * state.cols });
      challengeCtrl.markCurrentCompleted(successFn);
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
    onGenerateRandom: generateRandomChallenge,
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
