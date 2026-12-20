/**
 * mod-padroes.js — Módulo 7: Padrões e Igualdade (Bilíngue Matben)
 * Abas: Sequências visuais/numéricas e Balança de Igualdade sem letras (4 + 5 = 6 + [?]).
 */
(function () {
  'use strict';

  const MODULE_ID = 'padroes';
  const t = (key, params) => window.MatbenI18n.t(key, params);

  const SEQ_PRESETS = [
    { start: 3, step: 3 },
    { start: 2, step: 2 },
    { start: 5, step: 5 },
    { start: 4, step: 4 },
    { start: 1, step: 3 }
  ];

  const SCALE_PRESETS = [
    { a: 4, b: 5, c: 6 }, // ? = 3
    { a: 8, b: 6, c: 9 }, // ? = 5
    { a: 7, b: 4, c: 5 }, // ? = 6
    { a: 6, b: 7, c: 9 }  // ? = 4
  ];

  const state = {
    activeTab: 'seq', // 'seq' | 'scale'
    seqIdx: 0,
    seqStart: 3,
    seqStep: 3,
    seqSelected: null,
    scaleIdx: 0,
    a: 4,
    b: 5,
    c: 6,
    mystery: 1
  };

  const eqMain = document.getElementById('padroes-eq-main');
  const eqSub = document.getElementById('padroes-eq-sub');
  const tabSeq = document.getElementById('tab-seq');
  const tabScale = document.getElementById('tab-scale');
  const panelSeq = document.getElementById('panel-seq');
  const panelScale = document.getElementById('panel-scale');
  const seqRow = document.getElementById('seq-row');
  const seqOptions = document.getElementById('seq-options');
  const btnNewSeq = document.getElementById('btn-new-seq');
  const scaleSvg = document.getElementById('scale-svg');
  const mysteryButtons = document.getElementById('mystery-buttons');
  const btnNewEq = document.getElementById('btn-new-eq');

  const headerApi = window.MatbenUI.renderModuleHeader(
    document.getElementById('module-header'),
    {
      moduleId: MODULE_ID,
      titleKey: 'padroes.title',
      subtitleKey: 'padroes.subtitle'
    }
  );

  const CHALLENGES = [
    { id: 1, level: 'easy', tab: 'seq', start: 3, step: 3, instructionKey: 'padroes.c1', successKey: 'padroes.success1' },
    { id: 2, level: 'easy', tab: 'scale', a: 4, b: 5, c: 6, instructionKey: 'padroes.c2', successKey: 'padroes.success2' },
    { id: 3, level: 'easy', tab: 'seq', start: 5, step: 5, instructionKey: 'padroes.c3', successKey: 'padroes.success3' },
    { id: 4, level: 'medium', tab: 'scale', a: 8, b: 6, c: 9, instructionKey: 'padroes.c4', successKey: 'padroes.success4' },
    { id: 5, level: 'medium', tab: 'seq', start: 2, step: 4, instructionKey: 'padroes.c5', successKey: 'padroes.success5' },
    { id: 6, level: 'medium', tab: 'scale', a: 7, b: 8, c: 9, instructionKey: 'padroes.c6', successKey: 'padroes.success6' },
    { id: 7, level: 'medium', tab: 'seq', start: 1, step: 6, instructionKey: 'padroes.c7', successKey: 'padroes.success7' },
    { id: 8, level: 'hard', tab: 'seq', start: 20, step: -3, instructionKey: 'padroes.c8', successKey: 'padroes.success8' },
    { id: 9, level: 'hard', tab: 'scale', a: 12, b: 5, c: 9, instructionKey: 'padroes.c9', successKey: 'padroes.success9' },
    { id: 10, level: 'hard', tab: 'seq', start: 30, step: -4, instructionKey: 'padroes.c10', successKey: 'padroes.success10' }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomChallenge(prev) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const pick = randInt(0, 2);
      let ch;
      if (pick === 0) {
        const start = randInt(1, 9);
        const step = randInt(2, 7);
        const terms = [0, 1, 2, 3].map((i) => start + i * step).join(', ');
        ch = {
          sig: `sq-${start}-${step}`,
          tab: 'seq',
          start,
          step,
          getInstruction: () => t('padroes.randSeq', { terms })
        };
      } else if (pick === 1) {
        const step = -randInt(2, 6);
        const ans = randInt(2, 12);
        const start = ans - 4 * step;
        const terms = [0, 1, 2, 3].map((i) => start + i * step).join(', ');
        ch = {
          sig: `sqd-${start}-${step}`,
          tab: 'seq',
          start,
          step,
          getInstruction: () => t('padroes.randSeq', { terms })
        };
      } else {
        const ans = randInt(2, 9);
        const c = randInt(4, 11);
        const total = c + ans;
        let a = randInt(3, total - 3);
        if (a === c) a = a > 3 ? a - 1 : a + 1;
        const b = total - a;
        ch = {
          sig: `sc-${a}-${b}-${c}`,
          tab: 'scale',
          a,
          b,
          c,
          getInstruction: () => t('padroes.randScale', { a, b, c })
        };
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    return {
      sig: 'sc-5-6-7',
      tab: 'scale',
      a: 5,
      b: 6,
      c: 7,
      getInstruction: () => t('padroes.randScale', { a: 5, b: 6, c: 7 })
    };
  }

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'padroes.freeInstruction',
    challenges: CHALLENGES,
    onGenerateRandom: generateRandomChallenge,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      if (activeChallenge) {
        state.activeTab = activeChallenge.tab;
        if (activeChallenge.tab === 'seq') {
          state.seqStart = activeChallenge.start;
          state.seqStep = activeChallenge.step;
          state.seqSelected = null;
        } else {
          state.a = activeChallenge.a;
          state.b = activeChallenge.b;
          state.c = activeChallenge.c;
          state.mystery = 1;
        }
      } else {
        state.seqSelected = null;
      }
      render();
    }
  });

  function getSeqTerms() {
    return [0, 1, 2, 3].map((i) => state.seqStart + i * state.seqStep);
  }

  function getSeqAnswer() {
    return state.seqStart + 4 * state.seqStep;
  }

  function selectTab(tab) {
    state.activeTab = tab;
    render();
  }

  function pickSeqOption(val) {
    state.seqSelected = val;
    const ans = getSeqAnswer();
    const prev = state.seqStart + 3 * state.seqStep;
    const ch = challengeCtrl.getActiveChallenge();

    render();

    if (val === ans) {
      if (ch && ch.tab === 'seq' && state.seqStart === ch.start && state.seqStep === ch.step) {
        const successFn = ch.successKey ? () => t(ch.successKey) : () => t('padroes.successRand');
        challengeCtrl.markCurrentCompleted(successFn);
      } else {
        challengeCtrl.showInfo(t('padroes.seqRight', { prev, step: state.seqStep, ans }));
      }
    } else if (state.seqStep < 0) {
      const absStep = Math.abs(state.seqStep);
      challengeCtrl.showHint(t(val < ans ? 'padroes.seqHintSubLow' : 'padroes.seqHintSubHigh', { val, step: absStep }));
    } else if (val < ans) {
      challengeCtrl.showHint(t('padroes.seqHintLow', { val, step: state.seqStep }));
    } else {
      challengeCtrl.showHint(t('padroes.seqHintHigh', { val, step: state.seqStep }));
    }
  }

  function setMystery(val) {
    state.mystery = val;
    const left = state.a + state.b;
    const right = state.c + state.mystery;
    const ch = challengeCtrl.getActiveChallenge();

    render();

    if (left === right) {
      if (ch && ch.tab === 'scale' && state.a === ch.a && state.b === ch.b && state.c === ch.c) {
        const successFn = ch.successKey ? () => t(ch.successKey) : () => t('padroes.successRand');
        challengeCtrl.markCurrentCompleted(successFn);
      } else {
        challengeCtrl.showInfo(t('padroes.balanced', { val: left }));
      }
    } else if (right < left) {
      challengeCtrl.showHint(t('padroes.rightLight', { r: right, l: left }));
    } else {
      challengeCtrl.showHint(t('padroes.rightHeavy', { r: right, l: left }));
    }
  }

  function renderSequence() {
    const terms = getSeqTerms();
    const ans = getSeqAnswer();
    const maxVal = Math.max(ans, terms[0], terms[3], 15);
    const solved = state.seqSelected === ans;

    eqMain.textContent = `${terms.join(', ')}, ${solved ? ans : '?'}`;
    const ruleText = state.seqStep >= 0
      ? t('padroes.rulePlus', { step: state.seqStep })
      : t('padroes.ruleMinus', { step: Math.abs(state.seqStep) });
    eqSub.textContent = `${t('padroes.ruleLabel')} ${ruleText}`;

    seqRow.innerHTML = '';
    terms.forEach((val) => {
      const card = document.createElement('div');
      card.className = 'seq-card';
      const bar = document.createElement('div');
      bar.className = 'seq-bar';
      bar.style.height = `${Math.max(16, Math.round((val / maxVal) * 76))}px`;
      const num = document.createElement('span');
      num.className = 'seq-num';
      num.textContent = String(val);
      card.append(bar, num);
      seqRow.appendChild(card);
    });

    const mCard = document.createElement('div');
    mCard.className = 'seq-card ' + (solved ? 'is-solved' : 'is-mystery');
    const mBar = document.createElement('div');
    mBar.className = 'seq-bar';
    mBar.style.height = `${solved ? Math.round((ans / maxVal) * 76) : 28}px`;
    if (!solved) mBar.style.opacity = '0.35';
    const mNum = document.createElement('span');
    mNum.className = 'seq-num';
    mNum.textContent = solved ? String(ans) : '?';
    mCard.append(mBar, mNum);
    seqRow.appendChild(mCard);

    const absStep = Math.abs(state.seqStep);
    const choices = [ans - absStep, ans - 2, ans - 1, ans, ans + 2, ans + absStep]
      .filter((v, idx, arr) => v > 0 && arr.indexOf(v) === idx)
      .slice(0, 5)
      .sort((x, y) => x - y);
    if (!choices.includes(ans)) {
      choices[0] = ans;
      choices.sort((x, y) => x - y);
    }

    seqOptions.innerHTML = '';
    choices.forEach((v) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary opt-btn';
      btn.dataset.seqOpt = String(v);
      btn.textContent = String(v);
      btn.addEventListener('click', () => pickSeqOption(v));
      seqOptions.appendChild(btn);
    });

    btnNewSeq.hidden = challengeCtrl.getMode() !== 'free';
  }

  function renderScale() {
    const left = state.a + state.b;
    const right = state.c + state.mystery;
    const balanced = left === right;
    const diff = Math.max(-6, Math.min(6, right - left));
    const angle = diff * 2.4;

    const sign = balanced ? '=' : (left > right ? '>' : '<');
    eqMain.textContent = `${state.a} + ${state.b}  ${sign}  ${state.c} + [${state.mystery}]`;
    eqSub.textContent = balanced
      ? t('padroes.balanced', { val: left })
      : (right < left ? t('padroes.rightLight', { r: right, l: left }) : t('padroes.rightHeavy', { r: right, l: left }));

    const ns = 'http://www.w3.org/2000/svg';
    scaleSvg.innerHTML = '';

    // Base & pillar
    const base = document.createElementNS(ns, 'rect');
    base.setAttribute('x', '185');
    base.setAttribute('y', '182');
    base.setAttribute('width', '150');
    base.setAttribute('height', '16');
    base.setAttribute('rx', '8');
    base.setAttribute('fill', '#334155');
    scaleSvg.appendChild(base);

    const pillar = document.createElementNS(ns, 'polygon');
    pillar.setAttribute('points', '260,100 236,184 284,184');
    pillar.setAttribute('fill', '#475569');
    scaleSvg.appendChild(pillar);

    // Tilting beam group
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'scale-beam-group');
    g.setAttribute('transform', `rotate(${angle} 260 105)`);

    const beam = document.createElementNS(ns, 'rect');
    beam.setAttribute('x', '75');
    beam.setAttribute('y', '99');
    beam.setAttribute('width', '370');
    beam.setAttribute('height', '12');
    beam.setAttribute('rx', '6');
    beam.setAttribute('fill', balanced ? '#047857' : '#BE123C');
    g.appendChild(beam);

    // Left pan
    const lPan = document.createElementNS(ns, 'rect');
    lPan.setAttribute('x', '60');
    lPan.setAttribute('y', '72');
    lPan.setAttribute('width', '130');
    lPan.setAttribute('height', '28');
    lPan.setAttribute('rx', '8');
    lPan.setAttribute('fill', '#EFF6FF');
    lPan.setAttribute('stroke', '#2563EB');
    lPan.setAttribute('stroke-width', '3');
    g.appendChild(lPan);

    const lTxt = document.createElementNS(ns, 'text');
    lTxt.setAttribute('x', '125');
    lTxt.setAttribute('y', '91');
    lTxt.setAttribute('text-anchor', 'middle');
    lTxt.setAttribute('fill', '#1D4ED8');
    lTxt.setAttribute('font-size', '16');
    lTxt.setAttribute('font-weight', '800');
    lTxt.textContent = `${state.a} + ${state.b} = ${left}`;
    g.appendChild(lTxt);

    // Right pan
    const rPan = document.createElementNS(ns, 'rect');
    rPan.setAttribute('x', '330');
    rPan.setAttribute('y', '72');
    rPan.setAttribute('width', '130');
    rPan.setAttribute('height', '28');
    rPan.setAttribute('rx', '8');
    rPan.setAttribute('fill', balanced ? '#ECFDF5' : '#FFF1F2');
    rPan.setAttribute('stroke', balanced ? '#047857' : '#BE123C');
    rPan.setAttribute('stroke-width', '3');
    g.appendChild(rPan);

    const rTxt = document.createElementNS(ns, 'text');
    rTxt.setAttribute('x', '395');
    rTxt.setAttribute('y', '91');
    rTxt.setAttribute('text-anchor', 'middle');
    rTxt.setAttribute('fill', balanced ? '#065F46' : '#9F1239');
    rTxt.setAttribute('font-size', '16');
    rTxt.setAttribute('font-weight', '800');
    rTxt.textContent = `${state.c} + ${state.mystery} = ${right}`;
    g.appendChild(rTxt);

    scaleSvg.appendChild(g);

    // Pivot
    const pivot = document.createElementNS(ns, 'circle');
    pivot.setAttribute('cx', '260');
    pivot.setAttribute('cy', '105');
    pivot.setAttribute('r', '9');
    pivot.setAttribute('fill', '#0F172A');
    scaleSvg.appendChild(pivot);

    // Mystery value buttons 1..9
    mysteryButtons.innerHTML = '';
    for (let v = 1; v <= 9; v++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary mystery-btn' + (state.mystery === v ? ' is-active' : '');
      btn.dataset.mysteryVal = String(v);
      btn.textContent = String(v);
      btn.addEventListener('click', () => setMystery(v));
      mysteryButtons.appendChild(btn);
    }

    btnNewEq.hidden = challengeCtrl.getMode() !== 'free';
  }

  function render() {
    const isSeq = state.activeTab === 'seq';
    tabSeq.classList.toggle('is-active', isSeq);
    tabSeq.setAttribute('aria-selected', String(isSeq));
    panelSeq.hidden = !isSeq;

    tabScale.classList.toggle('is-active', !isSeq);
    tabScale.setAttribute('aria-selected', String(!isSeq));
    panelScale.hidden = isSeq;

    if (isSeq) renderSequence();
    else renderScale();
  }

  tabSeq.addEventListener('click', () => selectTab('seq'));
  tabScale.addEventListener('click', () => selectTab('scale'));

  btnNewSeq.addEventListener('click', () => {
    state.seqIdx = (state.seqIdx + 1) % SEQ_PRESETS.length;
    state.seqStart = SEQ_PRESETS[state.seqIdx].start;
    state.seqStep = SEQ_PRESETS[state.seqIdx].step;
    state.seqSelected = null;
    challengeCtrl.clearFeedback(true);
    render();
  });

  btnNewEq.addEventListener('click', () => {
    state.scaleIdx = (state.scaleIdx + 1) % SCALE_PRESETS.length;
    const p = SCALE_PRESETS[state.scaleIdx];
    state.a = p.a;
    state.b = p.b;
    state.c = p.c;
    state.mystery = 1;
    challengeCtrl.clearFeedback(true);
    render();
  });

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
