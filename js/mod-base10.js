/**
 * mod-base10.js — Módulo 2: Blocos Base 10 (Bilíngue Matben)
 * Cubinhos (1), barras (10) e placas (100) com reagrupamento, desagrupamento,
 * Pointer Events (arrastar/soltar touch-safe), legenda dinâmica e 3 desafios.
 */
(function () {
  'use strict';

  const MODULE_ID = 'base10';
  const MAX_HUNDREDS = 9;
  const MAX_TENS_UNGROUPED = 19;
  const MAX_UNITS_UNGROUPED = 19;
  const t = (key, params) => window.MatbenI18n.t(key, params);

  const CHALLENGES = [
    {
      id: 1, level: 'easy', instructionKey: 'base10.c1',
      initial: { hundreds: 0, tens: 0, units: 0 }, target: 134,
      requireExactCanonical: true, modeType: 'build', successKey: 'base10.success1'
    },
    {
      id: 2, level: 'easy', instructionKey: 'base10.c2',
      initial: { hundreds: 0, tens: 0, units: 0 }, target: 205,
      requireExactCanonical: true, modeType: 'build', successKey: 'base10.success2'
    },
    {
      id: 3, level: 'easy', instructionKey: 'base10.c3',
      initial: { hundreds: 0, tens: 3, units: 4 }, target: 57,
      requireExactCanonical: true, modeType: 'add', exprPrefix: '34 + 23', successKey: 'base10.success3'
    },
    {
      id: 4, level: 'medium', instructionKey: 'base10.c4',
      initial: { hundreds: 0, tens: 2, units: 7 }, target: 42,
      requireExactCanonical: true, modeType: 'add', exprPrefix: '27 + 15', successKey: 'base10.success4'
    },
    {
      id: 5, level: 'medium', instructionKey: 'base10.c5',
      initial: { hundreds: 0, tens: 3, units: 2 }, target: 17,
      requireExactCanonical: true, requireUngroup: true, modeType: 'sub', exprPrefix: '32 − 15', successKey: 'base10.success5'
    },
    {
      id: 6, level: 'medium', instructionKey: 'base10.c6',
      initial: { hundreds: 0, tens: 8, units: 5 }, target: 122,
      requireExactCanonical: true, modeType: 'add', exprPrefix: '85 + 37', successKey: 'base10.success6'
    },
    {
      id: 7, level: 'medium', instructionKey: 'base10.c7',
      initial: { hundreds: 0, tens: 4, units: 5 }, target: 45,
      requireExactCanonical: false, customPieces: { hundreds: 0, tens: 3, units: 15 },
      modeType: 'decomp', successKey: 'base10.success7'
    },
    {
      id: 8, level: 'hard', instructionKey: 'base10.c8',
      initial: { hundreds: 1, tens: 2, units: 0 }, target: 75,
      requireExactCanonical: true, requireUngroup: true, modeType: 'sub', exprPrefix: '120 − 45', successKey: 'base10.success8'
    },
    {
      id: 9, level: 'hard', instructionKey: 'base10.c9',
      initial: { hundreds: 1, tens: 6, units: 8 }, target: 222,
      requireExactCanonical: true, modeType: 'add', exprPrefix: '168 + 54', successKey: 'base10.success9'
    },
    {
      id: 10, level: 'hard', instructionKey: 'base10.c10',
      initial: { hundreds: 2, tens: 0, units: 3 }, target: 77,
      requireExactCanonical: true, requireUngroup: true, modeType: 'sub', exprPrefix: '203 − 126', successKey: 'base10.success10'
    }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function splitDigits(n) {
    return {
      hundreds: Math.floor(n / 100),
      tens: Math.floor((n % 100) / 10),
      units: n % 10
    };
  }

  function generateRandomChallenge(prev) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const pick = randInt(0, 2);
      let ch;
      if (pick === 0) {
        const target = randInt(112, 489);
        ch = {
          sig: `b-${target}`,
          initial: { hundreds: 0, tens: 0, units: 0 },
          target,
          requireExactCanonical: true,
          modeType: 'build',
          getInstruction: () => t('base10.randBuild', { target })
        };
      } else if (pick === 1) {
        const aUnits = randInt(5, 9);
        const bUnits = randInt(10 - aUnits, 9);
        const start = randInt(1, 7) * 10 + aUnits;
        const delta = randInt(1, 4) * 10 + bUnits;
        const target = start + delta;
        ch = {
          sig: `a-${start}-${delta}`,
          initial: splitDigits(start),
          target,
          requireExactCanonical: true,
          modeType: 'add',
          exprPrefix: `${start} + ${delta}`,
          getInstruction: () => t('base10.randAdd', { start, delta })
        };
      } else {
        const aUnits = randInt(1, 5);
        const bUnits = randInt(aUnits + 1, 9);
        const start = randInt(3, 8) * 10 + aUnits;
        const delta = randInt(1, Math.floor(start / 10) - 2) * 10 + bUnits;
        const target = start - delta;
        ch = {
          sig: `s-${start}-${delta}`,
          initial: splitDigits(start),
          target,
          requireExactCanonical: true,
          requireUngroup: true,
          modeType: 'sub',
          exprPrefix: `${start} − ${delta}`,
          getInstruction: () => t('base10.randSub', { start, delta })
        };
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    return {
      sig: 'b-246',
      initial: { hundreds: 0, tens: 0, units: 0 },
      target: 246,
      requireExactCanonical: true,
      modeType: 'build',
      getInstruction: () => t('base10.randBuild', { target: 246 })
    };
  }

  const state = {
    hundreds: 0,
    tens: 0,
    units: 0,
    allowUngroupedUnits: false,
    allowUngroupedTens: false,
    didUngroupInChallenge: false,
    lastAnimated: null,
    activeChallenge: null
  };

  const headerContainer = document.getElementById('module-header');
  const challengeContainer = document.getElementById('challenge-container');
  const readoutMain = document.getElementById('readout-main');
  const readoutDecomp = document.getElementById('readout-decomp');
  const pvC = document.getElementById('pv-c');
  const pvD = document.getElementById('pv-d');
  const pvU = document.getElementById('pv-u');
  const valHundreds = document.getElementById('val-hundreds');
  const valTens = document.getElementById('val-tens');
  const valUnits = document.getElementById('val-units');
  const trayHundreds = document.getElementById('tray-hundreds');
  const trayTens = document.getElementById('tray-tens');
  const trayUnits = document.getElementById('tray-units');
  const colTens = document.getElementById('col-tens');
  const colUnits = document.getElementById('col-units');

  const btnAdd100 = document.getElementById('btn-add-100');
  const btnRem100 = document.getElementById('btn-rem-100');
  const btnUngroup100 = document.getElementById('btn-ungroup-100');
  const btnAdd10 = document.getElementById('btn-add-10');
  const btnRem10 = document.getElementById('btn-rem-10');
  const btnUngroup10 = document.getElementById('btn-ungroup-10');
  const btnGroup10 = document.getElementById('btn-group-10');
  const btnAdd1 = document.getElementById('btn-add-1');
  const btnRem1 = document.getElementById('btn-rem-1');
  const btnGroup1 = document.getElementById('btn-group-1');
  const btnResetBoard = document.getElementById('btn-reset-board');

  let headerApi = null;
  let challengeCtrl = null;

  function getTotalValue() {
    return state.hundreds * 100 + state.tens * 10 + state.units;
  }

  function isCanonical() {
    return state.tens < 10 && state.units < 10;
  }

  function setBoardState(h, tens, u) {
    state.hundreds = h;
    state.tens = tens;
    state.units = u;
    state.allowUngroupedUnits = u >= 10;
    state.allowUngroupedTens = tens >= 10;
    state.didUngroupInChallenge = false;
    state.lastAnimated = null;
    render();
  }

  function addHundred() {
    if (state.hundreds >= MAX_HUNDREDS) {
      challengeCtrl.showInfo(t('base10.limitFlats'));
      return;
    }
    state.hundreds += 1;
    state.lastAnimated = 'hundreds';
    render();
    evaluateChallenge();
  }

  function removeHundred() {
    if (state.hundreds <= 0) return;
    state.hundreds -= 1;
    render();
    evaluateChallenge();
  }

  function addTen() {
    if (state.tens >= MAX_TENS_UNGROUPED) return;
    state.tens += 1;
    state.lastAnimated = 'tens';
    let emittedInfo = false;

    if (!state.allowUngroupedTens && state.tens >= 10 && state.hundreds < MAX_HUNDREDS) {
      state.tens -= 10;
      state.hundreds += 1;
      state.lastAnimated = 'hundreds';
      challengeCtrl.showInfo(t('base10.infoMerged100'));
      emittedInfo = true;
    }
    render();
    evaluateChallenge(emittedInfo);
  }

  function removeTen() {
    if (state.tens <= 0) return;
    state.tens -= 1;
    if (state.tens < 10) state.allowUngroupedTens = false;
    render();
    evaluateChallenge();
  }

  function addUnit() {
    if (state.units >= MAX_UNITS_UNGROUPED) return;
    state.units += 1;
    state.lastAnimated = 'units';
    let emittedInfo = false;

    if (!state.allowUngroupedUnits && state.units >= 10 && state.tens < MAX_TENS_UNGROUPED) {
      state.units -= 10;
      state.tens += 1;
      state.lastAnimated = 'tens';
      challengeCtrl.showInfo(t('base10.infoMerged10'));
      emittedInfo = true;

      if (!state.allowUngroupedTens && state.tens >= 10 && state.hundreds < MAX_HUNDREDS) {
        state.tens -= 10;
        state.hundreds += 1;
        state.lastAnimated = 'hundreds';
        challengeCtrl.showInfo(t('base10.infoChain100'));
      }
    }
    render();
    evaluateChallenge(emittedInfo);
  }

  function removeUnit() {
    if (state.units <= 0) {
      if (state.tens > 0) challengeCtrl.showHint(t('base10.hintNoCubes'));
      return;
    }
    state.units -= 1;
    if (state.units < 10) state.allowUngroupedUnits = false;
    render();
    evaluateChallenge();
  }

  function ungroupHundredToTens() {
    if (state.hundreds <= 0) return;
    if (state.tens + 10 > MAX_TENS_UNGROUPED) {
      challengeCtrl.showHint(t('base10.hintTooManyRods'));
      return;
    }
    state.hundreds -= 1;
    state.tens += 10;
    state.allowUngroupedTens = true;
    state.didUngroupInChallenge = true;
    state.lastAnimated = 'tens';
    challengeCtrl.showInfo(t('base10.infoUngrouped100'));
    render();
    evaluateChallenge(true);
  }

  function ungroupTenToUnits() {
    if (state.tens <= 0) return;
    if (state.units + 10 > MAX_UNITS_UNGROUPED) {
      challengeCtrl.showHint(t('base10.hintTooManyCubes'));
      return;
    }
    state.tens -= 1;
    state.units += 10;
    state.allowUngroupedUnits = true;
    state.didUngroupInChallenge = true;
    state.lastAnimated = 'units';
    challengeCtrl.showInfo(t('base10.infoUngrouped10'));
    render();
    evaluateChallenge(true);
  }

  function groupUnitsToTen() {
    if (state.units < 10 || state.tens >= MAX_TENS_UNGROUPED) return;
    state.units -= 10;
    state.tens += 1;
    if (state.units < 10) state.allowUngroupedUnits = false;
    state.lastAnimated = 'tens';
    challengeCtrl.showInfo(t('base10.infoMerged10'));
    render();
    evaluateChallenge(true);
  }

  function groupTensToHundred() {
    if (state.tens < 10 || state.hundreds >= MAX_HUNDREDS) return;
    state.tens -= 10;
    state.hundreds += 1;
    if (state.tens < 10) state.allowUngroupedTens = false;
    state.lastAnimated = 'hundreds';
    challengeCtrl.showInfo(t('base10.infoMerged100'));
    render();
    evaluateChallenge(true);
  }

  function evaluateChallenge(preserveInfo) {
    const ch = state.activeChallenge;
    if (!ch) return;

    const total = getTotalValue();
    const successFn = ch.successKey
      ? () => t(ch.successKey)
      : () => t('base10.successRand', { target: ch.target });

    if (ch.customPieces) {
      const cp = ch.customPieces;
      if (state.hundreds === cp.hundreds && state.tens === cp.tens && state.units === cp.units) {
        challengeCtrl.markCurrentCompleted(successFn);
        return;
      }
      if (!preserveInfo) {
        challengeCtrl.showHint(t('base10.hintCustomDecomp', {
          tens: cp.tens,
          units: cp.units,
          curTens: state.tens,
          curUnits: state.units
        }));
      }
      return;
    }

    const ungroupOk = !ch.requireUngroup || state.didUngroupInChallenge;

    if (total === ch.target && (!ch.requireExactCanonical || isCanonical())) {
      if (ungroupOk) {
        challengeCtrl.markCurrentCompleted(successFn);
        return;
      }
      if (!preserveInfo) challengeCtrl.showHint(t('base10.hintNeedUngroup'));
      return;
    }

    if (preserveInfo) return;

    if (total === ch.target && !isCanonical()) {
      challengeCtrl.showHint(t('base10.hintNeedGroup'));
      return;
    }

    const diff = ch.target - total;
    if (ch.modeType === 'sub' && state.units < 5 && total > ch.target && !state.didUngroupInChallenge) {
      challengeCtrl.showHint(t('base10.hintNeedBorrow', { units: state.units }));
    } else if (diff > 0) {
      challengeCtrl.showHint(t('base10.hintAddMore', { total, diff, target: ch.target }));
    } else if (diff < 0) {
      challengeCtrl.showHint(t('base10.hintRemoveMore', { total, diff: Math.abs(diff), target: ch.target }));
    }
  }

  function attachDragOrTap(el, config) {
    let startX = 0;
    let startY = 0;
    let moved = false;
    let ghost = null;
    let activePointerId = null;

    function cleanup() {
      if (ghost) {
        ghost.remove();
        ghost = null;
      }
      config.targetCol.classList.remove('is-drop-target');
      activePointerId = null;
    }

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });

    el.addEventListener('pointermove', (e) => {
      if (activePointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 8) {
        moved = true;
        ghost = el.cloneNode(true);
        ghost.classList.add('drag-ghost');
        document.body.appendChild(ghost);
        config.targetCol.classList.add('is-drop-target');
      }
      if (moved && ghost) {
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY}px`;
      }
    });

    el.addEventListener('pointerup', (e) => {
      if (activePointerId !== e.pointerId) return;
      const wasMoved = moved;
      const rect = config.targetCol.getBoundingClientRect();
      const droppedInTarget =
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
      cleanup();
      if (!wasMoved || droppedInTarget) config.onActivate();
    });

    el.addEventListener('pointercancel', cleanup);
    el.addEventListener('click', (e) => { if (e.detail === 0) config.onActivate(); });
  }

  function render() {
    const total = getTotalValue();
    const cVal = state.hundreds * 100;
    const dVal = state.tens * 10;
    const uVal = state.units;

    readoutMain.textContent = state.activeChallenge && state.activeChallenge.exprPrefix
      ? `${state.activeChallenge.exprPrefix} → ${total}`
      : String(total);
    readoutDecomp.textContent = `${cVal} + ${dVal} + ${uVal} = ${total}`;

    pvC.textContent = String(state.hundreds);
    pvD.textContent = String(state.tens);
    pvU.textContent = String(state.units);

    valHundreds.textContent = `${state.hundreds} (${cVal})`;
    valTens.textContent = `${state.tens} (${dVal})`;
    valUnits.textContent = `${state.units} (${uVal})`;

    btnAdd100.disabled = state.hundreds >= MAX_HUNDREDS;
    btnRem100.disabled = state.hundreds <= 0;
    btnUngroup100.disabled = state.hundreds <= 0;
    btnAdd10.disabled = state.tens >= MAX_TENS_UNGROUPED;
    btnRem10.disabled = state.tens <= 0;
    btnUngroup10.disabled = state.tens <= 0;
    btnGroup10.hidden = state.tens < 10 || state.hundreds >= MAX_HUNDREDS;
    btnAdd1.disabled = state.units >= MAX_UNITS_UNGROUPED;
    btnRem1.disabled = state.units <= 0;
    btnGroup1.hidden = state.units < 10 || state.tens >= MAX_TENS_UNGROUPED;

    trayHundreds.innerHTML = '';
    if (state.hundreds === 0) {
      trayHundreds.appendChild(window.MatbenUI.createElement('p', 'b10-empty', t('base10.emptyFlats')));
    } else {
      for (let i = 0; i < state.hundreds; i++) {
        const piece = document.createElement('button');
        piece.type = 'button';
        piece.className = 'b10-piece piece-hundred' + (state.lastAnimated === 'hundreds' && i === state.hundreds - 1 ? ' is-pop' : '');
        piece.textContent = '100';
        piece.setAttribute('aria-label', t('base10.ariaFlat'));
        attachDragOrTap(piece, { targetCol: colTens, onActivate: ungroupHundredToTens });
        trayHundreds.appendChild(piece);
      }
    }

    trayTens.innerHTML = '';
    if (state.tens === 0) {
      trayTens.appendChild(window.MatbenUI.createElement('p', 'b10-empty', t('base10.emptyRods')));
    } else {
      for (let i = 0; i < state.tens; i++) {
        const wrap = document.createElement('button');
        wrap.type = 'button';
        wrap.className = 'b10-piece piece-ten-wrap';
        wrap.setAttribute('aria-label', t('base10.ariaRod'));
        const bar = document.createElement('span');
        bar.className = 'piece-ten' + (state.lastAnimated === 'tens' && i === state.tens - 1 ? ' is-pop' : '');
        wrap.appendChild(bar);
        attachDragOrTap(wrap, { targetCol: colUnits, onActivate: ungroupTenToUnits });
        trayTens.appendChild(wrap);
      }
    }

    trayUnits.innerHTML = '';
    if (state.units === 0) {
      trayUnits.appendChild(window.MatbenUI.createElement('p', 'b10-empty', t('base10.emptyCubes')));
    } else {
      for (let i = 0; i < state.units; i++) {
        const wrap = document.createElement('button');
        wrap.type = 'button';
        wrap.className = 'b10-piece piece-unit-wrap';
        wrap.setAttribute('aria-label', t('base10.ariaCube'));
        const cube = document.createElement('span');
        cube.className = 'piece-unit' + (state.lastAnimated === 'units' && i === state.units - 1 ? ' is-pop' : '');
        wrap.appendChild(cube);
        wrap.addEventListener('click', removeUnit);
        trayUnits.appendChild(wrap);
      }
    }

    state.lastAnimated = null;
  }

  headerApi = window.MatbenUI.renderModuleHeader(headerContainer, {
    moduleId: MODULE_ID,
    titleKey: 'base10.title',
    subtitleKey: 'base10.subtitle'
  });

  challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: challengeContainer,
    freeInstructionKey: 'base10.freeInstruction',
    challenges: CHALLENGES,
    onGenerateRandom: generateRandomChallenge,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      state.activeChallenge = activeChallenge;
      if (activeChallenge) {
        const { hundreds, tens, units } = activeChallenge.initial;
        setBoardState(hundreds, tens, units);
      } else {
        setBoardState(0, 0, 0);
      }
    }
  });

  btnAdd100.addEventListener('click', addHundred);
  btnRem100.addEventListener('click', removeHundred);
  btnUngroup100.addEventListener('click', ungroupHundredToTens);
  btnAdd10.addEventListener('click', addTen);
  btnRem10.addEventListener('click', removeTen);
  btnUngroup10.addEventListener('click', ungroupTenToUnits);
  btnGroup10.addEventListener('click', groupTensToHundred);
  btnAdd1.addEventListener('click', addUnit);
  btnRem1.addEventListener('click', removeUnit);
  btnGroup1.addEventListener('click', groupUnitsToTen);

  btnResetBoard.addEventListener('click', () => {
    if (state.activeChallenge) {
      const { hundreds, tens, units } = state.activeChallenge.initial;
      setBoardState(hundreds, tens, units);
    } else {
      setBoardState(0, 0, 0);
    }
    challengeCtrl.clearFeedback(true);
  });

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
