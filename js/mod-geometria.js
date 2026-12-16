/**
 * mod-geometria.js — Módulo 8: Área, Perímetro e Simetria (Bilíngue Matben)
 * Malha clicável 8x8 calculando área e perímetro em tempo real + modo Espelho de simetria.
 */
(function () {
  'use strict';

  const MODULE_ID = 'geometria';
  const SIZE = 8;
  const t = (key, params) => window.MatbenI18n.t(key, params);

  const SYM_PRESET = [
    [2, 2], [2, 3], [3, 3], [4, 2]
  ];

  const state = {
    grid: Array.from({ length: SIZE }, () => new Array(SIZE).fill(false)),
    locked: Array.from({ length: SIZE }, () => new Array(SIZE).fill(false)),
    mirrorMode: false,
    showAxis: false
  };

  const eqMain = document.getElementById('geo-eq-main');
  const eqSub = document.getElementById('geo-eq-sub');
  const gridEl = document.getElementById('geo-grid');
  const axisEl = document.getElementById('mirror-axis');
  const btnMirror = document.getElementById('btn-mirror');
  const btnClear = document.getElementById('btn-clear-geo');

  const headerApi = window.MatbenUI.renderModuleHeader(
    document.getElementById('module-header'),
    {
      moduleId: MODULE_ID,
      titleKey: 'geo.title',
      subtitleKey: 'geo.subtitle'
    }
  );

  const CHALLENGES = [
    { id: 1, instructionKey: 'geo.c1' },
    { id: 2, instructionKey: 'geo.c2' },
    { id: 3, instructionKey: 'geo.c3' }
  ];

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'geo.freeInstruction',
    challenges: CHALLENGES,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: setupMode
  });

  function clearGrid() {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        state.grid[r][c] = false;
        state.locked[r][c] = false;
      }
    }
  }

  function setupMode(mode) {
    clearGrid();
    if (mode === 3) {
      state.mirrorMode = false;
      state.showAxis = true;
      SYM_PRESET.forEach(([r, c]) => {
        state.grid[r][c] = true;
        state.locked[r][c] = true;
      });
    } else {
      state.mirrorMode = false;
      state.showAxis = false;
    }
    render();
  }

  function computeMetrics() {
    let area = 0;
    let perim = 0;
    let symmetric = true;

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (state.grid[r][c]) {
          area++;
          if (r === 0 || !state.grid[r - 1][c]) perim++;
          if (r === SIZE - 1 || !state.grid[r + 1][c]) perim++;
          if (c === 0 || !state.grid[r][c - 1]) perim++;
          if (c === SIZE - 1 || !state.grid[r][c + 1]) perim++;
        }
        if (state.grid[r][c] !== state.grid[r][SIZE - 1 - c]) {
          symmetric = false;
        }
      }
    }
    return { area, perim, symmetric: area > 0 && symmetric };
  }

  function toggleCell(r, c) {
    if (state.locked[r][c]) {
      challengeCtrl.showHint(t('geo.hint3Left'));
      return;
    }
    const next = !state.grid[r][c];
    state.grid[r][c] = next;
    if (state.mirrorMode && !state.locked[r][SIZE - 1 - c]) {
      state.grid[r][SIZE - 1 - c] = next;
    }
    render();
    evaluateChallenge();
  }

  function evaluateChallenge() {
    const mode = challengeCtrl.getMode();
    if (mode === 'free') return;

    const { area, perim, symmetric } = computeMetrics();

    if (mode === 1) {
      if (area === 6) {
        challengeCtrl.markCurrentCompleted(t('geo.success1', { p: perim }));
      } else if (area < 6) {
        challengeCtrl.showHint(t('geo.hint1Less', { area, diff: 6 - area }));
      } else {
        challengeCtrl.showHint(t('geo.hint1More', { area, diff: area - 6 }));
      }
    } else if (mode === 2) {
      if (area === 4 && perim === 10) {
        challengeCtrl.markCurrentCompleted(t('geo.success2'));
      } else if (area !== 4) {
        challengeCtrl.showHint(t('geo.hint2Area', { area, perim }));
      } else {
        challengeCtrl.showHint(t('geo.hint2Perim', { perim }));
      }
    } else if (mode === 3) {
      if (symmetric && area >= SYM_PRESET.length * 2) {
        challengeCtrl.markCurrentCompleted(t('geo.success3'));
      } else {
        challengeCtrl.showHint(t('geo.hint3Sym'));
      }
    }
  }

  function render() {
    const { area, perim, symmetric } = computeMetrics();

    eqMain.textContent = t('geo.readout', { area, perim });
    if (area === 0) {
      eqSub.textContent = t('geo.symEmpty');
    } else {
      eqSub.textContent = symmetric ? t('geo.symYes') : t('geo.symNo');
    }

    const mode = challengeCtrl.getMode();
    btnMirror.disabled = mode === 3;
    btnMirror.setAttribute('aria-pressed', String(state.mirrorMode));
    btnMirror.textContent = state.mirrorMode ? t('geo.mirrorOn') : t('geo.mirrorOff');
    btnMirror.classList.toggle('btn-primary', state.mirrorMode);
    btnMirror.classList.toggle('btn-secondary', !state.mirrorMode);

    axisEl.hidden = !(state.mirrorMode || state.showAxis);

    gridEl.innerHTML = '';
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const filled = state.grid[r][c];
        const locked = state.locked[r][c];
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'geo-cell';
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.setAttribute('aria-pressed', String(filled));
        cell.setAttribute('aria-label', `${r + 1},${c + 1}`);

        if (filled) {
          cell.classList.add(locked ? 'is-locked' : 'is-filled');
          const shadows = [];
          if (r === 0 || !state.grid[r - 1][c]) shadows.push('inset 0 3px 0 #78350F');
          if (r === SIZE - 1 || !state.grid[r + 1][c]) shadows.push('inset 0 -3px 0 #78350F');
          if (c === 0 || !state.grid[r][c - 1]) shadows.push('inset 3px 0 0 #78350F');
          if (c === SIZE - 1 || !state.grid[r][c + 1]) shadows.push('inset -3px 0 0 #78350F');
          if (shadows.length) cell.style.boxShadow = shadows.join(', ');
        }

        cell.addEventListener('click', () => toggleCell(r, c));
        gridEl.appendChild(cell);
      }
    }
  }

  btnMirror.addEventListener('click', () => {
    state.mirrorMode = !state.mirrorMode;
    render();
  });

  btnClear.addEventListener('click', () => {
    const mode = challengeCtrl.getMode();
    if (mode === 3) {
      setupMode(3);
    } else {
      clearGrid();
      render();
    }
    challengeCtrl.clearFeedback(true);
  });

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
