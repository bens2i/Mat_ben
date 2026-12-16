/**
 * mod-divisao.js — Módulo 4: Divisão Visual (Bilíngue Matben)
 * Distribuição de itens em grupos iguais com destaque para o resto.
 * Invariante: quociente * divisor + resto === dividendo e 0 <= resto < divisor.
 */
(function () {
  'use strict';

  const MODULE_ID = 'divisao';
  const t = (key, params) => window.MatbenI18n.t(key, params);

  const state = {
    dividend: 12,
    divisor: 3,
    dealtPerGroup: 0
  };

  const eqMain = document.getElementById('div-eq-main');
  const eqSub = document.getElementById('div-eq-sub');
  const sliderDiv = document.getElementById('slider-dividend');
  const sliderGrp = document.getElementById('slider-divisor');
  const valDiv = document.getElementById('val-dividend');
  const valGrp = document.getElementById('val-divisor');
  const btnDivDec = document.getElementById('btn-div-dec');
  const btnDivInc = document.getElementById('btn-div-inc');
  const btnGrpDec = document.getElementById('btn-grp-dec');
  const btnGrpInc = document.getElementById('btn-grp-inc');
  const btnDealRound = document.getElementById('btn-deal-round');
  const btnDealAll = document.getElementById('btn-deal-all');
  const btnCollect = document.getElementById('btn-collect');
  const poolBox = document.getElementById('pool-box');
  const poolTitle = document.getElementById('pool-title');
  const poolTokens = document.getElementById('pool-tokens');
  const groupsGrid = document.getElementById('groups-grid');

  const headerApi = window.MatbenUI.renderModuleHeader(
    document.getElementById('module-header'),
    {
      moduleId: MODULE_ID,
      titleKey: 'divisao.title',
      subtitleKey: 'divisao.subtitle'
    }
  );

  const CHALLENGES = [
    { id: 1, instructionKey: 'divisao.c1' },
    { id: 2, instructionKey: 'divisao.c2' },
    { id: 3, instructionKey: 'divisao.c3' }
  ];

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'divisao.freeInstruction',
    challenges: CHALLENGES,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode) => {
      if (mode === 1) {
        state.dividend = 12;
        state.divisor = 3;
      } else if (mode === 2) {
        state.dividend = 14;
        state.divisor = 4;
      } else if (mode === 3) {
        state.dividend = 15;
        state.divisor = 4;
      } else {
        state.dividend = 12;
        state.divisor = 3;
      }
      state.dealtPerGroup = 0;
      render();
    }
  });

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function getPoolCount() {
    return state.dividend - state.dealtPerGroup * state.divisor;
  }

  function isFullyDealt() {
    const left = getPoolCount();
    return left >= 0 && left < state.divisor;
  }

  function setParams(dividend, divisor) {
    state.dividend = clamp(dividend, 2, 36);
    state.divisor = clamp(divisor, 2, 6);
    state.dealtPerGroup = 0;
    render();
    evaluateChallenge();
  }

  function dealRound() {
    if (getPoolCount() >= state.divisor) {
      state.dealtPerGroup += 1;
      render();
      evaluateChallenge();
    }
  }

  function dealAll() {
    state.dealtPerGroup = Math.floor(state.dividend / state.divisor);
    render();
    evaluateChallenge();
  }

  function collectAll() {
    state.dealtPerGroup = 0;
    render();
    evaluateChallenge();
  }

  function evaluateChallenge() {
    const mode = challengeCtrl.getMode();
    if (mode === 'free') return;

    const { dividend, divisor, dealtPerGroup } = state;
    const left = getPoolCount();
    const done = isFullyDealt();
    const q = Math.floor(dividend / divisor);
    const r = dividend % divisor;

    // Garantia da invariante matemática
    if (q * divisor + r !== dividend || r < 0 || r >= divisor) return;

    if (mode === 1) {
      if (dividend !== 12 || divisor !== 3) {
        challengeCtrl.showHint(t('divisao.hintSetTarget', { div: 12, d: 3 }));
      } else if (!done) {
        challengeCtrl.showHint(t('divisao.hintKeepDistributing', { left }));
      } else {
        challengeCtrl.markCurrentCompleted(t('divisao.success1'));
      }
    } else if (mode === 2) {
      if (dividend !== 14 || divisor !== 4) {
        challengeCtrl.showHint(t('divisao.hintSetTarget', { div: 14, d: 4 }));
      } else if (!done) {
        challengeCtrl.showHint(t('divisao.hintKeepDistributing', { left }));
      } else {
        challengeCtrl.markCurrentCompleted(t('divisao.success2'));
      }
    } else if (mode === 3) {
      if (dividend !== 15) {
        challengeCtrl.showHint(t('divisao.hintSet15'));
      } else if (!done) {
        challengeCtrl.showHint(t('divisao.hintKeepDistributing', { left }));
      } else if (left === 0) {
        challengeCtrl.markCurrentCompleted(t('divisao.success3', { d: divisor, q: dealtPerGroup }));
      } else {
        challengeCtrl.showHint(t('divisao.hintHasRemainder', { d: divisor, r: left }));
      }
    }
  }

  function render() {
    const { dividend, divisor, dealtPerGroup } = state;
    const left = getPoolCount();
    const fullyDealt = isFullyDealt();

    sliderDiv.value = String(dividend);
    sliderGrp.value = String(divisor);
    valDiv.textContent = String(dividend);
    valGrp.textContent = String(divisor);
    btnDivDec.disabled = dividend <= 2;
    btnDivInc.disabled = dividend >= 36;
    btnGrpDec.disabled = divisor <= 2;
    btnGrpInc.disabled = divisor >= 6;
    btnDealRound.disabled = fullyDealt;
    btnDealAll.disabled = fullyDealt;
    btnCollect.disabled = dealtPerGroup === 0;

    if (fullyDealt) {
      eqMain.textContent = t('divisao.eqFinal', { div: dividend, d: divisor, q: dealtPerGroup, r: left });
      eqSub.textContent = t('divisao.eqCheck', { q: dealtPerGroup, d: divisor, r: left, div: dividend });
    } else {
      eqMain.textContent = t('divisao.eqPartial', { div: dividend, d: divisor, q: dealtPerGroup, left });
      eqSub.textContent = t('divisao.eqCheck', { q: dealtPerGroup, d: divisor, r: left, div: dividend });
    }

    poolBox.classList.remove('is-remainder', 'is-exact');
    if (fullyDealt && left > 0) {
      poolBox.classList.add('is-remainder');
      poolTitle.textContent = t('divisao.remainderTitle', { n: left });
    } else if (fullyDealt && left === 0) {
      poolBox.classList.add('is-exact');
      poolTitle.textContent = t('divisao.exactPool');
    } else {
      poolTitle.textContent = t('divisao.poolTitle', { n: left });
    }

    poolTokens.innerHTML = '';
    for (let i = 0; i < left; i++) {
      const tok = document.createElement('span');
      tok.className = 'div-token' + (fullyDealt ? ' is-rem' : '');
      poolTokens.appendChild(tok);
    }

    groupsGrid.innerHTML = '';
    for (let g = 1; g <= divisor; g++) {
      const card = document.createElement('div');
      card.className = 'group-card';

      const hdr = document.createElement('div');
      hdr.className = 'group-header';
      const title = document.createElement('span');
      title.textContent = t('divisao.groupLabel', { n: g });
      const count = document.createElement('span');
      count.className = 'group-count';
      count.textContent = String(dealtPerGroup);
      hdr.append(title, count);

      const wrap = document.createElement('div');
      wrap.className = 'tokens-wrap';
      for (let i = 0; i < dealtPerGroup; i++) {
        const tok = document.createElement('span');
        tok.className = 'div-token';
        wrap.appendChild(tok);
      }

      card.append(hdr, wrap);
      groupsGrid.appendChild(card);
    }
  }

  sliderDiv.addEventListener('input', () => setParams(Number(sliderDiv.value), state.divisor));
  sliderGrp.addEventListener('input', () => setParams(state.dividend, Number(sliderGrp.value)));
  btnDivDec.addEventListener('click', () => setParams(state.dividend - 1, state.divisor));
  btnDivInc.addEventListener('click', () => setParams(state.dividend + 1, state.divisor));
  btnGrpDec.addEventListener('click', () => setParams(state.dividend, state.divisor - 1));
  btnGrpInc.addEventListener('click', () => setParams(state.dividend, state.divisor + 1));
  btnDealRound.addEventListener('click', dealRound);
  btnDealAll.addEventListener('click', dealAll);
  btnCollect.addEventListener('click', collectAll);

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
