/**
 * mini-lesson.js — Modal da Mini Aula em 3 cartões do Matben
 * - Cartão 1: Ideia no mundo real (máx. 2 frases)
 * - Cartão 2: Exemplo visual pronto com diagrama SVG inline bilíngue
 * - Cartão 3: Regra de ouro + botão "Começar a testar" (grava lessonSeen: true)
 * - Áudio TTS via Web Speech API (pt-BR / en-US) com cancelamento seguro
 */
(function (global) {
  'use strict';

  const TOTAL_STEPS = 3;
  const lessons = Object.create(null);

  let activeState = null;

  function tr(key, params) {
    if (global.MatbenI18n && typeof global.MatbenI18n.t === 'function') {
      return global.MatbenI18n.t(key, params);
    }
    return key;
  }

  function getLang() {
    if (global.MatbenI18n && typeof global.MatbenI18n.getLang === 'function') {
      return global.MatbenI18n.getLang();
    }
    return 'pt';
  }

  function isSpeechSupported() {
    try {
      return Boolean(
        global.speechSynthesis &&
        typeof global.speechSynthesis.speak === 'function' &&
        typeof global.speechSynthesis.cancel === 'function' &&
        typeof global.SpeechSynthesisUtterance === 'function'
      );
    } catch (_) {
      return false;
    }
  }

  function stopSpeech() {
    try {
      if (global.speechSynthesis && typeof global.speechSynthesis.cancel === 'function') {
        global.speechSynthesis.cancel();
      }
    } catch (err) {
      console.warn('[MatbenMiniLesson] Falha ao cancelar fala TTS:', err);
    }
    if (activeState) {
      activeState.isSpeaking = false;
      updateAudioButtonUI();
    }
  }

  function createSpeakerIcon() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const poly = document.createElementNS(svgNS, 'polygon');
    poly.setAttribute('points', '11 5 6 9 2 9 2 15 6 15 11 19 11 5');
    const path1 = document.createElementNS(svgNS, 'path');
    path1.setAttribute('d', 'M15.54 8.46a5 5 0 0 1 0 7.07');
    const path2 = document.createElementNS(svgNS, 'path');
    path2.setAttribute('d', 'M19.07 4.93a10 10 0 0 1 0 14.14');

    svg.append(poly, path1, path2);
    return svg;
  }

  function createStopIcon() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');

    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', '6');
    rect.setAttribute('y', '6');
    rect.setAttribute('width', '12');
    rect.setAttribute('height', '12');
    rect.setAttribute('rx', '2');

    svg.appendChild(rect);
    return svg;
  }

  function updateAudioButtonUI() {
    if (!activeState || !activeState.audioBtn) return;
    const btn = activeState.audioBtn;
    const speaking = Boolean(activeState.isSpeaking);
    btn.innerHTML = '';
    btn.append(
      speaking ? createStopIcon() : createSpeakerIcon(),
      document.createTextNode(speaking ? tr('lesson.stopAudio') : tr('lesson.listen'))
    );
    btn.classList.toggle('is-speaking', speaking);
    btn.setAttribute('aria-pressed', String(speaking));
    btn.setAttribute('aria-label', speaking ? tr('lesson.stopAudioAria') : tr('lesson.listenAria'));
  }

  function getSpeechTextForStep(def, step) {
    if (step === 1) {
      return `${tr('lesson.step1Kicker')}. ${tr(def.card1Key)}`;
    }
    if (step === 2) {
      const extra = def.card2SpeechKey ? tr(def.card2SpeechKey) : tr(def.card2TextKey);
      return `${tr('lesson.step2Kicker')}. ${extra}`;
    }
    return `${tr('lesson.step3Kicker')}. ${tr(def.card3Key)}`;
  }

  function toggleSpeak() {
    if (!activeState || !isSpeechSupported()) return;

    if (activeState.isSpeaking) {
      stopSpeech();
      return;
    }

    stopSpeech();

    const text = getSpeechTextForStep(activeState.def, activeState.step);
    const langCode = getLang() === 'en' ? 'en-US' : 'pt-BR';

    try {
      const utterance = new global.SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.rate = 0.98;
      utterance.onend = () => {
        if (activeState) {
          activeState.isSpeaking = false;
          updateAudioButtonUI();
        }
      };
      utterance.onerror = () => {
        if (activeState) {
          activeState.isSpeaking = false;
          updateAudioButtonUI();
        }
      };
      activeState.isSpeaking = true;
      updateAudioButtonUI();
      global.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('[MatbenMiniLesson] Não foi possível reproduzir áudio TTS:', err);
      if (activeState) {
        activeState.isSpeaking = false;
        updateAudioButtonUI();
      }
    }
  }

  function getFocusableElements(container) {
    if (!container) return [];
    const selector = 'button:not([disabled]):not([hidden]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll(selector)).filter((el) => el.offsetParent !== null);
  }

  function renderCurrentCard() {
    if (!activeState) return;
    const {
      moduleId,
      def,
      step,
      backdrop,
      titleEl,
      progressEl,
      dotsEl,
      bodyEl,
      skipBtn,
      prevBtn,
      nextBtn
    } = activeState;

    backdrop.setAttribute('aria-label', tr('lesson.modalAria'));
    backdrop.dataset.step = String(step);
    titleEl.textContent = tr(def.titleKey || `mod.${moduleId}.title`);
    progressEl.textContent = tr('lesson.progress', { step, total: TOTAL_STEPS });

    dotsEl.innerHTML = '';
    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const dot = document.createElement('span');
      dot.className = 'mini-lesson-dot' + (i === step ? ' is-active' : (i < step ? ' is-done' : ''));
      dot.setAttribute('aria-hidden', 'true');
      dotsEl.appendChild(dot);
    }

    bodyEl.innerHTML = '';
    bodyEl.scrollTop = 0;

    const topRow = document.createElement('div');
    topRow.className = 'mini-lesson-card-top';

    const kicker = document.createElement('span');
    kicker.className = `mini-lesson-kicker is-step-${step}`;
    kicker.textContent = tr(`lesson.step${step}Kicker`);
    topRow.appendChild(kicker);

    if (isSpeechSupported()) {
      const audioBtn = document.createElement('button');
      audioBtn.type = 'button';
      audioBtn.className = 'btn btn-secondary btn-audio';
      audioBtn.dataset.lessonAction = 'audio';
      audioBtn.addEventListener('click', toggleSpeak);
      activeState.audioBtn = audioBtn;
      updateAudioButtonUI();
      topRow.appendChild(audioBtn);
    } else {
      activeState.audioBtn = null;
    }

    bodyEl.appendChild(topRow);

    if (step === 1) {
      const cardBox = document.createElement('div');
      cardBox.className = 'mini-lesson-story-box';
      const p = document.createElement('p');
      p.className = 'mini-lesson-text';
      p.textContent = tr(def.card1Key);
      cardBox.appendChild(p);
      bodyEl.appendChild(cardBox);
    } else if (step === 2) {
      const svgBox = document.createElement('div');
      svgBox.className = 'mini-lesson-svg-box';
      if (typeof def.renderSvg === 'function') {
        const rendered = def.renderSvg(tr, global.MatbenI18n);
        if (typeof rendered === 'string') {
          svgBox.innerHTML = rendered;
        } else if (rendered instanceof Node) {
          svgBox.appendChild(rendered);
        }
      }
      bodyEl.appendChild(svgBox);

      if (def.card2TextKey) {
        const caption = document.createElement('p');
        caption.className = 'mini-lesson-caption';
        caption.textContent = tr(def.card2TextKey);
        bodyEl.appendChild(caption);
      }
    } else {
      const tipBox = document.createElement('div');
      tipBox.className = 'mini-lesson-tip-box';
      const tipText = document.createElement('p');
      tipText.className = 'mini-lesson-tip-text';
      tipText.textContent = tr(def.card3Key);
      tipBox.appendChild(tipText);
      bodyEl.appendChild(tipBox);
    }

    // Rodapé de navegação
    skipBtn.textContent = tr('lesson.skip');
    skipBtn.hidden = step === TOTAL_STEPS;

    prevBtn.textContent = tr('lesson.prev');
    prevBtn.disabled = step === 1;

    if (step < TOTAL_STEPS) {
      nextBtn.textContent = tr('lesson.next');
      nextBtn.className = 'btn btn-primary';
      nextBtn.dataset.lessonAction = 'next';
    } else {
      nextBtn.textContent = tr('lesson.start');
      nextBtn.className = 'btn btn-success';
      nextBtn.dataset.lessonAction = 'start';
    }
  }

  function close(markSeen) {
    if (!activeState) return;
    const state = activeState;
    stopSpeech();

    if (markSeen && global.MatbenStorage && typeof global.MatbenStorage.markLessonSeen === 'function') {
      global.MatbenStorage.markLessonSeen(state.moduleId, true);
    }

    document.removeEventListener('keydown', state.onKeyDown);
    if (typeof state.unsubscribeLang === 'function') {
      state.unsubscribeLang();
    }
    state.backdrop.remove();
    activeState = null;

    if (state.previousFocus && typeof state.previousFocus.focus === 'function' && document.contains(state.previousFocus)) {
      state.previousFocus.focus();
    }
  }

  function goToStep(nextStep) {
    if (!activeState) return;
    const clamped = Math.max(1, Math.min(TOTAL_STEPS, nextStep));
    if (clamped === activeState.step) return;
    stopSpeech();
    activeState.step = clamped;
    renderCurrentCard();
  }

  function open(moduleId) {
    const def = lessons[moduleId];
    if (!def) {
      console.warn('[MatbenMiniLesson] Mini aula não registrada para o módulo:', moduleId);
      return false;
    }

    if (activeState) {
      close(false);
    }

    const previousFocus = document.activeElement;

    const backdrop = document.createElement('div');
    backdrop.id = 'matben-mini-lesson-backdrop';
    backdrop.className = 'mini-lesson-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'mini-lesson-title');
    backdrop.dataset.module = moduleId;

    const dialog = document.createElement('div');
    dialog.className = 'mini-lesson-dialog';

    // Cabeçalho
    const header = document.createElement('div');
    header.className = 'mini-lesson-header';

    const headerLeft = document.createElement('div');
    headerLeft.className = 'mini-lesson-header-left';

    const titleEl = document.createElement('h2');
    titleEl.id = 'mini-lesson-title';
    titleEl.className = 'mini-lesson-title';

    const progressWrap = document.createElement('div');
    progressWrap.className = 'mini-lesson-progress-wrap';

    const progressEl = document.createElement('span');
    progressEl.className = 'mini-lesson-progress';
    progressEl.id = 'mini-lesson-progress';

    const dotsEl = document.createElement('div');
    dotsEl.className = 'mini-lesson-dots';

    progressWrap.append(progressEl, dotsEl);
    headerLeft.append(titleEl, progressWrap);

    const headerRight = document.createElement('div');
    headerRight.className = 'mini-lesson-header-right';
    if (global.MatbenUI && typeof global.MatbenUI.createLangSwitch === 'function') {
      headerRight.appendChild(global.MatbenUI.createLangSwitch());
    }

    header.append(headerLeft, headerRight);

    // Corpo
    const bodyEl = document.createElement('div');
    bodyEl.className = 'mini-lesson-body';

    // Rodapé
    const footer = document.createElement('div');
    footer.className = 'mini-lesson-footer';

    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'btn btn-ghost mini-lesson-skip';
    skipBtn.dataset.lessonAction = 'skip';
    skipBtn.addEventListener('click', () => close(true));

    const navGroup = document.createElement('div');
    navGroup.className = 'mini-lesson-nav';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn btn-secondary';
    prevBtn.dataset.lessonAction = 'prev';
    prevBtn.addEventListener('click', () => {
      if (activeState && activeState.step > 1) {
        goToStep(activeState.step - 1);
      }
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn btn-primary';
    nextBtn.dataset.lessonAction = 'next';
    nextBtn.addEventListener('click', () => {
      if (!activeState) return;
      if (activeState.step < TOTAL_STEPS) {
        goToStep(activeState.step + 1);
      } else {
        close(true);
      }
    });

    navGroup.append(prevBtn, nextBtn);
    footer.append(skipBtn, navGroup);

    dialog.append(header, bodyEl, footer);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(false);
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusableElements(dialog);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        close(false);
      }
    });

    document.addEventListener('keydown', onKeyDown);

    const unsubscribeLang = global.MatbenI18n && typeof global.MatbenI18n.onLangChange === 'function'
      ? global.MatbenI18n.onLangChange(() => {
        stopSpeech();
        renderCurrentCard();
      })
      : null;

    activeState = {
      moduleId,
      def,
      step: 1,
      isSpeaking: false,
      previousFocus,
      backdrop,
      dialog,
      titleEl,
      progressEl,
      dotsEl,
      bodyEl,
      skipBtn,
      prevBtn,
      nextBtn,
      audioBtn: null,
      onKeyDown,
      unsubscribeLang
    };

    renderCurrentCard();
    nextBtn.focus();
    return true;
  }

  function register(moduleId, def) {
    if (!moduleId || !def) return;
    lessons[moduleId] = def;
  }

  function hasLesson(moduleId) {
    return Boolean(lessons[moduleId]);
  }

  function maybeAutoOpen(moduleId) {
    if (!hasLesson(moduleId)) return false;
    const seen = global.MatbenStorage && typeof global.MatbenStorage.isLessonSeen === 'function'
      ? global.MatbenStorage.isLessonSeen(moduleId)
      : false;
    if (!seen) {
      return open(moduleId);
    }
    return false;
  }

  function isOpen() {
    return Boolean(activeState);
  }

  // Registro de Mini Aulas e diagramas SVG inline por módulo
  register('dezena', {
    titleKey: 'dezena.title',
    card1Key: 'lesson.dezena.card1',
    card2TextKey: 'lesson.dezena.card2Text',
    card3Key: 'lesson.dezena.card3',
    renderSvg: (t) => {
      let cells = '';
      for (let i = 0; i < 10; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const x = 60 + col * 60;
        const y = 18 + row * 56;
        const isBlue = i < 7;
        const fill = isBlue ? '#2563EB' : '#D97706';
        const stroke = isBlue ? '#1D4ED8' : '#92400E';
        const hi = isBlue ? '#60A5FA' : '#FBBF24';
        cells += `
          <rect x="${x}" y="${y}" width="52" height="48" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
          <circle cx="${x + 26}" cy="${y + 24}" r="16" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <circle cx="${x + 21}" cy="${y + 19}" r="4.5" fill="${hi}" opacity="0.55"/>
        `;
      }
      return `
        <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="7 + 3 = 10">
          <rect x="48" y="8" width="324" height="122" rx="14" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2.5"/>
          ${cells}
          <rect x="20" y="144" width="96" height="28" rx="14" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1.5"/>
          <text x="68" y="162" text-anchor="middle" font-size="13" font-weight="800" fill="#1D4ED8">${t('lesson.dezena.svgBlue')}</text>
          <text x="128" y="163" text-anchor="middle" font-size="16" font-weight="800" fill="#475569">+</text>
          <rect x="140" y="144" width="96" height="28" rx="14" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1.5"/>
          <text x="188" y="162" text-anchor="middle" font-size="13" font-weight="800" fill="#92400E">${t('lesson.dezena.svgAmber')}</text>
          <text x="248" y="163" text-anchor="middle" font-size="16" font-weight="800" fill="#475569">=</text>
          <rect x="260" y="144" width="142" height="28" rx="14" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="1.5"/>
          <text x="331" y="162" text-anchor="middle" font-size="12.5" font-weight="800" fill="#065F46">${t('lesson.dezena.svgFull')}</text>
          <text x="210" y="196" text-anchor="middle" font-family="monospace" font-size="18" font-weight="800" fill="#0F172A">7 + 3 = 10</text>
        </svg>
      `;
    }
  });

  register('base10', {
    titleKey: 'base10.title',
    card1Key: 'lesson.base10.card1',
    card2TextKey: 'lesson.base10.card2Text',
    card3Key: 'lesson.base10.card3',
    renderSvg: (t) => {
      let cubes = '';
      for (let i = 0; i < 10; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 64 + col * 30;
        const y = 26 + row * 22;
        cubes += `<rect x="${x}" y="${y}" width="22" height="18" rx="4" fill="#047857" stroke="#065F46" stroke-width="1.8"/>`;
      }
      let rodSegs = '';
      for (let i = 0; i < 10; i++) {
        const y = 22 + i * 11.4;
        rodSegs += `<rect x="307" y="${y}" width="26" height="11.4" fill="#B45309" stroke="#FDE68A" stroke-width="1"/>`;
      }
      return `
        <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="${t('lesson.base10.svgEq')}">
          <rect x="24" y="12" width="136" height="148" rx="12" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="2"/>
          ${cubes}
          <text x="92" y="152" text-anchor="middle" font-size="12" font-weight="800" fill="#065F46">${t('lesson.base10.svgCubes')}</text>

          <rect x="174" y="54" width="72" height="24" rx="12" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1.5"/>
          <text x="210" y="70" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1D4ED8">${t('lesson.base10.svgAction')}</text>
          <path d="M178 92 H234 M224 83 L236 92 L224 101" fill="none" stroke="#2563EB" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>

          <rect x="260" y="12" width="136" height="148" rx="12" fill="#FFFBEB" stroke="#FDE68A" stroke-width="2"/>
          ${rodSegs}
          <rect x="307" y="22" width="26" height="114" rx="4" fill="none" stroke="#78350F" stroke-width="2"/>
          <text x="328" y="152" text-anchor="middle" font-size="12" font-weight="800" fill="#92400E">${t('lesson.base10.svgRod')}</text>

          <text x="210" y="190" text-anchor="middle" font-family="monospace" font-size="17" font-weight="800" fill="#0F172A">${t('lesson.base10.svgEq')}</text>
        </svg>
      `;
    }
  });

  register('multiplicacao', {
    titleKey: 'mult.title',
    card1Key: 'lesson.multiplicacao.card1',
    card2TextKey: 'lesson.multiplicacao.card2Text',
    card3Key: 'lesson.multiplicacao.card3',
    renderSvg: (t) => {
      let gridCells = '';
      const cellW = 24;
      const cellH = 18;
      const gap = 3;
      const startX = 104;
      const startY = 30;
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 7; c++) {
          const isPartB = c >= 5;
          const extraGap = isPartB ? 12 : 0;
          const x = startX + c * (cellW + gap) + extraGap;
          const y = startY + r * (cellH + gap);
          const fill = isPartB ? '#B45309' : '#0E7490';
          gridCells += `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="3.5" fill="${fill}"/>`;
        }
      }
      return `
        <svg viewBox="0 0 420 220" width="100%" role="img" aria-label="${t('lesson.multiplicacao.svgSum')}">
          <text x="170" y="21" text-anchor="middle" font-size="13" font-weight="800" fill="#155E75">5</text>
          <text x="275" y="21" text-anchor="middle" font-size="13" font-weight="800" fill="#92400E">2</text>
          <text x="54" y="96" text-anchor="middle" font-size="13" font-weight="800" fill="#334155">${t('lesson.multiplicacao.svgRows')}</text>
          ${gridCells}
          <line x1="242" y1="24" x2="242" y2="160" stroke="#0F172A" stroke-width="2" stroke-dasharray="4 3"/>
          <rect x="92" y="164" width="110" height="24" rx="12" fill="#ECFEFF" stroke="#A5F3FC" stroke-width="1.5"/>
          <text x="147" y="180" text-anchor="middle" font-family="monospace" font-size="12.5" font-weight="800" fill="#155E75">${t('lesson.multiplicacao.svgPartA')}</text>
          <text x="216" y="181" text-anchor="middle" font-size="15" font-weight="800" fill="#475569">+</text>
          <rect x="230" y="164" width="110" height="24" rx="12" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1.5"/>
          <text x="285" y="180" text-anchor="middle" font-family="monospace" font-size="12.5" font-weight="800" fill="#92400E">${t('lesson.multiplicacao.svgPartB')}</text>
          <text x="210" y="210" text-anchor="middle" font-family="monospace" font-size="16.5" font-weight="800" fill="#0F172A">${t('lesson.multiplicacao.svgSum')}</text>
        </svg>
      `;
    }
  });

  register('divisao', {
    titleKey: 'divisao.title',
    card1Key: 'lesson.divisao.card1',
    card2TextKey: 'lesson.divisao.card2Text',
    card3Key: 'lesson.divisao.card3',
    renderSvg: (t) => `
      <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="${t('lesson.divisao.svgEq')}">
        <rect x="20" y="20" width="122" height="120" rx="14" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="2.5"/>
        <text x="81" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="#1D4ED8">${t('lesson.divisao.svgG1')}</text>
        <circle cx="51" cy="92" r="14" fill="#EA580C" stroke="#9A3412" stroke-width="2"/>
        <circle cx="81" cy="92" r="14" fill="#EA580C" stroke="#9A3412" stroke-width="2"/>
        <circle cx="111" cy="92" r="14" fill="#EA580C" stroke="#9A3412" stroke-width="2"/>

        <rect x="156" y="20" width="122" height="120" rx="14" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="2.5"/>
        <text x="217" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="#1D4ED8">${t('lesson.divisao.svgG2')}</text>
        <circle cx="187" cy="92" r="14" fill="#EA580C" stroke="#9A3412" stroke-width="2"/>
        <circle cx="217" cy="92" r="14" fill="#EA580C" stroke="#9A3412" stroke-width="2"/>
        <circle cx="247" cy="92" r="14" fill="#EA580C" stroke="#9A3412" stroke-width="2"/>

        <rect x="296" y="20" width="104" height="120" rx="14" fill="#FFFBEB" stroke="#FDE68A" stroke-width="2.5" stroke-dasharray="5 3"/>
        <text x="348" y="44" text-anchor="middle" font-size="12.5" font-weight="800" fill="#92400E">${t('lesson.divisao.svgRem')}</text>
        <circle cx="348" cy="92" r="15" fill="#D97706" stroke="#92400E" stroke-width="2.2"/>

        <rect x="78" y="156" width="264" height="34" rx="17" fill="#FFF7ED" stroke="#FED7AA" stroke-width="1.5"/>
        <text x="210" y="178" text-anchor="middle" font-family="monospace" font-size="15.5" font-weight="800" fill="#9A3412">${t('lesson.divisao.svgEq')}</text>
      </svg>
    `
  });

  register('fracoes', {
    titleKey: 'fracoes.title',
    card1Key: 'lesson.fracoes.card1',
    card2TextKey: 'lesson.fracoes.card2Text',
    card3Key: 'lesson.fracoes.card3',
    renderSvg: (t) => `
      <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="${t('lesson.fracoes.svgEq')}">
        <rect x="30" y="16" width="360" height="32" rx="8" fill="#0F172A"/>
        <text x="210" y="37" text-anchor="middle" font-family="monospace" font-size="14" font-weight="800" fill="#FFFFFF">${t('lesson.fracoes.svgWhole')}</text>

        <rect x="30" y="60" width="360" height="36" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <rect x="30" y="60" width="180" height="36" rx="8" fill="#2563EB"/>
        <text x="120" y="83" text-anchor="middle" font-family="monospace" font-size="15" font-weight="800" fill="#FFFFFF">1/2</text>

        <rect x="30" y="106" width="360" height="36" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="4 3"/>
        <rect x="30" y="106" width="89" height="36" rx="8" fill="#047857"/>
        <text x="74.5" y="129" text-anchor="middle" font-family="monospace" font-size="14" font-weight="800" fill="#FFFFFF">1/4</text>
        <rect x="121" y="106" width="89" height="36" rx="8" fill="#047857"/>
        <text x="165.5" y="129" text-anchor="middle" font-family="monospace" font-size="14" font-weight="800" fill="#FFFFFF">1/4</text>

        <line x1="210" y1="52" x2="210" y2="152" stroke="#047857" stroke-width="2.5" stroke-dasharray="4 3"/>
        <rect x="224" y="80" width="152" height="28" rx="14" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="1.5"/>
        <text x="300" y="99" text-anchor="middle" font-size="13" font-weight="800" fill="#065F46">${t('lesson.fracoes.svgSame')}</text>

        <rect x="74" y="160" width="272" height="32" rx="16" fill="#F5F3FF" stroke="#DDD6FE" stroke-width="1.5"/>
        <text x="210" y="181" text-anchor="middle" font-family="monospace" font-size="15.5" font-weight="800" fill="#6D28D9">${t('lesson.fracoes.svgEq')}</text>
      </svg>
    `
  });

  register('decimais', {
    titleKey: 'decimais.title',
    card1Key: 'lesson.decimais.card1',
    card2TextKey: 'lesson.decimais.card2Text',
    card3Key: 'lesson.decimais.card3',
    renderSvg: (t, i18n) => {
      const c1 = i18n.formatCurrency(1);
      const c50 = i18n.formatCurrency(0.5);
      const cTotal = i18n.formatCurrency(1.5);
      const nTotal = i18n.formatNumber(1.5, 2);
      return `
        <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="${c1} + ${c50} = ${cTotal}">
          <circle cx="96" cy="48" r="30" fill="#FEF3C7" stroke="#D97706" stroke-width="3"/>
          <text x="96" y="53" text-anchor="middle" font-family="monospace" font-size="11.5" font-weight="800" fill="#78350F">${c1}</text>

          <text x="148" y="55" text-anchor="middle" font-size="20" font-weight="800" fill="#475569">+</text>

          <circle cx="198" cy="48" r="28" fill="#E2E8F0" stroke="#475569" stroke-width="3"/>
          <text x="198" y="53" text-anchor="middle" font-family="monospace" font-size="11" font-weight="800" fill="#0F172A">${c50}</text>

          <text x="248" y="55" text-anchor="middle" font-size="20" font-weight="800" fill="#475569">=</text>

          <rect x="268" y="30" width="126" height="36" rx="18" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="2"/>
          <text x="331" y="53" text-anchor="middle" font-family="monospace" font-size="14" font-weight="800" fill="#065F46">${cTotal}</text>

          <path d="M210 86 V120 M202 112 L210 122 L218 112" fill="none" stroke="#047857" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

          <line x1="42" y1="150" x2="378" y2="150" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
          <line x1="42" y1="140" x2="42" y2="160" stroke="#334155" stroke-width="2.5"/>
          <line x1="154" y1="140" x2="154" y2="160" stroke="#334155" stroke-width="2.5"/>
          <line x1="266" y1="140" x2="266" y2="160" stroke="#334155" stroke-width="2.5"/>
          <line x1="378" y1="140" x2="378" y2="160" stroke="#334155" stroke-width="2.5"/>

          <text x="42" y="177" text-anchor="middle" font-family="monospace" font-size="13" font-weight="800" fill="#475569">0</text>
          <text x="154" y="177" text-anchor="middle" font-family="monospace" font-size="13" font-weight="800" fill="#475569">1</text>
          <text x="266" y="177" text-anchor="middle" font-family="monospace" font-size="13" font-weight="800" fill="#475569">2</text>
          <text x="378" y="177" text-anchor="middle" font-family="monospace" font-size="13" font-weight="800" fill="#475569">3</text>

          <circle cx="210" cy="150" r="8" fill="#047857" stroke="#FFFFFF" stroke-width="2.5"/>
          <rect x="176" y="124" width="68" height="20" rx="10" fill="#047857"/>
          <text x="210" y="138" text-anchor="middle" font-family="monospace" font-size="11.5" font-weight="800" fill="#FFFFFF">${nTotal}</text>
          <text x="210" y="197" text-anchor="middle" font-size="12" font-weight="700" fill="#065F46">${t('lesson.decimais.svgMiddle')}</text>
        </svg>
      `;
    }
  });

  register('padroes', {
    titleKey: 'padroes.title',
    card1Key: 'lesson.padroes.card1',
    card2TextKey: 'lesson.padroes.card2Text',
    card3Key: 'lesson.padroes.card3',
    renderSvg: (t) => `
      <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="4 + 5 = 6 + 3">
        <rect x="115" y="10" width="190" height="26" rx="13" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="1.5"/>
        <text x="210" y="27" text-anchor="middle" font-size="12.5" font-weight="800" fill="#065F46">${t('lesson.padroes.svgBalanced')}</text>

        <rect x="44" y="64" width="122" height="32" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.5"/>
        <text x="105" y="85" text-anchor="middle" font-family="monospace" font-size="15" font-weight="800" fill="#1D4ED8">${t('lesson.padroes.svgLeft')}</text>

        <rect x="254" y="64" width="122" height="32" rx="8" fill="#ECFDF5" stroke="#047857" stroke-width="2.5"/>
        <text x="315" y="85" text-anchor="middle" font-family="monospace" font-size="15" font-weight="800" fill="#065F46">${t('lesson.padroes.svgRight')}</text>

        <rect x="54" y="96" width="312" height="11" rx="5.5" fill="#047857"/>
        <polygon points="210,104 188,164 232,164" fill="#475569"/>
        <rect x="148" y="162" width="124" height="13" rx="6.5" fill="#334155"/>
        <circle cx="210" cy="101.5" r="7" fill="#0F172A" stroke="#FFFFFF" stroke-width="2"/>

        <text x="210" y="196" text-anchor="middle" font-family="monospace" font-size="17" font-weight="800" fill="#0F172A">4 + 5 = 6 + 3</text>
      </svg>
    `
  });

  register('geometria', {
    titleKey: 'geo.title',
    card1Key: 'lesson.geometria.card1',
    card2TextKey: 'lesson.geometria.card2Text',
    card3Key: 'lesson.geometria.card3',
    renderSvg: (t) => {
      let leftCells = '';
      let rightCells = '';
      let n = 1;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          const lx = 48 + c * 40;
          const ly = 56 + r * 40;
          leftCells += `
            <rect x="${lx}" y="${ly}" width="40" height="40" fill="#F59E0B" stroke="#D97706" stroke-width="2"/>
            <text x="${lx + 20}" y="${ly + 25}" text-anchor="middle" font-family="monospace" font-size="14" font-weight="800" fill="#FFFFFF">${n++}</text>
          `;
          const rx = 252 + c * 40;
          const ry = 56 + r * 40;
          rightCells += `<rect x="${rx}" y="${ry}" width="40" height="40" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1.5"/>`;
        }
      }
      return `
        <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="${t('lesson.geometria.svgAreaEq')} | ${t('lesson.geometria.svgPerimEq')}">
          <rect x="14" y="10" width="188" height="184" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
          <text x="108" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="#92400E">${t('lesson.geometria.svgAreaTitle')}</text>
          ${leftCells}
          <text x="108" y="176" text-anchor="middle" font-family="monospace" font-size="12.5" font-weight="800" fill="#0F172A">${t('lesson.geometria.svgAreaEq')}</text>

          <rect x="218" y="10" width="188" height="184" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
          <text x="312" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="#78350F">${t('lesson.geometria.svgPerimTitle')}</text>
          ${rightCells}
          <rect x="252" y="56" width="120" height="80" fill="none" stroke="#78350F" stroke-width="4.5" rx="2"/>
          <text x="312" y="50" text-anchor="middle" font-family="monospace" font-size="12" font-weight="800" fill="#78350F">3</text>
          <text x="312" y="152" text-anchor="middle" font-family="monospace" font-size="12" font-weight="800" fill="#78350F">3</text>
          <text x="241" y="101" text-anchor="middle" font-family="monospace" font-size="12" font-weight="800" fill="#78350F">2</text>
          <text x="383" y="101" text-anchor="middle" font-family="monospace" font-size="12" font-weight="800" fill="#78350F">2</text>
          <text x="312" y="176" text-anchor="middle" font-family="monospace" font-size="12.5" font-weight="800" fill="#0F172A">${t('lesson.geometria.svgPerimEq')}</text>
        </svg>
      `;
    }
  });

  register('medidas', {
    titleKey: 'medidas.title',
    card1Key: 'lesson.medidas.card1',
    card2TextKey: 'lesson.medidas.card2Text',
    card3Key: 'lesson.medidas.card3',
    renderSvg: (t, i18n) => {
      const cmLabel = `${i18n.formatNumber(2.5, 1)} cm = 25 mm`;
      let rulerTicks = '';
      for (let mm = 0; mm <= 30; mm++) {
        const x = 232 + mm * 5.2;
        const isCm = mm % 10 === 0;
        const isHalf = mm % 5 === 0 && !isCm;
        const h = isCm ? 20 : (isHalf ? 14 : 9);
        rulerTicks += `<line x1="${x.toFixed(1)}" y1="104" x2="${x.toFixed(1)}" y2="${104 + h}" stroke="${isCm ? '#0F172A' : '#64748B'}" stroke-width="${isCm ? 2 : 1.2}"/>`;
        if (isCm) {
          rulerTicks += `<text x="${x.toFixed(1)}" y="140" text-anchor="middle" font-family="monospace" font-size="11" font-weight="800" fill="#0F172A">${mm / 10}</text>`;
        }
      }
      return `
        <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="03:15 | ${cmLabel}">
          <rect x="12" y="10" width="186" height="184" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
          <circle cx="105" cy="86" r="56" fill="#FFFFFF" stroke="#0E7490" stroke-width="4.5"/>
          <text x="105" y="45" text-anchor="middle" font-size="11" font-weight="800" fill="#0F172A">12</text>
          <text x="148" y="90" text-anchor="middle" font-size="11" font-weight="800" fill="#0F172A">3</text>
          <text x="105" y="135" text-anchor="middle" font-size="11" font-weight="800" fill="#0F172A">6</text>
          <text x="62" y="90" text-anchor="middle" font-size="11" font-weight="800" fill="#0F172A">9</text>
          <line x1="105" y1="86" x2="132" y2="91" stroke="#0F172A" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="105" y1="86" x2="144" y2="86" stroke="#2563EB" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="105" cy="86" r="4.5" fill="#0E7490"/>
          <text x="105" y="162" text-anchor="middle" font-size="11" font-weight="800" fill="#0F172A">${t('lesson.medidas.svgHour')}</text>
          <text x="105" y="179" text-anchor="middle" font-size="11" font-weight="800" fill="#1D4ED8">${t('lesson.medidas.svgMin')}</text>

          <rect x="210" y="10" width="198" height="184" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
          <text x="309" y="34" text-anchor="middle" font-size="12.5" font-weight="800" fill="#155E75">${t('lesson.medidas.svgRulerTitle')}</text>
          <rect x="232" y="54" width="130" height="24" rx="5" fill="#0E7490"/>
          <circle cx="362" cy="66" r="7" fill="#2563EB" stroke="#FFFFFF" stroke-width="2"/>
          <line x1="362" y1="78" x2="362" y2="146" stroke="#2563EB" stroke-width="1.8" stroke-dasharray="3 2"/>
          <rect x="224" y="104" width="172" height="44" rx="6" fill="#FEFCE8" stroke="#CA8A04" stroke-width="1.8"/>
          ${rulerTicks}
          <text x="309" y="177" text-anchor="middle" font-family="monospace" font-size="12.5" font-weight="800" fill="#0F172A">${cmLabel}</text>
        </svg>
      `;
    }
  });

  register('graficos', {
    titleKey: 'graf.title',
    card1Key: 'lesson.graficos.card1',
    card2TextKey: 'lesson.graficos.card2Text',
    card3Key: 'lesson.graficos.card3',
    renderSvg: (t) => {
      const cols = [
        { count: 4, color: '#DC2626', label: t('graf.cat0') },
        { count: 2, color: '#D97706', label: t('graf.cat1') },
        { count: 3, color: '#7C3AED', label: t('graf.cat2') }
      ];
      let barsSvg = '';
      cols.forEach((col, idx) => {
        const x = 34 + idx * 54;
        for (let b = 0; b < col.count; b++) {
          const y = 128 - b * 20;
          barsSvg += `<rect x="${x}" y="${y}" width="36" height="16" rx="4" fill="${col.color}"/>`;
        }
        barsSvg += `<text x="${x + 18}" y="${122 - (col.count - 1) * 20}" text-anchor="middle" font-family="monospace" font-size="12" font-weight="800" fill="${col.color}">${col.count}</text>`;
        barsSvg += `<text x="${x + 18}" y="164" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${col.label}</text>`;
      });
      return `
        <svg viewBox="0 0 420 205" width="100%" role="img" aria-label="${t('lesson.graficos.svgChartTitle')} | ${t('lesson.graficos.svgChance')}">
          <rect x="12" y="10" width="192" height="184" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
          <text x="108" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#1D4ED8">${t('lesson.graficos.svgChartTitle')}</text>
          <line x1="26" y1="148" x2="190" y2="148" stroke="#94A3B8" stroke-width="2"/>
          ${barsSvg}

          <rect x="216" y="10" width="192" height="184" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
          <text x="312" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#1D4ED8">${t('lesson.graficos.svgSpinnerTitle')}</text>
          <circle cx="312" cy="100" r="50" fill="#2563EB" stroke="#FFFFFF" stroke-width="2"/>
          <path d="M312,100 L312,50 A50,50 0 0,1 362,100 Z" fill="#D97706" stroke="#FFFFFF" stroke-width="2"/>
          <line x1="312" y1="50" x2="312" y2="150" stroke="#FFFFFF" stroke-width="2"/>
          <line x1="262" y1="100" x2="362" y2="100" stroke="#FFFFFF" stroke-width="2"/>
          <circle cx="312" cy="100" r="8" fill="#0F172A" stroke="#FFFFFF" stroke-width="2"/>
          <polygon points="312,42 305,54 319,54" fill="#0F172A"/>
          <text x="312" y="176" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F172A">${t('lesson.graficos.svgChance')}</text>
        </svg>
      `;
    }
  });

  // Cancelar fala ao sair da página
  global.addEventListener('pagehide', stopSpeech);

  const api = {
    register,
    hasLesson,
    open,
    close,
    maybeAutoOpen,
    isOpen,
    stopSpeech,
    isSpeechSupported
  };

  global.MatbenMiniLesson = api;
})(window);
