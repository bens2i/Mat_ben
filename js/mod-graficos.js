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
    { id: 1, instructionKey: 'graf.c1' },
    { id: 2, instructionKey: 'graf.c2' },
    { id: 3, instructionKey: 'graf.c3' }
  ];

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'graf.freeInstruction',
    challenges: CHALLENGES,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode) => {
      if (mode === 1 || mode === 2) {
        state.activeTab = 'chart';
        state.bars = [0, 0, 0, 0];
      } else if (mode === 3) {
        state.activeTab = 'spinner';
        state.blueSlices = 2;
        state.blueHits = 0;
        state.amberHits = 0;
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

    const [a, b, c, d] = state.bars;
    const total = a + b + c + d;

    if (mode === 1) {
      if (a === 5 && b === 3 && c === 2 && d === 0) {
        challengeCtrl.markCurrentCompleted(t('graf.success1'));
      } else {
        challengeCtrl.showHint(t('graf.hint1', { a, b, c, d }));
      }
    } else if (mode === 2) {
      if (b - c === 3 && total === 9) {
        challengeCtrl.markCurrentCompleted(t('graf.success2'));
      } else if (b - c !== 3) {
        challengeCtrl.showHint(t('graf.hint2Diff', { b, c }));
      } else {
        challengeCtrl.showHint(t('graf.hint2Total', { total }));
      }
    } else if (mode === 3) {
      const spins = state.blueHits + state.amberHits;
      if (state.blueSlices !== 3) {
        challengeCtrl.showHint(t('graf.hint3Sectors'));
      } else if (spins < 10) {
        challengeCtrl.showHint(t('graf.hint3Spins', { n: spins }));
      } else {
        challengeCtrl.markCurrentCompleted(t('graf.success3', { spins }));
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
