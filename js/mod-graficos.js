/**
 * mod-graficos.js — Módulo 10: Gráficos e Roleta (Bilíngue Matben)
 * Construtor de gráfico de barras por empilhamento + roleta divisível (frequência real vs. chance esperada).
 */
(function () {
  'use strict';

  const MODULE_ID = 'graficos';
  const MAX_BAR = 10;
  const CAT_COLORS = ['#DC2626', '#D97706', '#7C3AED', '#EA580C'];
  const t = (key, params) => window.MatbenI18n.t(key, params);

  const state = {
    activeTab: 'chart', // 'chart' | 'spinner'
    bars: [3, 2, 1, 0],
    blueSlices: 2, // 1, 2 ou 3 de 4 fatias
    blueHits: 0,
    amberHits: 0,
    rotation: 0
  };

  const eqMain = document.getElementById('graf-eq-main');
  const eqSub = document.getElementById('graf-eq-sub');
  const tabChart = document.getElementById('tab-chart');
  const tabSpinner = document.getElementById('tab-spinner');
  const panelChart = document.getElementById('panel-chart');
  const panelSpinner = document.getElementById('panel-spinner');
  const chartGrid = document.getElementById('chart-grid');
  const spinnerSvg = document.getElementById('spinner-svg');
  const probExpText = document.getElementById('prob-exp-text');
  const probExpFill = document.getElementById('prob-exp-fill');
  const probObsLabel = document.getElementById('prob-obs-label');
  const probObsText = document.getElementById('prob-obs-text');
  const probObsFill = document.getElementById('prob-obs-fill');

  const headerApi = window.MatbenUI.renderModuleHeader(
    document.getElementById('module-header'),
    {
      moduleId: MODULE_ID,
      titleKey: 'graf.title',
      subtitleKey: 'graf.subtitle'
    }
  );

  const CHALLENGES = [
    { id: 1, level: 'easy', tab: 'chart', type: 'exact', target: [5, 3, 2, 0], instructionKey: 'graf.c1', successKey: 'graf.success1' },
    { id: 2, level: 'easy', tab: 'chart', type: 'equal', val: 3, instructionKey: 'graf.c2', successKey: 'graf.success2' },
    { id: 3, level: 'easy', tab: 'spinner', type: 'spinner', slices: 2, minSpins: 10, initSlices: 1, instructionKey: 'graf.c3', successKey: 'graf.success3' },
    { id: 4, level: 'medium', tab: 'chart', type: 'diffTotal', diff: 3, total: 9, instructionKey: 'graf.c4', successKey: 'graf.success4' },
    { id: 5, level: 'medium', tab: 'spinner', type: 'spinner', slices: 3, minSpins: 10, initSlices: 2, instructionKey: 'graf.c5', successKey: 'graf.success5' },
    { id: 6, level: 'medium', tab: 'chart', type: 'exact', target: [2, 4, 6, 8], instructionKey: 'graf.c6', successKey: 'graf.success6' },
    { id: 7, level: 'medium', tab: 'spinner', type: 'spinner', slices: 1, minSpins: 20, initSlices: 2, instructionKey: 'graf.c7', successKey: 'graf.success7' },
    { id: 8, level: 'hard', tab: 'chart', type: 'doubleTotal', total: 14, instructionKey: 'graf.c8', successKey: 'graf.success8' },
    { id: 9, level: 'hard', tab: 'chart', type: 'distinctTotal', total: 16, instructionKey: 'graf.c9', successKey: 'graf.success9' },
    { id: 10, level: 'hard', tab: 'chart', type: 'c10', instructionKey: 'graf.c10', successKey: 'graf.success10' }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomChallenge(prev) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const pick = randInt(0, 2);
      let ch;
      if (pick === 0) {
        const target = [randInt(1, 7), randInt(1, 7), randInt(1, 7), randInt(0, 6)];
        ch = {
          sig: `ex-${target.join('-')}`,
          tab: 'chart',
          type: 'exact',
          target,
          getInstruction: () => t('graf.randBars', { a: target[0], b: target[1], c: target[2], d: target[3] })
        };
      } else if (pick === 1) {
        const diff = randInt(2, 4);
        const total = randInt(8, 16);
        ch = {
          sig: `df-${diff}-${total}`,
          tab: 'chart',
          type: 'diffTotal',
          diff,
          total,
          getInstruction: () => t('graf.randDiff', { diff, total })
        };
      } else {
        const slices = randInt(1, 3);
        const minSpins = randInt(0, 1) === 0 ? 10 : 20;
        const pct = slices * 25;
        ch = {
          sig: `sp-${slices}-${minSpins}`,
          tab: 'spinner',
          type: 'spinner',
          slices,
          minSpins,
          initSlices: slices === 2 ? 1 : 2,
          getInstruction: () => t('graf.randSpin', { slices, pct, spins: minSpins })
        };
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    return {
      sig: 'df-2-10',
      tab: 'chart',
      type: 'diffTotal',
      diff: 2,
      total: 10,
      getInstruction: () => t('graf.randDiff', { diff: 2, total: 10 })
    };
  }

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'graf.freeInstruction',
    challenges: CHALLENGES,
    onGenerateRandom: generateRandomChallenge,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      if (activeChallenge) {
        state.activeTab = activeChallenge.tab;
        if (activeChallenge.tab === 'chart') {
          state.bars = [0, 0, 0, 0];
        } else {
          state.blueSlices = activeChallenge.initSlices || 2;
          state.blueHits = 0;
          state.amberHits = 0;
        }
      } else {
        state.bars = [3, 2, 1, 0];
      }
      render();
    }
  });

  function changeBar(idx, delta) {
    state.bars[idx] = Math.max(0, Math.min(MAX_BAR, state.bars[idx] + delta));
    render();
    evaluateChallenge();
  }

  function setBlueSlices(n) {
    state.blueSlices = n;
    state.blueHits = 0;
    state.amberHits = 0;
    render();
    evaluateChallenge();
  }

  function spin(times) {
    for (let i = 0; i < times; i++) {
      const slice = Math.floor(Math.random() * 4); // 0..3
      if (slice < state.blueSlices) state.blueHits++;
      else state.amberHits++;
      state.rotation += 360 + slice * 90 + 45;
    }
    render();
    evaluateChallenge();
  }

  function evaluateChallenge() {
    const mode = challengeCtrl.getMode();
    if (mode === 'free') return;
    const ch = challengeCtrl.getActiveChallenge();
    if (!ch) return;

    const [a, b, c, d] = state.bars;
    const total = a + b + c + d;
    const spins = state.blueHits + state.amberHits;
    const successFn = ch.successKey
      ? () => t(ch.successKey, { spins })
      : () => t('graf.successRand');

    if (ch.type === 'exact') {
      const [ta, tb, tc, td] = ch.target;
      if (a === ta && b === tb && c === tc && d === td) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else {
        challengeCtrl.showHint(t('graf.hintExact', { a, b, c, d, ta, tb, tc, td }));
      }
      return;
    }

    if (ch.type === 'equal') {
      if (a === ch.val && b === ch.val && c === ch.val && d === ch.val) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else {
        challengeCtrl.showHint(t('graf.hintEqual', { val: ch.val, a, b, c, d }));
      }
      return;
    }

    if (ch.type === 'diffTotal') {
      if (b - c === ch.diff && total === ch.total) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (b - c !== ch.diff) {
        challengeCtrl.showHint(t('graf.hintDiffGen', { b, c, diff: ch.diff }));
      } else {
        challengeCtrl.showHint(t('graf.hintTotalGen', { target: ch.total, total }));
      }
      return;
    }

    if (ch.type === 'doubleTotal') {
      if (c >= 2 && a === c * 2 && total === ch.total) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (c < 2 || a !== c * 2) {
        challengeCtrl.showHint(t('graf.hintDouble', { a, c }));
      } else {
        challengeCtrl.showHint(t('graf.hintTotalGen', { target: ch.total, total }));
      }
      return;
    }

    if (ch.type === 'distinctTotal') {
      const distinct = new Set(state.bars).size === 4;
      const allPos = state.bars.every((v) => v >= 1);
      if (distinct && allPos && total === ch.total) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else {
        challengeCtrl.showHint(t('graf.hintDistinct', { total }));
      }
      return;
    }

    if (ch.type === 'c10') {
      if (b === 8 && d === 1 && a === c && total === 17) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else {
        challengeCtrl.showHint(t('graf.hintC10', { total }));
      }
      return;
    }

    if (ch.type === 'spinner') {
      if (state.blueSlices !== ch.slices) {
        challengeCtrl.showHint(t('graf.hintSpinSlices', { slices: ch.slices, pct: ch.slices * 25 }));
      } else if (spins < ch.minSpins) {
        challengeCtrl.showHint(t('graf.hintSpinCount', { min: ch.minSpins, n: spins }));
      } else {
        challengeCtrl.markCurrentCompleted(successFn);
      }
    }
  }

  function renderChart() {
    const total = state.bars.reduce((acc, v) => acc + v, 0);
    const maxVal = Math.max(...state.bars);
    eqMain.textContent = t('graf.chartReadout', { total, max: maxVal });
    eqSub.textContent = t('graf.chartSub');

    chartGrid.innerHTML = '';
    state.bars.forEach((val, idx) => {
      const col = document.createElement('div');
      col.className = 'bar-col';

      const stack = document.createElement('div');
      stack.className = 'bar-stack';
      for (let i = 0; i < val; i++) {
        const blk = document.createElement('div');
        blk.className = 'bar-block';
        blk.style.backgroundColor = CAT_COLORS[idx];
        stack.appendChild(blk);
      }

      const num = document.createElement('div');
      num.className = 'bar-val';
      num.textContent = String(val);

      const name = document.createElement('div');
      name.className = 'bar-name';
      name.textContent = t(`graf.cat${idx}`);

      const btns = document.createElement('div');
      btns.className = 'bar-btns';
      const dec = document.createElement('button');
      dec.type = 'button';
      dec.className = 'btn btn-secondary';
      dec.dataset.barDec = String(idx);
      dec.textContent = '−';
      dec.disabled = val <= 0;
      dec.addEventListener('click', () => changeBar(idx, -1));

      const inc = document.createElement('button');
      inc.type = 'button';
      inc.className = 'btn btn-primary';
      inc.dataset.barInc = String(idx);
      inc.textContent = '+';
      inc.disabled = val >= MAX_BAR;
      inc.addEventListener('click', () => changeBar(idx, 1));

      btns.append(dec, inc);
      col.append(stack, num, name, btns);
      chartGrid.appendChild(col);
    });
  }

  function renderSpinner() {
    const spins = state.blueHits + state.amberHits;
    const expPct = Math.round((state.blueSlices / 4) * 100);
    const obsPct = spins > 0 ? Math.round((state.blueHits / spins) * 100) : 0;

    eqMain.textContent = t('graf.spinnerReadout', { n: spins, exp: expPct, obs: obsPct });
    eqSub.textContent = t('graf.spinnerSub');

    probExpText.textContent = `${t('graf.blue')} ${expPct}% | ${t('graf.amber')} ${100 - expPct}%`;
    probExpFill.style.width = `${expPct}%`;

    probObsLabel.textContent = t('graf.observed', { n: spins });
    probObsText.textContent = spins > 0
      ? `${t('graf.blue')} ${obsPct}% (${state.blueHits}) | ${t('graf.amber')} ${100 - obsPct}% (${state.amberHits})`
      : '0% | 0%';
    probObsFill.style.width = `${obsPct}%`;

    document.querySelectorAll('.sector-btn').forEach((btn) => {
      const val = Number(btn.dataset.blueSlices);
      btn.classList.toggle('is-active', val === state.blueSlices);
    });

    const ns = 'http://www.w3.org/2000/svg';
    spinnerSvg.innerHTML = '';

    const wheel = document.createElementNS(ns, 'g');
    wheel.setAttribute('class', 'spinner-wheel');
    wheel.setAttribute('transform', `rotate(${state.rotation} 120 120)`);

    const paths = [
      'M120,120 L120,20 A100,100 0 0,1 220,120 Z',
      'M120,120 L220,120 A100,100 0 0,1 120,220 Z',
      'M120,120 L120,220 A100,100 0 0,1 20,120 Z',
      'M120,120 L20,120 A100,100 0 0,1 120,20 Z'
    ];

    paths.forEach((d, idx) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', idx < state.blueSlices ? '#2563EB' : '#F59E0B');
      p.setAttribute('stroke', '#FFFFFF');
      p.setAttribute('stroke-width', '3');
      wheel.appendChild(p);
    });

    spinnerSvg.appendChild(wheel);

    // Top pointer triangle
    const ptr = document.createElementNS(ns, 'polygon');
    ptr.setAttribute('points', '120,26 110,6 130,6');
    ptr.setAttribute('fill', '#0F172A');
    spinnerSvg.appendChild(ptr);

    const hub = document.createElementNS(ns, 'circle');
    hub.setAttribute('cx', '120');
    hub.setAttribute('cy', '120');
    hub.setAttribute('r', '14');
    hub.setAttribute('fill', '#FFFFFF');
    hub.setAttribute('stroke', '#0F172A');
    hub.setAttribute('stroke-width', '4');
    spinnerSvg.appendChild(hub);
  }

  function render() {
    const isChart = state.activeTab === 'chart';
    tabChart.classList.toggle('is-active', isChart);
    tabChart.setAttribute('aria-selected', String(isChart));
    panelChart.hidden = !isChart;

    tabSpinner.classList.toggle('is-active', !isChart);
    tabSpinner.setAttribute('aria-selected', String(!isChart));
    panelSpinner.hidden = isChart;

    if (isChart) renderChart();
    else renderSpinner();
  }

  tabChart.addEventListener('click', () => { state.activeTab = 'chart'; render(); });
  tabSpinner.addEventListener('click', () => { state.activeTab = 'spinner'; render(); });
  document.getElementById('btn-clear-chart').addEventListener('click', () => {
    state.bars = [0, 0, 0, 0];
    challengeCtrl.clearFeedback(true);
    render();
  });
  document.getElementById('btn-spin-1').addEventListener('click', () => spin(1));
  document.getElementById('btn-spin-10').addEventListener('click', () => spin(10));
  document.getElementById('btn-reset-spins').addEventListener('click', () => {
    state.blueHits = 0;
    state.amberHits = 0;
    challengeCtrl.clearFeedback(true);
    render();
  });
  document.querySelectorAll('.sector-btn').forEach((btn) => {
    btn.addEventListener('click', () => setBlueSlices(Number(btn.dataset.blueSlices)));
  });

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
