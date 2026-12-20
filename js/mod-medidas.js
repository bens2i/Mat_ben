/**
 * mod-medidas.js — Módulo 9: Relógio e Régua (Bilíngue Matben)
 * Relógio analógico arrastável sincronizado com digital + régua interativa em cm/mm.
 */
(function () {
  'use strict';

  const MODULE_ID = 'medidas';
  const t = (key, params) => window.MatbenI18n.t(key, params);
  const fmtNum = (v, d) => window.MatbenI18n.formatNumber(v, d);

  const state = {
    activeTab: 'clock', // 'clock' | 'ruler'
    totalMinutes: 180,  // 03:00 (mod 720)
    lengthMm: 40        // 4.0 cm
  };

  const eqMain = document.getElementById('med-eq-main');
  const eqSub = document.getElementById('med-eq-sub');
  const tabClock = document.getElementById('tab-clock');
  const tabRuler = document.getElementById('tab-ruler');
  const panelClock = document.getElementById('panel-clock');
  const panelRuler = document.getElementById('panel-ruler');
  const clockSvg = document.getElementById('clock-svg');
  const rulerSvg = document.getElementById('ruler-svg');
  const sliderMm = document.getElementById('slider-mm');

  const headerApi = window.MatbenUI.renderModuleHeader(
    document.getElementById('module-header'),
    {
      moduleId: MODULE_ID,
      titleKey: 'medidas.title',
      subtitleKey: 'medidas.subtitle'
    }
  );

  function formatClockTotal(totalMin) {
    const mMod = ((totalMin % 720) + 720) % 720;
    const hRaw = Math.floor(mMod / 60);
    const h = hRaw === 0 ? 12 : hRaw;
    const m = mMod % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  const CHALLENGES = [
    { id: 1, level: 'easy', tab: 'clock', initMin: 720, targetText: '03:30', instructionKey: 'medidas.c1', successKey: 'medidas.success1' },
    { id: 2, level: 'easy', tab: 'ruler', initMm: 20, targetMm: 50, getInstruction: () => t('medidas.c2', { target: fmtNum(5.0, 1) }), successKey: 'medidas.success2' },
    { id: 3, level: 'easy', tab: 'clock', initMin: 720, targetText: '08:15', instructionKey: 'medidas.c3', successKey: 'medidas.success3' },
    { id: 4, level: 'medium', tab: 'clock', initMin: 135, targetText: '03:00', instructionKey: 'medidas.c4', successKey: 'medidas.success4' },
    { id: 5, level: 'medium', tab: 'ruler', initMm: 20, targetMm: 75, getInstruction: () => t('medidas.c5', { target: fmtNum(7.5, 1) }), successKey: 'medidas.success5' },
    { id: 6, level: 'medium', tab: 'clock', initMin: 400, targetText: '07:15', instructionKey: 'medidas.c6', successKey: 'medidas.success6' },
    { id: 7, level: 'medium', tab: 'ruler', initMm: 35, targetMm: 83, getInstruction: () => t('medidas.c7', { start: fmtNum(3.5, 1) }), successKey: 'medidas.success7' },
    { id: 8, level: 'hard', tab: 'clock', initMin: 620, targetText: '09:35', instructionKey: 'medidas.c8', successKey: 'medidas.success8' },
    { id: 9, level: 'hard', tab: 'ruler', initMm: 120, targetMm: 86, instructionKey: 'medidas.c9', successKey: 'medidas.success9' },
    { id: 10, level: 'hard', tab: 'clock', initMin: 690, targetText: '01:15', instructionKey: 'medidas.c10', successKey: 'medidas.success10' }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomChallenge(prev) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const pick = randInt(0, 3);
      let ch;
      if (pick === 0) {
        const targetMin = randInt(0, 143) * 5;
        const targetText = formatClockTotal(targetMin);
        ch = {
          sig: `c-${targetText}`,
          tab: 'clock',
          initMin: 720,
          targetText,
          getInstruction: () => t('medidas.randClock', { target: targetText })
        };
      } else if (pick === 1) {
        const initMin = randInt(0, 143) * 5;
        const delta = randInt(5, 19) * 5;
        const targetText = formatClockTotal(initMin + delta);
        const startText = formatClockTotal(initMin);
        ch = {
          sig: `ca-${startText}-${delta}`,
          tab: 'clock',
          initMin,
          targetText,
          getInstruction: () => t('medidas.randClockAdd', { start: startText, delta })
        };
      } else if (pick === 2) {
        const targetMm = randInt(15, 145);
        ch = {
          sig: `r-${targetMm}`,
          tab: 'ruler',
          initMm: 10,
          targetMm,
          getInstruction: () => t('medidas.randRuler', { cm: fmtNum(targetMm / 10, 1), mm: targetMm })
        };
      } else {
        const initMm = randInt(80, 145);
        const delta = randInt(15, 65);
        const targetMm = initMm - delta;
        ch = {
          sig: `rs-${initMm}-${delta}`,
          tab: 'ruler',
          initMm,
          targetMm,
          getInstruction: () => t('medidas.randRulerSub', { start: initMm, delta })
        };
      }
      if (!prev || prev.sig !== ch.sig) return ch;
    }
    return {
      sig: 'c-04:45',
      tab: 'clock',
      initMin: 720,
      targetText: '04:45',
      getInstruction: () => t('medidas.randClock', { target: '04:45' })
    };
  }

  const challengeCtrl = window.MatbenUI.createChallengeController({
    moduleId: MODULE_ID,
    container: document.getElementById('challenge-container'),
    freeInstructionKey: 'medidas.freeInstruction',
    challenges: CHALLENGES,
    onGenerateRandom: generateRandomChallenge,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      if (activeChallenge) {
        state.activeTab = activeChallenge.tab;
        if (activeChallenge.tab === 'clock') {
          state.totalMinutes = activeChallenge.initMin;
        } else {
          state.lengthMm = activeChallenge.initMm;
        }
      }
      render();
    }
  });

  function getClockHM() {
    const mMod = ((state.totalMinutes % 720) + 720) % 720;
    const hRaw = Math.floor(mMod / 60);
    const h = hRaw === 0 ? 12 : hRaw;
    const m = mMod % 60;
    return { h, m, text: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` };
  }

  function addMinutes(delta) {
    state.totalMinutes = ((state.totalMinutes + delta) % 720 + 720) % 720;
    render();
    evaluateChallenge();
  }

  function setLengthMm(mm) {
    state.lengthMm = Math.max(0, Math.min(150, Math.round(mm)));
    render();
    evaluateChallenge();
  }

  function evaluateChallenge() {
    const mode = challengeCtrl.getMode();
    if (mode === 'free') return;
    const ch = challengeCtrl.getActiveChallenge();
    if (!ch) return;

    if (ch.tab === 'clock') {
      const { text } = getClockHM();
      if (text === ch.targetText) {
        const successFn = ch.successKey
          ? () => t(ch.successKey)
          : () => t('medidas.successRandClock', { target: ch.targetText });
        challengeCtrl.markCurrentCompleted(successFn);
      } else {
        challengeCtrl.showHint(t('medidas.hintClock', { cur: text, target: ch.targetText }));
      }
      return;
    }

    if (ch.tab === 'ruler') {
      if (state.lengthMm === ch.targetMm) {
        const successFn = ch.successKey
          ? () => t(ch.successKey, { target: fmtNum(ch.targetMm / 10, 1) })
          : () => t('medidas.successRandRuler', { cm: fmtNum(ch.targetMm / 10, 1), mm: ch.targetMm });
        challengeCtrl.markCurrentCompleted(successFn);
      } else if (state.lengthMm < ch.targetMm) {
        challengeCtrl.showHint(t('medidas.hintRulerTargetLess', {
          cm: fmtNum(state.lengthMm / 10, 1),
          mm: state.lengthMm,
          diff: ch.targetMm - state.lengthMm,
          targetMm: ch.targetMm
        }));
      } else {
        challengeCtrl.showHint(t('medidas.hintRulerTargetMore', {
          cm: fmtNum(state.lengthMm / 10, 1),
          mm: state.lengthMm,
          diff: state.lengthMm - ch.targetMm,
          targetMm: ch.targetMm
        }));
      }
    }
  }

  function renderClock() {
    const { h, m, text } = getClockHM();
    eqMain.textContent = text;
    eqSub.textContent = t('medidas.clockSub', { h, m });

    const ns = 'http://www.w3.org/2000/svg';
    clockSvg.innerHTML = '';

    const face = document.createElementNS(ns, 'circle');
    face.setAttribute('cx', '130');
    face.setAttribute('cy', '130');
    face.setAttribute('r', '116');
    face.setAttribute('fill', '#FFFFFF');
    face.setAttribute('stroke', '#0E7490');
    face.setAttribute('stroke-width', '6');
    clockSvg.appendChild(face);

    for (let i = 0; i < 60; i++) {
      const ang = (i * 6 - 90) * (Math.PI / 180);
      const isHour = i % 5 === 0;
      const r1 = isHour ? 96 : 104;
      const r2 = 110;
      const tick = document.createElementNS(ns, 'line');
      tick.setAttribute('x1', String(130 + Math.cos(ang) * r1));
      tick.setAttribute('y1', String(130 + Math.sin(ang) * r1));
      tick.setAttribute('x2', String(130 + Math.cos(ang) * r2));
      tick.setAttribute('y2', String(130 + Math.sin(ang) * r2));
      tick.setAttribute('stroke', isHour ? '#0F172A' : '#94A3B8');
      tick.setAttribute('stroke-width', isHour ? '3' : '1.5');
      clockSvg.appendChild(tick);
    }

    for (let num = 1; num <= 12; num++) {
      const ang = (num * 30 - 90) * (Math.PI / 180);
      const txt = document.createElementNS(ns, 'text');
      txt.setAttribute('x', String(130 + Math.cos(ang) * 80));
      txt.setAttribute('y', String(130 + Math.sin(ang) * 80 + 6));
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('fill', '#0F172A');
      txt.setAttribute('font-size', '18');
      txt.setAttribute('font-weight', '800');
      txt.textContent = String(num);
      clockSvg.appendChild(txt);
    }

    // Hour hand
    const hAng = ((h % 12) * 30 + m * 0.5 - 90) * (Math.PI / 180);
    const hHand = document.createElementNS(ns, 'line');
    hHand.setAttribute('x1', '130');
    hHand.setAttribute('y1', '130');
    hHand.setAttribute('x2', String(130 + Math.cos(hAng) * 58));
    hHand.setAttribute('y2', String(130 + Math.sin(hAng) * 58));
    hHand.setAttribute('stroke', '#0F172A');
    hHand.setAttribute('stroke-width', '7');
    hHand.setAttribute('stroke-linecap', 'round');
    clockSvg.appendChild(hHand);

    // Minute hand
    const mAng = (m * 6 - 90) * (Math.PI / 180);
    const mHand = document.createElementNS(ns, 'line');
    mHand.setAttribute('x1', '130');
    mHand.setAttribute('y1', '130');
    mHand.setAttribute('x2', String(130 + Math.cos(mAng) * 88));
    mHand.setAttribute('y2', String(130 + Math.sin(mAng) * 88));
    mHand.setAttribute('stroke', '#2563EB');
    mHand.setAttribute('stroke-width', '5');
    mHand.setAttribute('stroke-linecap', 'round');
    clockSvg.appendChild(mHand);

    // Minute knob
    const knob = document.createElementNS(ns, 'circle');
    knob.setAttribute('cx', String(130 + Math.cos(mAng) * 88));
    knob.setAttribute('cy', String(130 + Math.sin(mAng) * 88));
    knob.setAttribute('r', '8');
    knob.setAttribute('fill', '#2563EB');
    clockSvg.appendChild(knob);

    const center = document.createElementNS(ns, 'circle');
    center.setAttribute('cx', '130');
    center.setAttribute('cy', '130');
    center.setAttribute('r', '7');
    center.setAttribute('fill', '#0E7490');
    clockSvg.appendChild(center);
  }

  function renderRuler() {
    const cmStr = fmtNum(state.lengthMm / 10, 1);
    eqMain.textContent = t('medidas.rulerReadout', { cm: cmStr, mm: state.lengthMm });
    eqSub.textContent = t('medidas.rulerSub');
    sliderMm.value = String(state.lengthMm);

    const ns = 'http://www.w3.org/2000/svg';
    rulerSvg.innerHTML = '';

    const padX = 20;
    const pxPerMm = 4; // 150 mm * 4 = 600 px -> 640 total width

    // Measured ribbon bar
    const ribbonW = state.lengthMm * pxPerMm;
    const ribbon = document.createElementNS(ns, 'rect');
    ribbon.setAttribute('x', String(padX));
    ribbon.setAttribute('y', '20');
    ribbon.setAttribute('width', String(Math.max(4, ribbonW)));
    ribbon.setAttribute('height', '34');
    ribbon.setAttribute('rx', '6');
    ribbon.setAttribute('fill', '#0E7490');
    rulerSvg.appendChild(ribbon);

    // Drag handle at right end
    const handle = document.createElementNS(ns, 'circle');
    handle.setAttribute('cx', String(padX + ribbonW));
    handle.setAttribute('cy', '37');
    handle.setAttribute('r', '12');
    handle.setAttribute('fill', '#2563EB');
    handle.setAttribute('stroke', '#FFFFFF');
    handle.setAttribute('stroke-width', '3');
    rulerSvg.appendChild(handle);

    // Vertical guide line
    const guide = document.createElementNS(ns, 'line');
    guide.setAttribute('x1', String(padX + ribbonW));
    guide.setAttribute('y1', '54');
    guide.setAttribute('x2', String(padX + ribbonW));
    guide.setAttribute('y2', '150');
    guide.setAttribute('stroke', '#2563EB');
    guide.setAttribute('stroke-width', '2');
    guide.setAttribute('stroke-dasharray', '4 3');
    rulerSvg.appendChild(guide);

    // Ruler body
    const body = document.createElementNS(ns, 'rect');
    body.setAttribute('x', String(padX - 6));
    body.setAttribute('y', '72');
    body.setAttribute('width', '612');
    body.setAttribute('height', '74');
    body.setAttribute('rx', '8');
    body.setAttribute('fill', '#FEF3C7');
    body.setAttribute('stroke', '#B45309');
    body.setAttribute('stroke-width', '2.5');
    rulerSvg.appendChild(body);

    for (let mm = 0; mm <= 150; mm++) {
      const x = padX + mm * pxPerMm;
      const isCm = mm % 10 === 0;
      const isHalf = mm % 5 === 0;
      const h = isCm ? 30 : (isHalf ? 20 : 12);
      const tick = document.createElementNS(ns, 'line');
      tick.setAttribute('x1', String(x));
      tick.setAttribute('y1', '72');
      tick.setAttribute('x2', String(x));
      tick.setAttribute('y2', String(72 + h));
      tick.setAttribute('stroke', '#78350F');
      tick.setAttribute('stroke-width', isCm ? '2' : '1');
      rulerSvg.appendChild(tick);

      if (isCm) {
        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', String(x));
        lbl.setAttribute('y', '128');
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('fill', '#78350F');
        lbl.setAttribute('font-size', '13');
        lbl.setAttribute('font-weight', '800');
        lbl.textContent = String(mm / 10);
        rulerSvg.appendChild(lbl);
      }
    }
  }

  function render() {
    const isClock = state.activeTab === 'clock';
    tabClock.classList.toggle('is-active', isClock);
    tabClock.setAttribute('aria-selected', String(isClock));
    panelClock.hidden = !isClock;

    tabRuler.classList.toggle('is-active', !isClock);
    tabRuler.setAttribute('aria-selected', String(!isClock));
    panelRuler.hidden = isClock;

    if (isClock) renderClock();
    else renderRuler();
  }

  // Pointer drag on clock
  let clockDragging = false;
  function updateClockFromPointer(e) {
    const rect = clockSvg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let deg = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI) + 90;
    if (deg < 0) deg += 360;
    const snappedMin = (Math.round(deg / 30) * 5) % 60;
    const curHour = Math.floor((((state.totalMinutes % 720) + 720) % 720) / 60);
    state.totalMinutes = curHour * 60 + snappedMin;
    render();
    evaluateChallenge();
  }

  clockSvg.addEventListener('pointerdown', (e) => {
    clockDragging = true;
    try { clockSvg.setPointerCapture(e.pointerId); } catch (_) {}
    updateClockFromPointer(e);
  });
  clockSvg.addEventListener('pointermove', (e) => {
    if (clockDragging) updateClockFromPointer(e);
  });
  clockSvg.addEventListener('pointerup', () => { clockDragging = false; });
  clockSvg.addEventListener('pointercancel', () => { clockDragging = false; });

  // Pointer drag on ruler
  let rulerDragging = false;
  function updateRulerFromPointer(e) {
    const rect = rulerSvg.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * 640;
    const mm = Math.round((svgX - 20) / 4);
    setLengthMm(mm);
  }

  rulerSvg.addEventListener('pointerdown', (e) => {
    rulerDragging = true;
    try { rulerSvg.setPointerCapture(e.pointerId); } catch (_) {}
    updateRulerFromPointer(e);
  });
  rulerSvg.addEventListener('pointermove', (e) => {
    if (rulerDragging) updateRulerFromPointer(e);
  });
  rulerSvg.addEventListener('pointerup', () => { rulerDragging = false; });
  rulerSvg.addEventListener('pointercancel', () => { rulerDragging = false; });

  tabClock.addEventListener('click', () => { state.activeTab = 'clock'; render(); });
  tabRuler.addEventListener('click', () => { state.activeTab = 'ruler'; render(); });
  document.getElementById('btn-m-dec15').addEventListener('click', () => addMinutes(-15));
  document.getElementById('btn-m-dec5').addEventListener('click', () => addMinutes(-5));
  document.getElementById('btn-m-inc5').addEventListener('click', () => addMinutes(5));
  document.getElementById('btn-m-inc15').addEventListener('click', () => addMinutes(15));
  document.getElementById('btn-h-inc1').addEventListener('click', () => addMinutes(60));
  sliderMm.addEventListener('input', () => setLengthMm(Number(sliderMm.value)));
  document.getElementById('btn-mm-dec').addEventListener('click', () => setLengthMm(state.lengthMm - 1));
  document.getElementById('btn-mm-inc').addEventListener('click', () => setLengthMm(state.lengthMm + 1));
  document.getElementById('btn-cm-inc').addEventListener('click', () => setLengthMm(state.lengthMm + 10));

  window.MatbenI18n.onLangChange(() => render());
  window.MatbenI18n.applyTranslations();
  render();
})();
