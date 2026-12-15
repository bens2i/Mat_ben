/**
 * mod-multiplicacao.js — Módulo 2: Retângulo de Multiplicação
 * Grade interativa 1x1 a 10x10 (sliders, clique e arraste de canto com Pointer Events),
 * ferramenta "Cortar Retângulo" (propriedade distributiva) e 3 desafios guiados.
 */
(function () {
  'use strict';

  const MODULE_ID = 'multiplicacao';
  const GRID_SIZE = 10;

  const CHALLENGES = [
    {
      id: 1,
      instruction: 'Desafio 1: Monte um retângulo de 4 linhas por 6 colunas para enxergar 4 × 6.',
      initial: { rows: 2, cols: 2, splitEnabled: false, splitAt: 1 },
      check: (s) => s.rows === 4 && s.cols === 6,
      hint: (s) => {
        const area = s.rows * s.cols;
        return `Seu retângulo está em ${s.rows} × ${s.cols} (área ${area}). Ajuste para 4 linhas e 6 colunas.`;
      },
      successMessage: 'Muito bem! 4 linhas de 6 quadradinhos formam exatamente 24!'
    },
    {
      id: 2,
      instruction: 'Desafio 2: Monte 6 × 7, ative "Cortar Retângulo" e divida em (6 × 5) + (6 × 2).',
      initial: { rows: 6, cols: 7, splitEnabled: false, splitAt: 3 },
      check: (s) => s.rows === 6 && s.cols === 7 && s.splitEnabled && (s.splitAt === 5 || s.splitAt === 2),
      hint: (s) => {
        if (s.rows !== 6 || s.cols !== 7) {
          return `Primeiro ajuste o retângulo para 6 × 7 (agora está ${s.rows} × ${s.cols}).`;
        }
        if (!s.splitEnabled) {
          return 'Agora clique em "✂ Cortar Retângulo" para dividir o 7 em 5 + 2.';
        }
        return `Corte atual: ${s.splitAt} + ${s.cols - s.splitAt}. Mova o corte para dividir em 5 + 2!`;
      },
      successMessage: 'Incrível! 6 × 7 = (6 × 5) + (6 × 2) = 30 + 12 = 42. Fica muito mais fácil calcular assim!'
    },
    {
      id: 3,
      instruction: 'Desafio 3: Monte um retângulo com área 36 sem usar o quadrado 6 × 6 (ex: 4 × 9 ou 9 × 4).',
      initial: { rows: 6, cols: 6, splitEnabled: false, splitAt: 3 },
      check: (s) => s.rows * s.cols === 36 && s.rows !== 6,
      hint: (s) => {
        const area = s.rows * s.cols;
        if (s.rows === 6 && s.cols === 6) {
          return '6 × 6 dá 36, mas tente outro formato! Que tal diminuir as linhas e aumentar as colunas?';
        }
        if (area < 36) {
          return `Área atual: ${area} (${s.rows} × ${s.cols}). Faltam ${36 - area} quadradinhos para chegar em 36.`;
        }
        return `Área atual: ${area} (${s.rows} × ${s.cols}). Passou ${area - 36} de 36.`;
      },
      successMessage: 'Excelente! Você descobriu outra forma de montar a área 36!'
    }
  ];

  const state = {
    rows: 4,
    cols: 5,
    splitEnabled: false,
    splitAt: 2,
    activeChallenge: null
  };

  // Referências DOM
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
      const t = document.createElement('span');
      t.className = 'axis-label';
      t.textContent = String(i);
      axisTop.appendChild(t);
      topLabels.push(t);

      const l = document.createElement('span');
      l.className = 'axis-label';
      l.textContent = String(i);
      axisLeft.appendChild(l);
      leftLabels.push(l);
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
      challengeCtrl.showHint('Aumente para pelo menos 2 colunas para poder cortar o retângulo.');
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
      challengeCtrl.markCurrentCompleted(ch.successMessage);
    } else {
      challengeCtrl.showHint(ch.hint(state));
    }
  }

  function render() {
    normalizeSplit();

    const { rows, cols, splitEnabled, splitAt } = state;
    const total = rows * cols;

    // Eixos
    topLabels.forEach((el, idx) => el.classList.toggle('is-active', idx + 1 === cols));
    leftLabels.forEach((el, idx) => el.classList.toggle('is-active', idx + 1 === rows));

    // Células da grade
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const r = Number(cell.dataset.row);
      const c = Number(cell.dataset.col);
      const inside = r <= rows && c <= cols;

      cell.classList.remove('is-part-a', 'is-part-b', 'is-split-edge');
      if (inside) {
        if (splitEnabled && c > splitAt) {
          cell.classList.add('is-part-b');
        } else {
          cell.classList.add('is-part-a');
        }
        if (splitEnabled && c === splitAt) {
          cell.classList.add('is-split-edge');
        }
      }
    }

    // Posição da alça de arraste (canto inferior direito do retângulo ativo)
    const pctX = (cols / GRID_SIZE) * 100;
    const pctY = (rows / GRID_SIZE) * 100;
    resizeHandle.style.left = `calc(4px + (100% - 8px) * ${pctX / 100})`;
    resizeHandle.style.top = `calc(4px + (100% - 8px) * ${pctY / 100})`;

    // Legenda matemática dinâmica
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

      eqSub.textContent = `Propriedade distributiva: dividimos ${cols} colunas em ${leftCols} + ${rightCols}`;
      chipPartA.textContent = `${rows} × ${leftCols} = ${areaA}`;
      chipPartB.textContent = `${rows} × ${rightCols} = ${areaB}`;
      valSplit.textContent = `${leftCols} + ${rightCols}`;
    } else {
      eqMain.textContent = `${rows} × ${cols} = ${total}`;
      const linWord = rows === 1 ? 'linha' : 'linhas';
      const colWord = cols === 1 ? 'quadradinho' : 'quadradinhos';
      eqSub.textContent = `${rows} ${linWord} com ${cols} ${colWord} em cada`;
    }

    // Legenda acessível da grade
    gridEl.setAttribute('aria-label', `Retângulo de ${rows} linhas por ${cols} colunas, área ${total}`);

    // Controles
    sliderRows.value = String(rows);
    sliderCols.value = String(cols);
    valRows.textContent = String(rows);
    valCols.textContent = String(cols);

    btnRowsDec.disabled = rows <= 1;
    btnRowsInc.disabled = rows >= GRID_SIZE;
    btnColsDec.disabled = cols <= 1;
    btnColsInc.disabled = cols >= GRID_SIZE;

    btnToggleSplit.setAttribute('aria-pressed', String(splitEnabled));
    splitBtnLabel.textContent = splitEnabled ? 'Juntar Retângulo' : 'Cortar Retângulo';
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

  /**
   * Arraste do canto inferior-direito via Pointer Events (mouse e toque)
   */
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
      try {
        resizeHandle.setPointerCapture(e.pointerId);
      } catch (_) {}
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

  // Inicialização
  buildGridDOM();
  setupResizeDrag();

  headerApi = window.MathLabUI.renderModuleHeader(headerContainer, {
    moduleId: MODULE_ID,
    title: '2. Retângulo de Multiplicação',
    subtitle: 'Monte grades e corte áreas para visualizar a tabuada.'
  });

  challengeCtrl = window.MathLabUI.createChallengeController({
    moduleId: MODULE_ID,
    container: challengeContainer,
    freeInstruction: 'Ajuste linhas e colunas ou clique em "Cortar Retângulo" para dividir a conta em duas partes.',
    challenges: CHALLENGES,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      state.activeChallenge = activeChallenge;
      if (activeChallenge) {
        const { rows, cols, splitEnabled, splitAt } = activeChallenge.initial;
        state.rows = rows;
        state.cols = cols;
        state.splitEnabled = splitEnabled;
        state.splitAt = splitAt;
      } else {
        state.rows = 4;
        state.cols = 5;
        state.splitEnabled = false;
        state.splitAt = 2;
      }
      render();
    }
  });

  // Listeners dos controles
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

  render();
})();
