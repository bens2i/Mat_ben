/**
 * mod-balanca.js — Módulo 5: Balança de Equações
 * Balança de dois pratos com física visual de inclinação, caixa misteriosa x (inteiro positivo),
 * pesos 1, operações simultâneas nos dois pratos até isolar x e 3 desafios guiados.
 */
(function () {
  'use strict';

  const MODULE_ID = 'balanca';
  const MAX_ONES_PER_PAN = 20;
  const MAX_X_PER_PAN = 6;

  const CHALLENGES = [
    {
      id: 1,
      instruction: 'Desafio 1: Descubra o peso de x em x + 3 = 7 retirando pesos dos dois pratos até isolar x.',
      initial: { hiddenX: 4, leftX: 1, leftOnes: 3, rightX: 0, rightOnes: 7 },
      successMessage: 'Boa! Ao tirar 3 de cada prato, a balança continuou equilibrada e mostrou que x = 4!'
    },
    {
      id: 2,
      instruction: 'Desafio 2: Em 3x = 9, divida os dois pratos igualmente para descobrir quanto vale 1 caixa x.',
      initial: { hiddenX: 3, leftX: 3, leftOnes: 0, rightX: 0, rightOnes: 9 },
      successMessage: 'Excelente! Dividindo os dois pratos por 3, descobrimos que cada caixa x vale 3!'
    },
    {
      id: 3,
      instruction: 'Desafio 3: Resolva 2x + 2 = 12 retirando pesos iguais e depois dividindo os dois pratos!',
      initial: { hiddenX: 5, leftX: 2, leftOnes: 2, rightX: 0, rightOnes: 12 },
      successMessage: 'Incrível! Primeiro tiramos 2 de cada lado (2x = 10) e depois dividimos por 2: x = 5!'
    }
  ];

  const state = {
    hiddenX: 3, // Sempre inteiro positivo (>= 1)
    leftX: 1,
    leftOnes: 2,
    rightX: 0,
    rightOnes: 5,
    activeChallenge: null
  };

  // DOM
  const headerContainer = document.getElementById('module-header');
  const challengeContainer = document.getElementById('challenge-container');
  const eqMain = document.getElementById('bal-eq-main');
  const statusPill = document.getElementById('bal-status-pill');

  const beamAssembly = document.getElementById('scale-beam-assembly');
  const panLeftWrap = document.getElementById('pan-left-wrap');
  const panRightWrap = document.getElementById('pan-right-wrap');
  const panLeftItems = document.getElementById('pan-left-items');
  const panRightItems = document.getElementById('pan-right-items');

  const controlsGrid = document.getElementById('controls-grid');
  const freeControlsCard = document.getElementById('free-controls-card');

  const btnBothSub1 = document.getElementById('btn-both-sub-1');
  const btnBothAdd1 = document.getElementById('btn-both-add-1');
  const btnBothDiv2 = document.getElementById('btn-both-div-2');
  const btnBothDiv3 = document.getElementById('btn-both-div-3');
  const btnBothSubX = document.getElementById('btn-both-sub-x');
  const btnResetScale = document.getElementById('btn-reset-scale');

  const btnLeftAdd1 = document.getElementById('btn-left-add-1');
  const btnLeftSub1 = document.getElementById('btn-left-sub-1');
  const btnLeftAddX = document.getElementById('btn-left-add-x');
  const btnLeftSubX = document.getElementById('btn-left-sub-x');
  const btnRightAdd1 = document.getElementById('btn-right-add-1');
  const btnRightSub1 = document.getElementById('btn-right-sub-1');
  const btnRightAddX = document.getElementById('btn-right-add-x');
  const btnRightSubX = document.getElementById('btn-right-sub-x');

  let headerApi = null;
  let challengeCtrl = null;

  function ensureValidHiddenX(val) {
    const n = Math.floor(Number(val));
    return Number.isInteger(n) && n >= 1 ? n : 1;
  }

  function getPanWeight(xCount, onesCount) {
    return xCount * state.hiddenX + onesCount;
  }

  function formatSideHTML(xCount, onesCount) {
    const parts = [];
    if (xCount > 0) {
      const label = xCount === 1 ? 'x' : `${xCount}x`;
      parts.push(`<span class="eq-x">${label}</span>`);
    }
    if (onesCount > 0) {
      parts.push(`<span class="eq-one">${onesCount}</span>`);
    }
    if (parts.length === 0) {
      return '0';
    }
    return parts.join(' + ');
  }

  function isXIsolated() {
    const leftW = getPanWeight(state.leftX, state.leftOnes);
    const rightW = getPanWeight(state.rightX, state.rightOnes);
    if (leftW !== rightW) return false;

    const isolatedLeft = state.leftX === 1 && state.leftOnes === 0 && state.rightX === 0 && state.rightOnes === state.hiddenX;
    const isolatedRight = state.rightX === 1 && state.rightOnes === 0 && state.leftX === 0 && state.leftOnes === state.hiddenX;
    return isolatedLeft || isolatedRight;
  }

  function canDivideBothBy(divisor) {
    return (
      state.leftX % divisor === 0 &&
      state.leftOnes % divisor === 0 &&
      state.rightX % divisor === 0 &&
      state.rightOnes % divisor === 0 &&
      (state.leftX >= divisor || state.rightX >= divisor)
    );
  }

  function applyState(cfg) {
    state.hiddenX = ensureValidHiddenX(cfg.hiddenX);
    state.leftX = cfg.leftX;
    state.leftOnes = cfg.leftOnes;
    state.rightX = cfg.rightX;
    state.rightOnes = cfg.rightOnes;
    render();
  }

  function evaluateChallenge() {
    const ch = state.activeChallenge;
    if (!ch) return;

    if (isXIsolated()) {
      challengeCtrl.markCurrentCompleted(ch.successMessage);
      return;
    }

    if (state.leftOnes > 0 && state.rightOnes > 0) {
      challengeCtrl.showHint('Ainda há pesos junto com x. Retire 1 dos dois pratos para deixar x sozinho!');
    } else if (state.leftX > 1 && canDivideBothBy(state.leftX)) {
      challengeCtrl.showHint(`Você tem ${state.leftX} caixas x! Use "÷ ${state.leftX} nos dois pratos" para descobrir 1 caixa x.`);
    } else if (state.leftX > 0 && state.rightX > 0) {
      challengeCtrl.showHint('Há caixas x nos dois lados. Use "− x nos dois pratos" para simplificar.');
    }
  }

  function renderPanItems(container, xCount, onesCount) {
    container.innerHTML = '';
    for (let i = 0; i < xCount; i++) {
      const box = document.createElement('span');
      box.className = 'item-x';
      box.textContent = 'x';
      box.setAttribute('aria-label', 'Caixa misteriosa x');
      container.appendChild(box);
    }
    for (let i = 0; i < onesCount; i++) {
      const w = document.createElement('span');
      w.className = 'item-one';
      w.textContent = '1';
      w.setAttribute('aria-label', 'Peso de valor 1');
      container.appendChild(w);
    }
  }

  function render() {
    const leftW = getPanWeight(state.leftX, state.leftOnes);
    const rightW = getPanWeight(state.rightX, state.rightOnes);
    const diff = rightW - leftW; // positivo => inclina para a direita

    // Inclinação física limitada a ±14 graus
    const angle = Math.max(-14, Math.min(14, diff * 2.4));
    beamAssembly.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    panLeftWrap.style.transform = `rotate(${(-angle).toFixed(2)}deg)`;
    panRightWrap.style.transform = `rotate(${(-angle).toFixed(2)}deg)`;

    // Peças nos pratos
    renderPanItems(panLeftItems, state.leftX, state.leftOnes);
    renderPanItems(panRightItems, state.rightX, state.rightOnes);

    // Equação dinâmica fiel aos pratos
    const sign = leftW === rightW ? '=' : leftW > rightW ? '>' : '<';
    eqMain.innerHTML = `${formatSideHTML(state.leftX, state.leftOnes)} ${sign} ${formatSideHTML(state.rightX, state.rightOnes)}`;

    // Status de equilíbrio (sempre não-punitivo)
    statusPill.classList.toggle('is-balanced', leftW === rightW);
    if (leftW === rightW) {
      statusPill.textContent = isXIsolated()
        ? `Equilibrada! Você isolou x = ${state.hiddenX}!`
        : 'Balança equilibrada (=)';
    } else if (leftW > rightW) {
      statusPill.textContent = 'Prato esquerdo mais pesado (>) — ajuste os pesos para equilibrar';
    } else {
      statusPill.textContent = 'Prato direito mais pesado (<) — ajuste os pesos para equilibrar';
    }

    // Estado dos botões simultâneos
    btnBothSub1.disabled = !(state.leftOnes >= 1 && state.rightOnes >= 1);
    btnBothAdd1.disabled = !(state.leftOnes < MAX_ONES_PER_PAN && state.rightOnes < MAX_ONES_PER_PAN);
    btnBothDiv2.disabled = !canDivideBothBy(2);
    btnBothDiv3.disabled = !canDivideBothBy(3);
    btnBothSubX.disabled = !(state.leftX >= 1 && state.rightX >= 1);

    // Controles do Modo Livre visíveis apenas fora dos desafios
    const isFree = !state.activeChallenge;
    freeControlsCard.hidden = !isFree;
    controlsGrid.classList.toggle('has-free-controls', isFree);

    if (isFree) {
      btnLeftAdd1.disabled = state.leftOnes >= MAX_ONES_PER_PAN;
      btnLeftSub1.disabled = state.leftOnes <= 0;
      btnLeftAddX.disabled = state.leftX >= MAX_X_PER_PAN;
      btnLeftSubX.disabled = state.leftX <= 0;
      btnRightAdd1.disabled = state.rightOnes >= MAX_ONES_PER_PAN;
      btnRightSub1.disabled = state.rightOnes <= 0;
      btnRightAddX.disabled = state.rightX >= MAX_X_PER_PAN;
      btnRightSubX.disabled = state.rightX <= 0;
    }
  }

  // Ações simultâneas
  btnBothSub1.addEventListener('click', () => {
    if (state.leftOnes >= 1 && state.rightOnes >= 1) {
      state.leftOnes -= 1;
      state.rightOnes -= 1;
      render();
      evaluateChallenge();
    }
  });

  btnBothAdd1.addEventListener('click', () => {
    if (state.leftOnes < MAX_ONES_PER_PAN && state.rightOnes < MAX_ONES_PER_PAN) {
      state.leftOnes += 1;
      state.rightOnes += 1;
      render();
      evaluateChallenge();
    }
  });

  btnBothDiv2.addEventListener('click', () => {
    if (canDivideBothBy(2)) {
      state.leftX /= 2;
      state.leftOnes /= 2;
      state.rightX /= 2;
      state.rightOnes /= 2;
      render();
      evaluateChallenge();
    }
  });

  btnBothDiv3.addEventListener('click', () => {
    if (canDivideBothBy(3)) {
      state.leftX /= 3;
      state.leftOnes /= 3;
      state.rightX /= 3;
      state.rightOnes /= 3;
      render();
      evaluateChallenge();
    }
  });

  btnBothSubX.addEventListener('click', () => {
    if (state.leftX >= 1 && state.rightX >= 1) {
      state.leftX -= 1;
      state.rightX -= 1;
      render();
      evaluateChallenge();
    }
  });

  // Ações do Modo Livre (pratos individuais para sentir a inclinação)
  btnLeftAdd1.addEventListener('click', () => {
    if (state.leftOnes < MAX_ONES_PER_PAN) { state.leftOnes += 1; render(); }
  });
  btnLeftSub1.addEventListener('click', () => {
    if (state.leftOnes > 0) { state.leftOnes -= 1; render(); }
  });
  btnLeftAddX.addEventListener('click', () => {
    if (state.leftX < MAX_X_PER_PAN) { state.leftX += 1; render(); }
  });
  btnLeftSubX.addEventListener('click', () => {
    if (state.leftX > 0) { state.leftX -= 1; render(); }
  });
  btnRightAdd1.addEventListener('click', () => {
    if (state.rightOnes < MAX_ONES_PER_PAN) { state.rightOnes += 1; render(); }
  });
  btnRightSub1.addEventListener('click', () => {
    if (state.rightOnes > 0) { state.rightOnes -= 1; render(); }
  });
  btnRightAddX.addEventListener('click', () => {
    if (state.rightX < MAX_X_PER_PAN) { state.rightX += 1; render(); }
  });
  btnRightSubX.addEventListener('click', () => {
    if (state.rightX > 0) { state.rightX -= 1; render(); }
  });

  btnResetScale.addEventListener('click', () => {
    if (state.activeChallenge) {
      applyState(state.activeChallenge.initial);
    } else {
      applyState({ hiddenX: 3, leftX: 1, leftOnes: 2, rightX: 0, rightOnes: 5 });
    }
    challengeCtrl.clearFeedback(true);
  });

  // Inicialização
  headerApi = window.MathLabUI.renderModuleHeader(headerContainer, {
    moduleId: MODULE_ID,
    title: '5. Balança de Equações',
    subtitle: 'Equilibre os dois pratos e isole a caixa misteriosa x.'
  });

  challengeCtrl = window.MathLabUI.createChallengeController({
    moduleId: MODULE_ID,
    container: challengeContainer,
    freeInstruction: 'Mexa nos dois pratos ao mesmo tempo para manter a balança equilibrada e descobrir o valor de x.',
    challenges: CHALLENGES,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      state.activeChallenge = activeChallenge;
      if (activeChallenge) {
        applyState(activeChallenge.initial);
      } else {
        applyState({ hiddenX: 3, leftX: 1, leftOnes: 2, rightX: 0, rightOnes: 5 });
      }
    }
  });

  render();
})();
