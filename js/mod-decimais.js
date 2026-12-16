/**
 * mod-decimais.js — Módulo 6: Decimais e Dinheiro (Bilíngue Matben)
 * Moedas (1, 0.50, 0.25, 0.10, 0.05 adaptadas para R$/$) conectadas à reta numérica (0 a 5).
 * Comparação de floats sempre com Math.abs(a - b) < 1e-6.
 */
(function () {
  'use strict';

  const MODULE_ID = 'decimais';
  const EPS = 1e-6;
  const MAX_VALUE = 5.0;
  const COIN_TYPES = [
    { cents: 100, cls: 'coin-100' },
    { cents: 50, cls: 'coin-50' },
    { cents: 25, cls: 'coin-25' },
    { cents: 10, cls: 'coin-10' },
    { cents: 5, cls: 'coin-5' }
  ];

  const t = (key, params) => window.MatbenI18n.t(key, params);
  const fmtNum = (v, d) => window.MatbenI18n.formatNumber(v, d);
  const fmtCur = (v) => window.MatbenI18n.formatCurrency(v);

  const state = {
    coins: [], // lista de valores em centavos (ex: 100, 50, 25, 10, 5)
    activeChallenge: null
  };

  const CHALLENGES = [
    {
      id: 1,
      target: 1.50,
      forbidOne: false,
      getInstruction: () => t('decimais.c1', { target: fmtCur(1.50) }),
      successKey: 'decimais.success1'
    },
    {
      id: 2,
      target: 2.75,
      forbidOne: false,
      getInstruction: () => t('decimais.c2', { target: fmtCur(2.75) }),
      successKey: 'decimais.success2'
    },
    {
      id: 3,
      target: 1.35,
      forbidOne: true,
      getInstruction: () => t('decimais.c3', { target: fmtCur(1.35), one: fmtCur(1.00) }),
      successKey: 'decimais.success3'
    }
  ];

  const eqMain = document.getElementById('dec-eq-main');
  const eqSub = document.getElementById('dec-eq-sub');
  const svgEl = document.getElementById('numberline-svg');
  const paletteEl = document.getElementById('coins-palette');
  const trayTitleEl = document.getElementById('tray-title');
  const trayCoinsEl = document.getElementById('tray-coins');
  const btnClear = document.getElementById('btn-clear-tray');

  const headerApi = window.MatbenUI.renderModuleHeader(
    document.getElementById('module-header'),
    {
      moduleId: MODULE_ID,
      titleKey: 'decimais.title',
      subtitleKey: 'decimais.subtitle'
    }
  );

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'decimais.freeInstruction',
    challenges: CHALLENGES,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      state.activeChallenge = activeChallenge;
      state.coins = [];
      render();
    }
  });

  function getTotalValue() {
    const cents = state.coins.reduce((acc, c) => acc + c, 0);
    return cents / 100;
  }

  function addCoin(cents) {
    const nextVal = getTotalValue() + cents / 100;
    if (nextVal > MAX_VALUE + EPS) {
      challengeCtrl.showHint(t('decimais.hintMax', { max: fmtCur(MAX_VALUE) }));
      return;
    }
    state.coins.push(cents);
    render();
    evaluateChallenge();
  }

  function removeCoin(index) {
    state.coins.splice(index, 1);
    render();
    evaluateChallenge();
  }

  function evaluateChallenge() {
    const ch = state.activeChallenge;
    if (!ch) return;

    const total = getTotalValue();
    const diff = ch.target - total;

    if (Math.abs(diff) < EPS) {
      if (ch.forbidOne && state.coins.includes(100)) {
        challengeCtrl.showHint(t('decimais.hintNoOne', { one: fmtCur(1.00) }));
      } else {
        challengeCtrl.markCurrentCompleted(t(ch.successKey, { target: fmtCur(ch.target) }));
      }
      return;
    }

    if (diff > EPS) {
      challengeCtrl.showHint(t('decimais.hintLess', {
        cur: fmtCur(total),
        diff: fmtCur(diff),
        target: fmtCur(ch.target)
      }));
    } else {
      challengeCtrl.showHint(t('decimais.hintMore', {
        cur: fmtCur(total),
        diff: fmtCur(Math.abs(diff)),
        target: fmtCur(ch.target)
      }));
    }
  }

  function renderNumberLine(total) {
    const ns = 'http://www.w3.org/2000/svg';
    svgEl.innerHTML = '';

    const padX = 36;
    const width = 600 - padX * 2;
    const axisY = 66;
    const xOf = (val) => padX + (val / MAX_VALUE) * width;

    // Base track
    const track = document.createElementNS(ns, 'line');
    track.setAttribute('x1', String(padX));
    track.setAttribute('y1', String(axisY));
    track.setAttribute('x2', String(padX + width));
    track.setAttribute('y2', String(axisY));
    track.setAttribute('stroke', '#CBD5E1');
    track.setAttribute('stroke-width', '8');
    track.setAttribute('stroke-linecap', 'round');
    svgEl.appendChild(track);

    // Filled progress
    if (total > EPS) {
      const fill = document.createElementNS(ns, 'line');
      fill.setAttribute('x1', String(padX));
      fill.setAttribute('y1', String(axisY));
      fill.setAttribute('x2', String(xOf(Math.min(total, MAX_VALUE))));
      fill.setAttribute('y2', String(axisY));
      fill.setAttribute('stroke', '#047857');
      fill.setAttribute('stroke-width', '8');
      fill.setAttribute('stroke-linecap', 'round');
      svgEl.appendChild(fill);
    }

    // Ticks every 0.25
    for (let step = 0; step <= 20; step++) {
      const val = step * 0.25;
      const x = xOf(val);
      const isMajor = step % 4 === 0;
      const tick = document.createElementNS(ns, 'line');
      tick.setAttribute('x1', String(x));
      tick.setAttribute('y1', String(axisY - (isMajor ? 12 : 6)));
      tick.setAttribute('x2', String(x));
      tick.setAttribute('y2', String(axisY + (isMajor ? 12 : 6)));
      tick.setAttribute('stroke', isMajor ? '#334155' : '#94A3B8');
      tick.setAttribute('stroke-width', isMajor ? '2.5' : '1.5');
      svgEl.appendChild(tick);

      if (isMajor) {
        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', String(x));
        lbl.setAttribute('y', String(axisY + 32));
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('fill', '#334155');
        lbl.setAttribute('font-size', '14');
        lbl.setAttribute('font-weight', '800');
        lbl.textContent = String(val);
        svgEl.appendChild(lbl);
      }
    }

    // Challenge target marker
    if (state.activeChallenge) {
      const tx = xOf(state.activeChallenge.target);
      const tLine = document.createElementNS(ns, 'line');
      tLine.setAttribute('x1', String(tx));
      tLine.setAttribute('y1', '18');
      tLine.setAttribute('x2', String(tx));
      tLine.setAttribute('y2', String(axisY));
      tLine.setAttribute('stroke', '#D97706');
      tLine.setAttribute('stroke-width', '2.5');
      tLine.setAttribute('stroke-dasharray', '4 3');
      svgEl.appendChild(tLine);

      const flag = document.createElementNS(ns, 'circle');
      flag.setAttribute('cx', String(tx));
      flag.setAttribute('cy', '18');
      flag.setAttribute('r', '6');
      flag.setAttribute('fill', '#D97706');
      svgEl.appendChild(flag);
    }

    // Current value marker
    const cx = xOf(Math.min(total, MAX_VALUE));
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('cx', String(cx));
    dot.setAttribute('cy', String(axisY));
    dot.setAttribute('r', '10');
    dot.setAttribute('fill', '#047857');
    dot.setAttribute('stroke', '#FFFFFF');
    dot.setAttribute('stroke-width', '3');
    svgEl.appendChild(dot);

    const badge = document.createElementNS(ns, 'text');
    badge.setAttribute('x', String(cx));
    badge.setAttribute('y', String(axisY - 22));
    badge.setAttribute('text-anchor', 'middle');
    badge.setAttribute('fill', '#065F46');
    badge.setAttribute('font-size', '14');
    badge.setAttribute('font-weight', '800');
    badge.textContent = fmtNum(total, 2);
    svgEl.appendChild(badge);
  }

  function renderPalette() {
    paletteEl.innerHTML = '';
    COIN_TYPES.forEach((coin) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `coin-btn ${coin.cls}`;
      btn.dataset.cents = String(coin.cents);
      btn.textContent = fmtCur(coin.cents / 100);
      btn.addEventListener('click', () => addCoin(coin.cents));
      paletteEl.appendChild(btn);
    });
  }

  function renderTray() {
    trayTitleEl.textContent = t('decimais.trayTitle', { count: state.coins.length });
    trayCoinsEl.innerHTML = '';
    btnClear.disabled = state.coins.length === 0;

    if (state.coins.length === 0) {
      trayCoinsEl.appendChild(window.MatbenUI.createElement('p', 'tray-empty', t('decimais.trayEmpty')));
      return;
    }

    state.coins.forEach((cents, idx) => {
      const meta = COIN_TYPES.find((c) => c.cents === cents) || COIN_TYPES[0];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tray-coin ${meta.cls}`;
      btn.textContent = fmtCur(cents / 100);
      btn.addEventListener('click', () => removeCoin(idx));
      trayCoinsEl.appendChild(btn);
    });
  }

  function render() {
    const total = getTotalValue();
    const totalCents = Math.round(total * 100);
    const w = Math.floor(totalCents / 100);
    const tenths = Math.floor((totalCents % 100) / 10);
    const hundredths = totalCents % 10;

    eqMain.textContent = `${fmtCur(total)}  =  ${fmtNum(total, 2)}`;
    eqSub.textContent = t('decimais.decomp', { w, t: tenths, h: hundredths });

    renderNumberLine(total);
    renderPalette();
    renderTray();
  }

  btnClear.addEventListener('click', () => {
    state.coins = [];
    challengeCtrl.clearFeedback(true);
    render();
  });

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
