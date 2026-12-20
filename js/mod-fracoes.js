/**
 * mod-fracoes.js — Módulo 5: Barras de Frações (Bilíngue Matben)
 * Barra inteira (1), 2 trilhos magnéticos (A e B), peças 1/2..1/10 com cores fixas,
 * subdivisão, arraste via Pointer Events e equivalência com Math.abs(a - b) < 1e-6.
 */
(function () {
  'use strict';

  const MODULE_ID = 'fracoes';
  const EPS = 1e-6;
  const DENOMINATORS = [2, 3, 4, 5, 6, 8, 10];
  const t = (key, params) => window.MatbenI18n.t(key, params);

  const COLORS = {
    2: '#2563EB',
    3: '#0E7490',
    4: '#047857',
    5: '#C2410C',
    6: '#7C3AED',
    8: '#B45309',
    10: '#BE185D'
  };

  function approxEqual(a, b) {
    return Math.abs(a - b) < EPS;
  }

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const tmp = y;
      y = x % y;
      x = tmp;
    }
    return x || 1;
  }

  function lcm(a, b) {
    return (a * b) / gcd(a, b);
  }

  function sumPiecesFloat(pieces) {
    return pieces.reduce((acc, d) => acc + 1 / d, 0);
  }

  function sumPiecesExact(pieces) {
    if (pieces.length === 0) return { num: 0, den: 1 };
    let commonDen = 1;
    for (const d of pieces) commonDen = lcm(commonDen, d);
    let num = 0;
    for (const d of pieces) num += commonDen / d;
    const g = gcd(num, commonDen);
    return { num: num / g, den: commonDen / g };
  }

  function formatExact(frac) {
    if (frac.num === 0) return '0';
    if (frac.den === 1) return String(frac.num);
    return `${frac.num}/${frac.den}`;
  }

  function formatRailExpression(pieces) {
    if (pieces.length === 0) return '0';
    const exact = sumPiecesExact(pieces);
    const expr = pieces.map((d) => `1/${d}`).join(' + ');
    if (pieces.length === 1) return expr;
    return `${expr} = ${formatExact(exact)}`;
  }

  function makeOnlyDenomChallenge(id, level, denom, rail, initA, lockA, targetVal, targetLabel, instructionKey, successKey) {
    return {
      id, level, instructionKey, successKey,
      initial: { A: initA, B: [], selected: rail, lockA },
      check: (s) => {
        const pieces = s.rails[rail];
        return pieces.length > 0 && pieces.every((d) => d === denom) && approxEqual(sumPiecesFloat(pieces), targetVal);
      },
      hint: (s) => {
        const pieces = s.rails[rail];
        const sum = sumPiecesFloat(pieces);
        const sumStr = formatExact(sumPiecesExact(pieces));
        if (pieces.some((d) => d !== denom)) return t('fracoes.hintOnlyDenom', { d: denom, rail });
        if (sum < targetVal - EPS) return t('fracoes.hintLessTarget', { rail, sum: sumStr, target: targetLabel });
        return t('fracoes.hintMoreTarget', { rail, sum: sumStr, target: targetLabel });
      }
    };
  }

  function makeEquivChallenge(id, level, initA, forbidDenom, targetLabel, instructionKey, successKey) {
    const targetVal = sumPiecesFloat(initA);
    return {
      id, level, instructionKey, successKey,
      initial: { A: initA, B: [], selected: 'B', lockA: true },
      check: (s) => {
        const pieces = s.rails.B;
        return pieces.length >= 2 && !pieces.includes(forbidDenom) && approxEqual(sumPiecesFloat(pieces), targetVal);
      },
      hint: (s) => {
        const pieces = s.rails.B;
        const sum = sumPiecesFloat(pieces);
        const sumStr = formatExact(sumPiecesExact(pieces));
        if (pieces.includes(forbidDenom)) return t('fracoes.hintNoForbid', { target: targetLabel, forbid: forbidDenom });
        if (sum < targetVal - EPS) return t('fracoes.hintLessTarget', { rail: 'B', sum: sumStr, target: targetLabel });
        return t('fracoes.hintMoreTarget', { rail: 'B', sum: sumStr, target: targetLabel });
      }
    };
  }

  function makeMixChallenge(id, level, targetVal, targetLabel, instructionKey, successKey, extraRule) {
    return {
      id, level, instructionKey, successKey,
      initial: { A: [], B: [], selected: 'A', lockA: false },
      check: (s) => {
        const pieces = s.rails.A;
        const sum = sumPiecesFloat(pieces);
        const distinct = new Set(pieces).size;
        if (!approxEqual(sum, targetVal) || distinct < 2) return false;
        if (extraRule === 'halfAndMore') return pieces.includes(2) && pieces.length >= 3;
        return true;
      },
      hint: (s) => {
        const pieces = s.rails.A;
        const sum = sumPiecesFloat(pieces);
        const sumStr = formatExact(sumPiecesExact(pieces));
        const distinct = new Set(pieces).size;
        if (approxEqual(sum, targetVal)) {
          if (extraRule === 'halfAndMore') return t('fracoes.hintNeedHalfAndMore');
          if (distinct < 2) return t('fracoes.hintNeedDiff', { target: targetLabel });
        }
        if (sum < targetVal - EPS) return t('fracoes.hintLessTarget', { rail: 'A', sum: sumStr, target: targetLabel });
        return t('fracoes.hintMoreTarget', { rail: 'A', sum: sumStr, target: targetLabel });
      }
    };
  }

  const CHALLENGES = [
    makeOnlyDenomChallenge(1, 'easy', 4, 'A', [], false, 1, '1', 'fracoes.c1', 'fracoes.success1'),
    makeOnlyDenomChallenge(2, 'easy', 3, 'A', [], false, 1, '1', 'fracoes.c2', 'fracoes.success2'),
    makeEquivChallenge(3, 'easy', [2], 2, '1/2', 'fracoes.c3', 'fracoes.success3'),
    makeMixChallenge(4, 'medium', 0.75, '3/4', 'fracoes.c4', 'fracoes.success4'),
    makeEquivChallenge(5, 'medium', [3], 3, '1/3', 'fracoes.c5', 'fracoes.success5'),
    makeEquivChallenge(6, 'medium', [5, 5], 5, '2/5', 'fracoes.c6', 'fracoes.success6'),
    makeMixChallenge(7, 'medium', 1, '1', 'fracoes.c7', 'fracoes.success7', 'halfAndMore'),
    makeMixChallenge(8, 'hard', 5 / 6, '5/6', 'fracoes.c8', 'fracoes.success8'),
    makeMixChallenge(9, 'hard', 0.875, '7/8', 'fracoes.c9', 'fracoes.success9'),
    makeOnlyDenomChallenge(10, 'hard', 8, 'B', [4, 4, 4], true, 0.75, '3/4', 'fracoes.c10', 'fracoes.success10')
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomChallenge(prev) {
    const equivPool = [
      { A: [2], forbid: 2, label: '1/2' },
      { A: [3], forbid: 3, label: '1/3' },
      { A: [3, 3], forbid: 3, label: '2/3' },
      { A: [4], forbid: 4, label: '1/4' },
      { A: [4, 4, 4], forbid: 4, label: '3/4' },
      { A: [5], forbid: 5, label: '1/5' },
      { A: [5, 5], forbid: 5, label: '2/5' },
      { A: [5, 5, 5], forbid: 5, label: '3/5' }
    ];
    const mixPool = [
      { val: 0.75, label: '3/4' },
      { val: 5 / 6, label: '5/6' },
      { val: 0.875, label: '7/8' },
      { val: 0.7, label: '7/10' },
      { val: 0.9, label: '9/10' },
      { val: 1, label: '1' }
    ];

    for (let attempt = 0; attempt < 12; attempt++) {
      const pick = randInt(0, 2);
      let ch;
      if (pick === 0) {
        const d = DENOMINATORS[randInt(0, DENOMINATORS.length - 1)];
        const base = makeOnlyDenomChallenge(0, 'easy', d, 'A', [], false, 1, '1', null, null);
        ch = Object.assign(base, {
          sig: `w-${d}`,
          getInstruction: () => t('fracoes.randWhole', { d })
        });
      } else if (pick === 1) {
        const item = equivPool[randInt(0, equivPool.length - 1)];
        const base = makeEquivChallenge(0, 'medium', item.A, item.forbid, item.label, null, null);
        ch = Object.assign(base, {
          sig: `eq-${item.label}`,
          getInstruction: () => t('fracoes.randEquiv', { label: item.label, forbid: item.forbid })
        });
      } else {
        const item = mixPool[randInt(0, mixPool.length - 1)];
        const base = makeMixChallenge(0, 'hard', item.val, item.label, null, null);
        ch = Object.assign(base, {
          sig: `mx-${item.label}`,
          getInstruction: () => t('fracoes.randMix', { label: item.label })
        });
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    const fallback = makeOnlyDenomChallenge(0, 'easy', 5, 'A', [], false, 1, '1', null, null);
    return Object.assign(fallback, { sig: 'w-5', getInstruction: () => t('fracoes.randWhole', { d: 5 }) });
  }

  const state = {
    rails: { A: [2], B: [] },
    selectedRail: 'B',
    lockA: false,
    activeChallenge: null
  };

  const headerContainer = document.getElementById('module-header');
  const challengeContainer = document.getElementById('challenge-container');
  const eqMain = document.getElementById('frac-eq-main');
  const eqBadge = document.getElementById('frac-eq-badge');
  const railAEl = document.getElementById('rail-A');
  const railBEl = document.getElementById('rail-B');
  const sumAEl = document.getElementById('sum-A');
  const sumBEl = document.getElementById('sum-B');
  const btnSelectA = document.getElementById('btn-select-A');
  const btnSelectB = document.getElementById('btn-select-B');
  const btnSubA = document.getElementById('btn-subdivide-A');
  const btnSubB = document.getElementById('btn-subdivide-B');
  const btnClearA = document.getElementById('btn-clear-A');
  const btnClearB = document.getElementById('btn-clear-B');
  const paletteGrid = document.getElementById('palette-grid');

  let headerApi = null;
  let challengeCtrl = null;

  function selectRail(railId) {
    if (railId === 'A' && state.lockA) return;
    state.selectedRail = railId;
    render();
  }

  function addPiece(railId, denom) {
    if (railId === 'A' && state.lockA) {
      challengeCtrl.showHint(t('fracoes.hintLockA'));
      return;
    }
    const currentSum = sumPiecesFloat(state.rails[railId]);
    if (currentSum + 1 / denom > 1.25 + EPS) {
      challengeCtrl.showHint(t('fracoes.hintTooFull'));
      return;
    }
    state.rails[railId].push(denom);
    render();
    evaluateChallenge();
  }

  function removePiece(railId, index) {
    if (railId === 'A' && state.lockA) return;
    state.rails[railId].splice(index, 1);
    render();
    evaluateChallenge();
  }

  function clearRail(railId) {
    if (railId === 'A' && state.lockA) return;
    state.rails[railId] = [];
    render();
    evaluateChallenge();
  }

  function canSubdividePiece(denom) {
    return DENOMINATORS.includes(denom * 2);
  }

  function subdivideRail(railId) {
    if (railId === 'A' && state.lockA) return;
    const pieces = state.rails[railId];
    const idx = pieces.findIndex(canSubdividePiece);
    if (idx === -1) {
      challengeCtrl.showInfo(t('fracoes.infoMinSub'));
      return;
    }
    const doubled = pieces[idx] * 2;
    pieces.splice(idx, 1, doubled, doubled);
    challengeCtrl.showInfo(t('fracoes.infoSubdivided', { old: doubled / 2, d: doubled }));
    render();
    evaluateChallenge(true);
  }

  function evaluateChallenge(preserveInfo) {
    const ch = state.activeChallenge;
    if (!ch) return;
    if (ch.check(state)) {
      const successFn = ch.successKey ? () => t(ch.successKey) : () => t('fracoes.successRand');
      challengeCtrl.markCurrentCompleted(successFn);
    } else if (!preserveInfo) {
      challengeCtrl.showHint(ch.hint(state));
    }
  }

  function renderRail(railId, railEl, sumEl, subBtn, clearBtn) {
    const pieces = state.rails[railId];
    const sumFloat = sumPiecesFloat(pieces);
    const locked = railId === 'A' && state.lockA;

    railEl.classList.toggle('is-selected', state.selectedRail === railId);
    railEl.classList.toggle('is-overflow', sumFloat > 1 + EPS);
    sumEl.textContent = formatRailExpression(pieces);

    subBtn.disabled = locked || !pieces.some(canSubdividePiece);
    clearBtn.disabled = locked || pieces.length === 0;

    railEl.innerHTML = '';
    if (pieces.length === 0) {
      const msg = locked ? t('fracoes.placeholderRef') : t('fracoes.placeholder');
      railEl.appendChild(window.MatbenUI.createElement('span', 'rail-placeholder', msg));
      return;
    }

    pieces.forEach((denom, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-piece';
      btn.style.width = `${(100 / denom).toFixed(4)}%`;
      btn.style.backgroundColor = COLORS[denom];
      btn.textContent = `1/${denom}`;
      btn.disabled = locked;
      if (!locked) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          removePiece(railId, idx);
        });
      }
      railEl.appendChild(btn);
    });

    if (sumFloat > 1 + EPS) railEl.scrollLeft = railEl.scrollWidth;
  }

  function render() {
    btnSelectA.classList.toggle('is-active', state.selectedRail === 'A');
    btnSelectA.setAttribute('aria-pressed', String(state.selectedRail === 'A'));
    btnSelectA.disabled = state.lockA;

    btnSelectB.classList.toggle('is-active', state.selectedRail === 'B');
    btnSelectB.setAttribute('aria-pressed', String(state.selectedRail === 'B'));

    renderRail('A', railAEl, sumAEl, btnSubA, btnClearA);
    renderRail('B', railBEl, sumBEl, btnSubB, btnClearB);

    const sumA = sumPiecesFloat(state.rails.A);
    const sumB = sumPiecesFloat(state.rails.B);
    const fracA = formatExact(sumPiecesExact(state.rails.A));
    const fracB = formatExact(sumPiecesExact(state.rails.B));

    eqMain.textContent = t('fracoes.readoutSummary', { a: fracA, b: fracB });

    eqBadge.classList.remove('is-equal');
    if (sumA > EPS && sumB > EPS && approxEqual(sumA, sumB)) {
      eqBadge.classList.add('is-equal');
      eqBadge.textContent = t('fracoes.badgeEq', { a: fracA, b: fracB });
    } else if (approxEqual(sumA, 1) || approxEqual(sumB, 1)) {
      eqBadge.classList.add('is-equal');
      if (approxEqual(sumA, 1) && approxEqual(sumB, 1)) eqBadge.textContent = t('fracoes.badgeWholeBoth');
      else if (approxEqual(sumA, 1)) eqBadge.textContent = t('fracoes.badgeWholeA');
      else eqBadge.textContent = t('fracoes.badgeWholeB');
    } else if (sumA > 1 + EPS || sumB > 1 + EPS) {
      eqBadge.textContent = t('fracoes.badgeOver');
    } else {
      eqBadge.textContent = t('fracoes.badgeDefault');
    }
  }

  function buildPalette() {
    paletteGrid.innerHTML = '';
    DENOMINATORS.forEach((denom) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-piece-btn';
      btn.dataset.denom = String(denom);
      btn.style.backgroundColor = COLORS[denom];
      btn.textContent = `1/${denom}`;

      let startX = 0;
      let startY = 0;
      let moved = false;
      let ghost = null;
      let pointerId = null;

      function clearDropHighlights() {
        railAEl.classList.remove('is-drop-over');
        railBEl.classList.remove('is-drop-over');
      }

      function hitRail(clientX, clientY) {
        const rA = railAEl.getBoundingClientRect();
        if (clientX >= rA.left && clientX <= rA.right && clientY >= rA.top && clientY <= rA.bottom) return 'A';
        const rB = railBEl.getBoundingClientRect();
        if (clientX >= rB.left && clientX <= rB.right && clientY >= rB.top && clientY <= rB.bottom) return 'B';
        return null;
      }

      function cleanup() {
        if (ghost) { ghost.remove(); ghost = null; }
        clearDropHighlights();
        pointerId = null;
      }

      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        moved = false;
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      });

      btn.addEventListener('pointermove', (e) => {
        if (e.pointerId !== pointerId) return;
        if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) {
          moved = true;
          ghost = document.createElement('div');
          ghost.className = 'drag-ghost is-frac';
          ghost.style.backgroundColor = COLORS[denom];
          ghost.textContent = `1/${denom}`;
          document.body.appendChild(ghost);
        }
        if (moved && ghost) {
          ghost.style.left = `${e.clientX}px`;
          ghost.style.top = `${e.clientY}px`;
          clearDropHighlights();
          const hit = hitRail(e.clientX, e.clientY);
          if (hit === 'A' && !state.lockA) railAEl.classList.add('is-drop-over');
          if (hit === 'B') railBEl.classList.add('is-drop-over');
        }
      });

      btn.addEventListener('pointerup', (e) => {
        if (e.pointerId !== pointerId) return;
        const wasMoved = moved;
        const hit = hitRail(e.clientX, e.clientY);
        cleanup();
        if (!wasMoved) addPiece(state.selectedRail, denom);
        else if (hit) { selectRail(hit); addPiece(hit, denom); }
      });

      btn.addEventListener('pointercancel', cleanup);
      btn.addEventListener('click', (e) => { if (e.detail === 0) addPiece(state.selectedRail, denom); });
      paletteGrid.appendChild(btn);
    });
  }

  buildPalette();

  headerApi = window.MatbenUI.renderModuleHeader(headerContainer, {
    moduleId: MODULE_ID,
    titleKey: 'fracoes.title',
    subtitleKey: 'fracoes.subtitle'
  });

  challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: challengeContainer,
    freeInstructionKey: 'fracoes.freeInstruction',
    challenges: CHALLENGES,
    onGenerateRandom: generateRandomChallenge,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      state.activeChallenge = activeChallenge;
      if (activeChallenge) {
        state.rails.A = activeChallenge.initial.A.slice();
        state.rails.B = activeChallenge.initial.B.slice();
        state.selectedRail = activeChallenge.initial.selected;
        state.lockA = Boolean(activeChallenge.initial.lockA);
      } else {
        state.rails.A = [2];
        state.rails.B = [];
        state.selectedRail = 'B';
        state.lockA = false;
      }
      render();
    }
  });

  btnSelectA.addEventListener('click', () => selectRail('A'));
  btnSelectB.addEventListener('click', () => selectRail('B'));
  railAEl.addEventListener('click', () => selectRail('A'));
  railBEl.addEventListener('click', () => selectRail('B'));
  btnSubA.addEventListener('click', () => subdivideRail('A'));
  btnSubB.addEventListener('click', () => subdivideRail('B'));
  btnClearA.addEventListener('click', () => clearRail('A'));
  btnClearB.addEventListener('click', () => clearRail('B'));

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
