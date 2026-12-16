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

  const CHALLENGES = [
    {
      id: 1,
      instructionKey: 'fracoes.c1',
      initial: { A: [], B: [], selected: 'A', lockA: false },
      check: (s) => {
        const sumA = sumPiecesFloat(s.rails.A);
        return s.rails.A.length > 0 && s.rails.A.every((d) => d === 4) && approxEqual(sumA, 1);
      },
      hint: (s) => {
        if (s.rails.A.some((d) => d !== 4)) return t('fracoes.hint1Only4');
        if (sumPiecesFloat(s.rails.A) < 1 - EPS) return t('fracoes.hint1More', { n: s.rails.A.length });
        return t('fracoes.hint1Over');
      },
      successKey: 'fracoes.success1'
    },
    {
      id: 2,
      instructionKey: 'fracoes.c2',
      initial: { A: [2], B: [], selected: 'B', lockA: true },
      check: (s) => {
        const sumA = sumPiecesFloat(s.rails.A);
        const sumB = sumPiecesFloat(s.rails.B);
        return s.rails.B.length >= 2 && !s.rails.B.includes(2) && approxEqual(sumA, sumB);
      },
      hint: (s) => {
        if (s.rails.B.includes(2)) return t('fracoes.hint2NoHalf');
        if (sumPiecesFloat(s.rails.B) < 0.5 - EPS) return t('fracoes.hint2Less');
        return t('fracoes.hint2More');
      },
      successKey: 'fracoes.success2'
    },
    {
      id: 3,
      instructionKey: 'fracoes.c3',
      initial: { A: [], B: [], selected: 'A', lockA: false },
      check: (s) => {
        const sumA = sumPiecesFloat(s.rails.A);
        const distinct = new Set(s.rails.A).size;
        return distinct >= 2 && approxEqual(sumA, 0.75);
      },
      hint: (s) => {
        const sumA = sumPiecesFloat(s.rails.A);
        const distinct = new Set(s.rails.A).size;
        const sumStr = formatExact(sumPiecesExact(s.rails.A));
        if (approxEqual(sumA, 0.75) && distinct < 2) return t('fracoes.hint3Diff');
        if (sumA < 0.75 - EPS) return t('fracoes.hint3Less', { sum: sumStr });
        return t('fracoes.hint3More', { sum: sumStr });
      },
      successKey: 'fracoes.success3'
    }
  ];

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
      challengeCtrl.markCurrentCompleted(t(ch.successKey));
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
