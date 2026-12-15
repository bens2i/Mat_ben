/**
 * mod-fracoes.js — Módulo 3: Barras de Frações
 * Barra inteira (1), 2 trilhos magnéticos (A e B), peças 1/2..1/12 com cores fixas,
 * subdivisão, arraste via Pointer Events e comparação de equivalência com Math.abs(a - b) < 1e-6.
 */
(function () {
  'use strict';

  const MODULE_ID = 'fracoes';
  const EPS = 1e-6;
  const DENOMINATORS = [2, 3, 4, 6, 8, 10, 12];

  const COLORS = {
    2: '#2563EB',
    3: '#0E7490',
    4: '#047857',
    6: '#7C3AED',
    8: '#B45309',
    10: '#BE185D',
    12: '#4F46E5'
  };

  function approxEqual(a, b) {
    return Math.abs(a - b) < EPS;
  }

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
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
    for (const d of pieces) {
      commonDen = lcm(commonDen, d);
    }
    let num = 0;
    for (const d of pieces) {
      num += commonDen / d;
    }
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
      instruction: 'Desafio 1: Complete exatamente 1 inteiro no Trilho A usando apenas peças de 1/4.',
      initial: { A: [], B: [], selected: 'A', lockA: false },
      check: (s) => {
        const sumA = sumPiecesFloat(s.rails.A);
        return s.rails.A.length > 0 && s.rails.A.every((d) => d === 4) && approxEqual(sumA, 1);
      },
      hint: (s) => {
        if (s.rails.A.some((d) => d !== 4)) {
          return 'Use apenas peças de 1/4 no Trilho A. Toque nas outras peças para removê-las.';
        }
        const sumA = sumPiecesFloat(s.rails.A);
        if (sumA < 1 - EPS) {
          return `Você colocou ${s.rails.A.length}/4 no Trilho A. Ainda cabe mais para completar 1 inteiro!`;
        }
        return 'Passou de 1 inteiro! Toque em uma peça do Trilho A para remover a sobra.';
      },
      successMessage: 'Perfeito! 4 peças de 1/4 completam exatamente 1 inteiro (4/4 = 1)!'
    },
    {
      id: 2,
      instruction: 'Desafio 2: O Trilho A tem 1/2. Monte uma fração equivalente no Trilho B sem usar 1/2.',
      initial: { A: [2], B: [], selected: 'B', lockA: true },
      check: (s) => {
        const sumA = sumPiecesFloat(s.rails.A);
        const sumB = sumPiecesFloat(s.rails.B);
        return s.rails.B.length >= 2 && !s.rails.B.includes(2) && approxEqual(sumA, sumB);
      },
      hint: (s) => {
        if (s.rails.B.includes(2)) {
          return 'Tente montar a mesma largura de 1/2 usando peças menores (como 1/4, 1/6 ou 1/8)!';
        }
        const sumB = sumPiecesFloat(s.rails.B);
        if (sumB < 0.5 - EPS) {
          return 'A barra do Trilho B ainda está menor que 1/2. Encaixe mais peças!';
        }
        return 'A barra do Trilho B passou da largura de 1/2. Toque em uma peça para ajustar.';
      },
      successMessage: 'Demais! Mesmo com pedaços menores, a largura ficou igual a 1/2 — são frações equivalentes!'
    },
    {
      id: 3,
      instruction: 'Desafio 3: No Trilho A, forme exatamente 3/4 juntando peças de tamanhos diferentes (ex: 1/2 + 1/4).',
      initial: { A: [], B: [], selected: 'A', lockA: false },
      check: (s) => {
        const sumA = sumPiecesFloat(s.rails.A);
        const distinct = new Set(s.rails.A).size;
        return distinct >= 2 && approxEqual(sumA, 0.75);
      },
      hint: (s) => {
        const sumA = sumPiecesFloat(s.rails.A);
        const distinct = new Set(s.rails.A).size;
        if (approxEqual(sumA, 0.75) && distinct < 2) {
          return 'Você chegou em 3/4! Agora tente usar pelo menos dois tamanhos diferentes (ex: 1/2 + 1/4).';
        }
        if (sumA < 0.75 - EPS) {
          return `Soma atual no Trilho A: ${formatExact(sumPiecesExact(s.rails.A))}. Falta um pouco para chegar em 3/4.`;
        }
        return `Soma atual no Trilho A: ${formatExact(sumPiecesExact(s.rails.A))}. Passou de 3/4 — toque em uma peça para retirar.`;
      },
      successMessage: 'Excelente! Você somou frações de tamanhos diferentes e formou exatamente 3/4!'
    }
  ];

  const state = {
    rails: { A: [], B: [] },
    selectedRail: 'A',
    lockA: false,
    activeChallenge: null
  };

  // DOM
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
      challengeCtrl.showHint('Neste desafio, o Trilho A é a referência (1/2). Monte sua resposta no Trilho B!');
      return;
    }
    const currentSum = sumPiecesFloat(state.rails[railId]);
    if (currentSum + 1 / denom > 1.25 + EPS) {
      challengeCtrl.showHint('Este trilho já passou bastante de 1 inteiro. Retire uma peça antes de adicionar mais.');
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
      challengeCtrl.showInfo('As peças deste trilho já estão no menor tamanho suportado.');
      return;
    }
    const doubled = pieces[idx] * 2;
    pieces.splice(idx, 1, doubled, doubled);
    challengeCtrl.showInfo(`1/${doubled / 2} foi subdividida em 1/${doubled} + 1/${doubled}!`);
    render();
    evaluateChallenge(true);
  }

  function evaluateChallenge(preserveInfo) {
    const ch = state.activeChallenge;
    if (!ch) return;

    if (ch.check(state)) {
      challengeCtrl.markCurrentCompleted(ch.successMessage);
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
      const msg = locked ? 'Referência vazia' : 'Toque ou arraste peças de fração para cá';
      railEl.appendChild(window.MathLabUI.createElement('span', 'rail-placeholder', msg));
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
      btn.title = locked ? 'Peça de referência do desafio' : `1/${denom} — toque para remover`;
      btn.setAttribute('aria-label', locked ? `Referência 1/${denom}` : `Peça 1/${denom}. Toque para remover.`);
      if (!locked) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          removePiece(railId, idx);
        });
      }
      railEl.appendChild(btn);
    });

    if (sumFloat > 1 + EPS) {
      railEl.scrollLeft = railEl.scrollWidth;
    }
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

    eqMain.textContent = `Trilho A: ${fracA}  |  Trilho B: ${fracB}`;

    eqBadge.classList.remove('is-equal');
    if (sumA > EPS && sumB > EPS && approxEqual(sumA, sumB)) {
      eqBadge.classList.add('is-equal');
      eqBadge.textContent = `Equivalentes! Trilho A (${fracA}) e Trilho B (${fracB}) têm a mesma largura!`;
    } else if (approxEqual(sumA, 1) || approxEqual(sumB, 1)) {
      eqBadge.classList.add('is-equal');
      const who = approxEqual(sumA, 1) && approxEqual(sumB, 1)
        ? 'Os dois trilhos completaram'
        : approxEqual(sumA, 1) ? 'Trilho A completou' : 'Trilho B completou';
      eqBadge.textContent = `${who} exatamente 1 inteiro!`;
    } else if (sumA > 1 + EPS || sumB > 1 + EPS) {
      eqBadge.textContent = 'Um trilho passou da marca de 1 inteiro — toque em uma peça para ajustar.';
    } else {
      eqBadge.textContent = 'Compare as larguras das barras em relação ao 1 inteiro acima';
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
      btn.setAttribute('aria-label', `Adicionar peça de 1/${denom}`);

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
        if (clientX >= rA.left && clientX <= rA.right && clientY >= rA.top && clientY <= rA.bottom) {
          return 'A';
        }
        const rB = railBEl.getBoundingClientRect();
        if (clientX >= rB.left && clientX <= rB.right && clientY >= rB.top && clientY <= rB.bottom) {
          return 'B';
        }
        return null;
      }

      function cleanup() {
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        clearDropHighlights();
        pointerId = null;
      }

      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        moved = false;
        try {
          btn.setPointerCapture(e.pointerId);
        } catch (_) {}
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

        if (!wasMoved) {
          addPiece(state.selectedRail, denom);
        } else if (hit) {
          selectRail(hit);
          addPiece(hit, denom);
        }
      });

      btn.addEventListener('pointercancel', cleanup);

      btn.addEventListener('click', (e) => {
        if (e.detail === 0) {
          addPiece(state.selectedRail, denom);
        }
      });

      paletteGrid.appendChild(btn);
    });
  }

  // Inicialização
  buildPalette();

  headerApi = window.MathLabUI.renderModuleHeader(headerContainer, {
    moduleId: MODULE_ID,
    title: '3. Barras de Frações',
    subtitle: 'Compare pedaços coloridos e descubra frações equivalentes.'
  });

  challengeCtrl = window.MathLabUI.createChallengeController({
    moduleId: MODULE_ID,
    container: challengeContainer,
    freeInstruction: 'Encaixe peças nos Trilhos A e B para comparar tamanhos e descobrir frações equivalentes.',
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

  // Estado inicial no modo livre (1/2 no Trilho A para convidar à comparação)
  state.rails.A = [2];
  state.selectedRail = 'B';
  render();
})();
