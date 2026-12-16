/**
 * mod-dezena.js — Módulo 1: Quadro de 10 (Ten-Frames)
 * Dois quadros de 10 clicáveis para composição até 20 e amigos do 10.
 */
(function () {
  'use strict';

  const MODULE_ID = 'dezena';
  const t = (key, params) => window.MatbenI18n.t(key, params);

  // Estado: 20 casas (0..9 = 1º quadro, 10..19 = 2º quadro), valor: null | 'blue' | 'amber'
  const cells = new Array(20).fill(null);
  let activeColor = 'blue';

  const frame1El = document.getElementById('frame-1');
  const frame2El = document.getElementById('frame-2');
  const frame1CountEl = document.getElementById('frame1-count');
  const frame2CountEl = document.getElementById('frame2-count');
  const eqEl = document.getElementById('dezena-equation');
  const subEl = document.getElementById('dezena-subreadout');

  const btnBlue = document.getElementById('btn-color-blue');
  const btnAmber = document.getElementById('btn-color-amber');
  const btnAddOne = document.getElementById('btn-add-one');
  const btnFillTen = document.getElementById('btn-fill-ten');
  const btnClear = document.getElementById('btn-clear');

  const headerCtrl = window.MatbenUI.renderModuleHeader(
    document.getElementById('module-header'),
    {
      moduleId: MODULE_ID,
      titleKey: 'dezena.title',
      subtitleKey: 'dezena.subtitle'
    }
  );

  const CHALLENGES = [
    { id: 1, instructionKey: 'dezena.c1' },
    { id: 2, instructionKey: 'dezena.c2' },
    { id: 3, instructionKey: 'dezena.c3' }
  ];

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'dezena.freeInstruction',
    challenges: CHALLENGES,
    onModeChange: setupMode,
    onHeaderUpdate: () => headerCtrl && headerCtrl.updateProgress()
  });

  function setColor(color) {
    activeColor = color;
    btnBlue.classList.toggle('is-selected', color === 'blue');
    btnBlue.setAttribute('aria-pressed', String(color === 'blue'));
    btnAmber.classList.toggle('is-selected', color === 'amber');
    btnAmber.setAttribute('aria-pressed', String(color === 'amber'));
  }

  function clearCells() {
    cells.fill(null);
  }

  function fillPrefix(count, color) {
    for (let i = 0; i < count && i < 20; i++) {
      cells[i] = color;
    }
  }

  function setupMode(mode) {
    clearCells();
    if (mode === 1) {
      fillPrefix(6, 'blue');
      setColor('amber');
    } else if (mode === 2) {
      setColor('blue');
    } else if (mode === 3) {
      fillPrefix(8, 'blue');
      setColor('amber');
    } else {
      setColor('blue');
    }
    render();
  }

  function getStats() {
    let blue = 0;
    let amber = 0;
    let frame1 = 0;
    let frame2 = 0;

    for (let i = 0; i < 20; i++) {
      if (cells[i]) {
        if (cells[i] === 'blue') blue++;
        if (cells[i] === 'amber') amber++;
        if (i < 10) frame1++;
        else frame2++;
      }
    }
    return { blue, amber, total: blue + amber, frame1, frame2 };
  }

  function evaluateChallenge() {
    const mode = challengeCtrl.getMode();
    if (mode === 'free') return;
    const s = getStats();

    if (mode === 1) {
      if (s.frame1 === 10 && s.frame2 === 0 && s.blue === 6 && s.amber === 4) {
        challengeCtrl.markCurrentCompleted(t('dezena.success1'));
      } else if (s.blue !== 6) {
        challengeCtrl.showHint(t('dezena.hintUseAmber', { blue: 6 }));
      } else if (s.total < 10) {
        challengeCtrl.showHint(t('dezena.hintNeedMore', { current: s.total, diff: 10 - s.total, target: 10 }));
      } else if (s.total > 10) {
        challengeCtrl.showHint(t('dezena.hintTooMany', { current: s.total, diff: s.total - 10, target: 10 }));
      } else {
        challengeCtrl.showHint(t('dezena.hintFillFirst', { extra: 0 }));
      }
    } else if (mode === 2) {
      if (s.frame1 === 10 && s.frame2 === 4 && s.total === 14) {
        challengeCtrl.markCurrentCompleted(t('dezena.success2'));
      } else if (s.total < 14) {
        challengeCtrl.showHint(t('dezena.hintNeedMore', { current: s.total, diff: 14 - s.total, target: 14 }));
      } else if (s.total > 14) {
        challengeCtrl.showHint(t('dezena.hintTooMany', { current: s.total, diff: s.total - 14, target: 14 }));
      } else {
        challengeCtrl.showHint(t('dezena.hintFillFirst', { extra: 4 }));
      }
    } else if (mode === 3) {
      if (s.blue === 8 && s.amber === 5 && s.total === 13 && s.frame1 === 10 && s.frame2 === 3) {
        challengeCtrl.markCurrentCompleted(t('dezena.success3'));
      } else if (s.blue !== 8) {
        challengeCtrl.showHint(t('dezena.hintUseAmber', { blue: 8 }));
      } else if (s.total < 13) {
        challengeCtrl.showHint(t('dezena.hintNeedMore', { current: s.total, diff: 13 - s.total, target: 13 }));
      } else if (s.total > 13) {
        challengeCtrl.showHint(t('dezena.hintTooMany', { current: s.total, diff: s.total - 13, target: 13 }));
      } else {
        challengeCtrl.showHint(t('dezena.hintFillFirst', { extra: 3 }));
      }
    }
  }

  function renderReadout() {
    const s = getStats();
    if (s.blue > 0 && s.amber > 0) {
      eqEl.textContent = `${s.blue} + ${s.amber} = ${s.total}`;
    } else if (s.total > 10 && s.frame1 === 10) {
      eqEl.textContent = `10 + ${s.frame2} = ${s.total}`;
    } else {
      eqEl.textContent = t('dezena.totalLabel', { total: s.total });
    }

    if (s.total < 10) {
      subEl.textContent = t('dezena.toMake10', { n: 10 - s.total });
    } else if (s.total === 10) {
      subEl.textContent = t('dezena.exact10');
    } else {
      subEl.textContent = t('dezena.over10', { extra: s.total - 10, total: s.total });
    }
  }

  function renderFrame(container, startIdx, frameNumber) {
    container.innerHTML = '';
    for (let i = 0; i < 10; i++) {
      const idx = startIdx + i;
      const val = cells[idx];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ten-cell';
      btn.dataset.index = String(idx);
      btn.setAttribute('aria-label', t('dezena.cellAria', { frame: frameNumber, pos: i + 1 }));
      btn.setAttribute('aria-pressed', String(Boolean(val)));

      if (val) {
        const dot = document.createElement('span');
        dot.className = `counter-dot is-${val}`;
        btn.appendChild(dot);
      }

      btn.addEventListener('click', () => {
        cells[idx] = cells[idx] ? null : activeColor;
        render();
        evaluateChallenge();
      });

      container.appendChild(btn);
    }
  }

  function render() {
    const s = getStats();
    frame1CountEl.textContent = `${s.frame1} / 10`;
    frame2CountEl.textContent = `${s.frame2} / 10`;
    renderFrame(frame1El, 0, 1);
    renderFrame(frame2El, 10, 2);
    renderReadout();
  }

  btnBlue.addEventListener('click', () => setColor('blue'));
  btnAmber.addEventListener('click', () => setColor('amber'));

  btnAddOne.addEventListener('click', () => {
    const emptyIdx = cells.indexOf(null);
    if (emptyIdx !== -1) {
      cells[emptyIdx] = activeColor;
      render();
      evaluateChallenge();
    }
  });

  btnFillTen.addEventListener('click', () => {
    for (let i = 0; i < 10; i++) {
      if (!cells[i]) cells[i] = activeColor;
    }
    render();
    evaluateChallenge();
  });

  btnClear.addEventListener('click', () => {
    const mode = challengeCtrl.getMode();
    if (mode === 'free') {
      clearCells();
      challengeCtrl.clearFeedback(true);
      render();
    } else {
      setupMode(mode);
      challengeCtrl.clearFeedback(true);
    }
  });

  window.MatbenI18n.onLangChange(() => {
    render();
  });

  window.MatbenI18n.applyTranslations();
  render();
})();
