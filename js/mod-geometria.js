/**
 * mod-geometria.js — Módulo 8: Área, Perímetro e Simetria (Bilíngue Matben)
 * Malha clicável 8x8 calculando área e perímetro em tempo real + modo Espelho de simetria.
 */
(function () {
  'use strict';

  const MODULE_ID = 'geometria';
  const SIZE = 8;
  const t = (key, params) => window.MatbenI18n.t(key, params);

  const SYM_PRESET_1 = [[2, 2], [2, 3], [3, 3], [4, 2]];
  const SYM_PRESET_2 = [[1, 3], [2, 2], [2, 3], [3, 1], [4, 2]];

  const state = {
    grid: Array.from({ length: SIZE }, () => new Array(SIZE).fill(false)),
    locked: Array.from({ length: SIZE }, () => new Array(SIZE).fill(false)),
    mirrorMode: false,
    showAxis: false,
    disableMirror: false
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
    { id: 1, level: 'easy', type: 'area', targetArea: 6, instructionKey: 'geo.c1', successKey: 'geo.success1' },
    { id: 2, level: 'easy', type: 'areaPerim', targetArea: 9, targetPerim: 12, instructionKey: 'geo.c2', successKey: 'geo.success2' },
    { id: 3, level: 'easy', type: 'symPreset', preset: SYM_PRESET_1, instructionKey: 'geo.c3', successKey: 'geo.success3' },
    { id: 4, level: 'medium', type: 'areaPerim', targetArea: 4, targetPerim: 10, instructionKey: 'geo.c4', successKey: 'geo.success4' },
    { id: 5, level: 'medium', type: 'areaPerim', targetArea: 6, targetPerim: 10, instructionKey: 'geo.c5', successKey: 'geo.success5' },
    { id: 6, level: 'medium', type: 'symArea', targetArea: 10, instructionKey: 'geo.c6', successKey: 'geo.success6' },
    { id: 7, level: 'medium', type: 'symPreset', preset: SYM_PRESET_2, instructionKey: 'geo.c7', successKey: 'geo.success7' },
    { id: 8, level: 'hard', type: 'areaPerim', targetArea: 6, targetPerim: 14, instructionKey: 'geo.c8', successKey: 'geo.success8' },
    { id: 9, level: 'hard', type: 'areaPerim', targetArea: 12, targetPerim: 14, instructionKey: 'geo.c9', successKey: 'geo.success9' },
    { id: 10, level: 'hard', type: 'symAreaPerim', targetArea: 8, targetPerim: 12, instructionKey: 'geo.c10', successKey: 'geo.success10' }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomChallenge(prev) {
    const apPool = [
      { a: 4, p: 8 }, { a: 4, p: 10 }, { a: 6, p: 10 }, { a: 6, p: 12 },
      { a: 6, p: 14 }, { a: 8, p: 12 }, { a: 9, p: 12 }, { a: 10, p: 14 }, { a: 12, p: 14 }
    ];
    for (let attempt = 0; attempt < 10; attempt++) {
      const pick = randInt(0, 2);
      let ch;
      if (pick === 0) {
        const area = randInt(5, 16);
        ch = {
          sig: `a-${area}`,
          type: 'area',
          targetArea: area,
          getInstruction: () => t('geo.randArea', { area })
        };
      } else if (pick === 1) {
        const pair = apPool[randInt(0, apPool.length - 1)];
        ch = {
          sig: `ap-${pair.a}-${pair.p}`,
          type: 'areaPerim',
          targetArea: pair.a,
          targetPerim: pair.p,
          getInstruction: () => t('geo.randAP', { area: pair.a, perim: pair.p })
        };
      } else {
        const count = randInt(4, 6);
        const set = new Set();
        const preset = [];
        while (preset.length < count) {
          const r = randInt(1, 6);
          const c = randInt(1, 3);
          const key = `${r},${c}`;
          if (!set.has(key)) {
            set.add(key);
            preset.push([r, c]);
          }
        }
        ch = {
          sig: `sym-${preset.map((p) => p.join('')).sort().join('-')}`,
          type: 'symPreset',
          preset,
          getInstruction: () => t('geo.randSym')
        };
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    return {
      sig: 'ap-6-10',
      type: 'areaPerim',
      targetArea: 6,
      targetPerim: 10,
      getInstruction: () => t('geo.randAP', { area: 6, perim: 10 })
    };
  }

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'geo.freeInstruction',
    challenges: CHALLENGES,
    onGenerateRandom: generateRandomChallenge,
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

  function setupMode(mode, activeChallenge) {
    clearGrid();
    state.mirrorMode = false;
    state.showAxis = false;
    state.disableMirror = false;

    if (activeChallenge) {
      if (activeChallenge.type === 'symPreset' && activeChallenge.preset) {
        state.showAxis = true;
        state.disableMirror = true;
        activeChallenge.preset.forEach(([r, c]) => {
          state.grid[r][c] = true;
          state.locked[r][c] = true;
        });
      } else if (activeChallenge.type === 'symArea' || activeChallenge.type === 'symAreaPerim') {
        state.showAxis = true;
      }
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
    const ch = challengeCtrl.getActiveChallenge();
    if (!ch) return;

    const { area, perim, symmetric } = computeMetrics();
    const successFn = ch.successKey
      ? () => t(ch.successKey, { p: perim, a: area })
      : () => t('geo.successRand', { a: area, p: perim });

    if (ch.type === 'area') {
      if (area === ch.targetArea) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (area < ch.targetArea) {
        challengeCtrl.showHint(t('geo.hintAreaLess', { area, diff: ch.targetArea - area, target: ch.targetArea }));
      } else {
        challengeCtrl.showHint(t('geo.hintAreaMore', { area, diff: area - ch.targetArea, target: ch.targetArea }));
      }
      return;
    }

    if (ch.type === 'areaPerim') {
      if (area === ch.targetArea && perim === ch.targetPerim) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (area !== ch.targetArea) {
        challengeCtrl.showHint(t('geo.hintAPArea', { area, perim, targetA: ch.targetArea }));
      } else {
        challengeCtrl.showHint(t('geo.hintAPPerim', { targetA: ch.targetArea, perim, targetP: ch.targetPerim }));
      }
      return;
    }

    if (ch.type === 'symPreset') {
      if (symmetric && area >= ch.preset.length * 2) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else {
        challengeCtrl.showHint(t('geo.hint3Sym'));
      }
      return;
    }

    if (ch.type === 'symArea') {
      if (symmetric && area === ch.targetArea) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (area < ch.targetArea) {
        challengeCtrl.showHint(t('geo.hintAreaLess', { area, diff: ch.targetArea - area, target: ch.targetArea }));
      } else if (area > ch.targetArea) {
        challengeCtrl.showHint(t('geo.hintAreaMore', { area, diff: area - ch.targetArea, target: ch.targetArea }));
      } else {
        challengeCtrl.showHint(t('geo.hintSymNeed', { area, perim }));
      }
      return;
    }

    if (ch.type === 'symAreaPerim') {
      if (symmetric && area === ch.targetArea && perim === ch.targetPerim) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (area !== ch.targetArea) {
        challengeCtrl.showHint(t('geo.hintAPArea', { area, perim, targetA: ch.targetArea }));
      } else if (perim !== ch.targetPerim) {
        challengeCtrl.showHint(t('geo.hintAPPerim', { targetA: ch.targetArea, perim, targetP: ch.targetPerim }));
      } else {
        challengeCtrl.showHint(t('geo.hintSymNeed', { area, perim }));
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

    btnMirror.disabled = state.disableMirror;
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
    const active = challengeCtrl.getActiveChallenge();
    if (active && active.type === 'symPreset') {
      setupMode(mode, active);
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
