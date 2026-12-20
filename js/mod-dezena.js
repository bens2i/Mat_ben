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
    { id: 1, level: 'easy', type: 'addAmber', initBlue: 6, target: 10, reqAmber: 4, instructionKey: 'dezena.c1', successKey: 'dezena.success1' },
    { id: 2, level: 'easy', type: 'build', initBlue: 0, target: 14, instructionKey: 'dezena.c2', successKey: 'dezena.success2' },
    { id: 3, level: 'easy', type: 'addAmber', initBlue: 3, target: 10, reqAmber: 7, instructionKey: 'dezena.c3', successKey: 'dezena.success3' },
    { id: 4, level: 'medium', type: 'addAmber', initBlue: 8, target: 13, reqAmber: 5, instructionKey: 'dezena.c4', successKey: 'dezena.success4' },
    { id: 5, level: 'medium', type: 'build', initBlue: 0, target: 17, instructionKey: 'dezena.c5', successKey: 'dezena.success5' },
    { id: 6, level: 'medium', type: 'takeAway', initBlue: 15, target: 9, instructionKey: 'dezena.c6', successKey: 'dezena.success6' },
    { id: 7, level: 'medium', type: 'exactColors', initBlue: 0, target: 12, reqBlue: 6, reqAmber: 6, instructionKey: 'dezena.c7', successKey: 'dezena.success7' },
    { id: 8, level: 'hard', type: 'addAmber', initBlue: 7, target: 16, reqAmber: 9, instructionKey: 'dezena.c8', successKey: 'dezena.success8' },
    { id: 9, level: 'hard', type: 'takeAway', initBlue: 18, target: 11, instructionKey: 'dezena.c9', successKey: 'dezena.success9' },
    { id: 10, level: 'hard', type: 'exactColors', initBlue: 0, target: 19, reqBlue: 10, reqAmber: 9, requireFrame1Blue: true, instructionKey: 'dezena.c10', successKey: 'dezena.success10' }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomChallenge(prev) {
    for (let attempt = 0; attempt < 10; attempt++) {
      const pick = randInt(0, 2);
      let ch;
      if (pick === 0) {
        const blue = randInt(2, 8);
        ch = {
          sig: `m10-${blue}`,
          type: 'addAmber',
          initBlue: blue,
          target: 10,
          reqAmber: 10 - blue,
          getInstruction: () => t('dezena.randMake10', { blue })
        };
      } else if (pick === 1) {
        const blue = randInt(6, 9);
        const amber = randInt(11 - blue, Math.min(9, 19 - blue));
        const target = blue + amber;
        ch = {
          sig: `ct-${blue}-${amber}`,
          type: 'addAmber',
          initBlue: blue,
          target,
          reqAmber: amber,
          getInstruction: () => t('dezena.randCrossTen', { blue, amber, target })
        };
      } else {
        const start = randInt(12, 19);
        const target = randInt(5, 11);
        ch = {
          sig: `ta-${start}-${target}`,
          type: 'takeAway',
          initBlue: start,
          target,
          getInstruction: () => t('dezena.randTakeAway', { start, target })
        };
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    return {
      sig: 'm10-5',
      type: 'addAmber',
      initBlue: 5,
      target: 10,
      reqAmber: 5,
      getInstruction: () => t('dezena.randMake10', { blue: 5 })
    };
  }

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'dezena.freeInstruction',
    challenges: CHALLENGES,
    onGenerateRandom: generateRandomChallenge,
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

  function setupMode(mode, activeChallenge) {
    clearCells();
    if (mode === 'free' || !activeChallenge) {
      setColor('blue');
    } else if (activeChallenge.type === 'addAmber') {
      fillPrefix(activeChallenge.initBlue, 'blue');
      setColor('amber');
    } else if (activeChallenge.type === 'takeAway') {
      fillPrefix(activeChallenge.initBlue, 'blue');
      setColor('blue');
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
    const ch = challengeCtrl.getActiveChallenge();
    if (!ch) return;

    const s = getStats();
    const expectedFrame1 = Math.min(10, ch.target);
    const expectedFrame2 = Math.max(0, ch.target - 10);
    const successFn = ch.successKey
      ? () => t(ch.successKey)
      : () => t('dezena.successRand', { total: ch.target });

    if (ch.type === 'addAmber') {
      if (s.blue === ch.initBlue && s.amber === ch.reqAmber && s.total === ch.target && s.frame1 === expectedFrame1 && s.frame2 === expectedFrame2) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (s.blue !== ch.initBlue) {
        challengeCtrl.showHint(t('dezena.hintUseAmber', { blue: ch.initBlue }));
      } else if (s.total < ch.target) {
        challengeCtrl.showHint(t('dezena.hintNeedMore', { current: s.total, diff: ch.target - s.total, target: ch.target }));
      } else if (s.total > ch.target) {
        challengeCtrl.showHint(t('dezena.hintTooMany', { current: s.total, diff: s.total - ch.target, target: ch.target }));
      } else {
        challengeCtrl.showHint(t('dezena.hintFillFirst', { extra: expectedFrame2 }));
      }
      return;
    }

    if (ch.type === 'exactColors') {
      const frame1AllBlue = !ch.requireFrame1Blue || cells.slice(0, 10).every((c) => c === 'blue');
      if (s.total === ch.target && s.blue === ch.reqBlue && s.amber === ch.reqAmber && s.frame1 === expectedFrame1 && s.frame2 === expectedFrame2 && frame1AllBlue) {
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (s.total < ch.target) {
        challengeCtrl.showHint(t('dezena.hintNeedMore', { current: s.total, diff: ch.target - s.total, target: ch.target }));
      } else if (s.total > ch.target) {
        challengeCtrl.showHint(t('dezena.hintTooMany', { current: s.total, diff: s.total - ch.target, target: ch.target }));
      } else if (s.blue !== ch.reqBlue || s.amber !== ch.reqAmber || !frame1AllBlue) {
        challengeCtrl.showHint(t('dezena.hintColors', { blue: ch.reqBlue, amber: ch.reqAmber, curBlue: s.blue, curAmber: s.amber }));
      } else {
        challengeCtrl.showHint(t('dezena.hintFillFirst', { extra: expectedFrame2 }));
      }
      return;
    }

    // 'build' or 'takeAway'
    if (s.total === ch.target && s.frame1 === expectedFrame1 && s.frame2 === expectedFrame2) {
      challengeCtrl.markCurrentCompleted(successFn);
    } else if (s.total < ch.target) {
      challengeCtrl.showHint(t('dezena.hintNeedMore', { current: s.total, diff: ch.target - s.total, target: ch.target }));
    } else if (s.total > ch.target) {
      challengeCtrl.showHint(t('dezena.hintTooMany', { current: s.total, diff: s.total - ch.target, target: ch.target }));
    } else {
      challengeCtrl.showHint(t('dezena.hintFillFirst', { extra: expectedFrame2 }));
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
      setupMode(mode, challengeCtrl.getActiveChallenge());
      challengeCtrl.clearFeedback(true);
    }
  });

  window.MatbenI18n.onLangChange(() => {
    render();
  });

  window.MatbenI18n.applyTranslations();
  render();
})();
