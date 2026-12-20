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
    { id: 1, level: 'easy', type: 'deal', dividend: 12, divisor: 3, initDiv: 12, initGrp: 3, instructionKey: 'divisao.c1', successKey: 'divisao.success1' },
    { id: 2, level: 'easy', type: 'deal', dividend: 10, divisor: 2, initDiv: 10, initGrp: 2, instructionKey: 'divisao.c2', successKey: 'divisao.success2' },
    { id: 3, level: 'easy', type: 'deal', dividend: 20, divisor: 4, initDiv: 20, initGrp: 4, instructionKey: 'divisao.c3', successKey: 'divisao.success3' },
    { id: 4, level: 'medium', type: 'deal', dividend: 14, divisor: 4, initDiv: 14, initGrp: 4, instructionKey: 'divisao.c4', successKey: 'divisao.success4' },
    { id: 5, level: 'medium', type: 'findExact', dividend: 15, initDiv: 15, initGrp: 4, instructionKey: 'divisao.c5', successKey: 'divisao.success5' },
    { id: 6, level: 'medium', type: 'deal', dividend: 23, divisor: 5, initDiv: 23, initGrp: 5, instructionKey: 'divisao.c6', successKey: 'divisao.success6' },
    { id: 7, level: 'medium', type: 'inverseQR', divisor: 4, reqQ: 6, reqR: 0, initDiv: 12, initGrp: 4, instructionKey: 'divisao.c7', successKey: 'divisao.success7' },
    { id: 8, level: 'hard', type: 'targetRem', divisor: 5, reqR: 4, initDiv: 15, initGrp: 5, instructionKey: 'divisao.c8', successKey: 'divisao.success8' },
    { id: 9, level: 'hard', type: 'findExact', dividend: 24, forbidDivisors: [2, 4], initDiv: 24, initGrp: 5, instructionKey: 'divisao.c9', successKey: 'divisao.success9' },
    { id: 10, level: 'hard', type: 'inverseQR', divisor: 6, reqQ: 5, reqR: 3, initDiv: 18, initGrp: 6, instructionKey: 'divisao.c10', successKey: 'divisao.success10' }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomChallenge(prev) {
    const exactDividends = [12, 15, 18, 20, 24, 30];
    for (let attempt = 0; attempt < 12; attempt++) {
      const pick = randInt(0, 2);
      let ch;
      if (pick === 0) {
        const d = randInt(2, 6);
        const div = randInt(d * 2, Math.min(36, d * 6 + d - 1));
        ch = {
          sig: `deal-${div}-${d}`,
          type: 'deal',
          dividend: div,
          divisor: d,
          initDiv: div,
          initGrp: d,
          getInstruction: () => t('divisao.randDeal', { div, d })
        };
      } else if (pick === 1) {
        const div = exactDividends[randInt(0, exactDividends.length - 1)];
        const nonDiv = [2, 3, 4, 5, 6].find((x) => div % x !== 0) || 5;
        ch = {
          sig: `ex-${div}`,
          type: 'findExact',
          dividend: div,
          initDiv: div,
          initGrp: nonDiv,
          getInstruction: () => t('divisao.randExact', { div })
        };
      } else {
        const d = randInt(3, 6);
        const q = randInt(2, 5);
        const r = randInt(1, d - 1);
        ch = {
          sig: `inv-${d}-${q}-${r}`,
          type: 'inverseQR',
          divisor: d,
          reqQ: q,
          reqR: r,
          initDiv: d * 2,
          initGrp: d,
          getInstruction: () => t('divisao.randInverse', { d, q, r })
        };
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    return {
      sig: 'deal-17-3',
      type: 'deal',
      dividend: 17,
      divisor: 3,
      initDiv: 17,
      initGrp: 3,
      getInstruction: () => t('divisao.randDeal', { div: 17, d: 3 })
    };
  }

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'divisao.freeInstruction',
    challenges: CHALLENGES,
    onGenerateRandom: generateRandomChallenge,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      if (activeChallenge) {
        state.dividend = activeChallenge.initDiv;
        state.divisor = activeChallenge.initGrp;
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
    const ch = challengeCtrl.getActiveChallenge();
    if (!ch) return;

    const { dividend, divisor, dealtPerGroup } = state;
    const left = getPoolCount();
    const done = isFullyDealt();
    const q = Math.floor(dividend / divisor);
    const r = dividend % divisor;

    // Garantia da invariante matemática
    if (q * divisor + r !== dividend || r < 0 || r >= divisor) return;

    const successFn = ch.successKey
      ? () => t(ch.successKey, { div: dividend, d: divisor, q: dealtPerGroup, r: left })
      : () => t('divisao.successRand', { div: dividend, d: divisor, q: dealtPerGroup, r: left });

    if (ch.type === 'deal') {
      if (dividend !== ch.dividend || divisor !== ch.divisor) {
        challengeCtrl.showHint(t('divisao.hintSetTarget', { div: ch.dividend, d: ch.divisor }));
      } else if (!done) {
        challengeCtrl.showHint(t('divisao.hintKeepDistributing', { left }));
      } else {
        challengeCtrl.markCurrentCompleted(successFn);
      }
      return;
    }

    if (ch.type === 'findExact') {
      if (dividend !== ch.dividend) {
        challengeCtrl.showHint(t('divisao.hintSetDiv', { div: ch.dividend }));
      } else if (!done) {
        challengeCtrl.showHint(t('divisao.hintKeepDistributing', { left }));
      } else if (left !== 0) {
        challengeCtrl.showHint(t('divisao.hintHasRem', { div: dividend, d: divisor, r: left }));
      } else if (ch.forbidDivisors && ch.forbidDivisors.includes(divisor)) {
        challengeCtrl.showHint(t('divisao.hintForbidDiv', { d: divisor }));
      } else {
        challengeCtrl.markCurrentCompleted(successFn);
      }
      return;
    }

    if (ch.type === 'targetRem') {
      if (divisor !== ch.divisor) {
        challengeCtrl.showHint(t('divisao.hintSetGrp', { d: ch.divisor, curD: divisor }));
      } else if (!done) {
        challengeCtrl.showHint(t('divisao.hintKeepDistributing', { left }));
      } else if (left !== ch.reqR) {
        challengeCtrl.showHint(t('divisao.hintNeedRem', { d: divisor, r: left, reqR: ch.reqR }));
      } else {
        challengeCtrl.markCurrentCompleted(successFn);
      }
      return;
    }

    if (ch.type === 'inverseQR') {
      if (divisor !== ch.divisor) {
        challengeCtrl.showHint(t('divisao.hintSetGrp', { d: ch.divisor, curD: divisor }));
      } else if (!done) {
        challengeCtrl.showHint(t('divisao.hintKeepDistributing', { left }));
      } else if (dealtPerGroup !== ch.reqQ || left !== ch.reqR) {
        challengeCtrl.showHint(t('divisao.hintNeedQR', { q: dealtPerGroup, r: left, reqQ: ch.reqQ, reqR: ch.reqR }));
      } else {
        challengeCtrl.markCurrentCompleted(successFn);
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
