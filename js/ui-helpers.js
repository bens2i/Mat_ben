/**
 * ui-helpers.js — Componentes compartilhados de UI do Matben:
 * chave PT | EN, cabeçalho de módulo, feedback não-punitivo,
 * controlador de desafios e modal interno (sem alert/confirm/prompt).
 */
(function (global) {
  'use strict';

  let activeModalCleanup = null;

  function tr(key, params) {
    if (global.MatbenI18n && typeof global.MatbenI18n.t === 'function') {
      return global.MatbenI18n.t(key, params);
    }
    return key;
  }

  function createElement(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined && textContent !== null) {
      el.textContent = textContent;
    }
    return el;
  }

  function createArrowLeftIcon() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.4');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M19 12H5M12 19l-7-7 7-7');
    svg.appendChild(path);
    return svg;
  }

  function createLessonIcon() {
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

    const p1 = document.createElementNS(svgNS, 'path');
    p1.setAttribute('d', 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z');
    const p2 = document.createElementNS(svgNS, 'path');
    p2.setAttribute('d', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z');
    svg.append(p1, p2);
    return svg;
  }

  function createShuffleIcon() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.3');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const p1 = document.createElementNS(svgNS, 'polyline');
    p1.setAttribute('points', '16 3 21 3 21 8');
    const p2 = document.createElementNS(svgNS, 'line');
    p2.setAttribute('x1', '4');
    p2.setAttribute('y1', '20');
    p2.setAttribute('x2', '21');
    p2.setAttribute('y2', '3');
    const p3 = document.createElementNS(svgNS, 'polyline');
    p3.setAttribute('points', '21 16 21 21 16 21');
    const p4 = document.createElementNS(svgNS, 'line');
    p4.setAttribute('x1', '15');
    p4.setAttribute('y1', '15');
    p4.setAttribute('x2', '21');
    p4.setAttribute('y2', '21');
    const p5 = document.createElementNS(svgNS, 'line');
    p5.setAttribute('x1', '4');
    p5.setAttribute('y1', '4');
    p5.setAttribute('x2', '9');
    p5.setAttribute('y2', '9');
    svg.append(p1, p2, p3, p4, p5);
    return svg;
  }

  /**
   * Cria o alternador instantâneo de idioma PT | EN (área de toque >= 44x44px)
   */
  function createLangSwitch() {
    const group = createElement('div', 'lang-switch');
    group.setAttribute('role', 'group');
    group.setAttribute('data-i18n-aria', 'lang.switchAria');
    group.setAttribute('aria-label', tr('lang.switchAria'));

    const current = global.MatbenI18n ? global.MatbenI18n.getLang() : 'pt';

    const ptBtn = createElement('button', 'lang-btn', 'PT');
    ptBtn.type = 'button';
    ptBtn.setAttribute('data-lang-btn', 'pt');
    ptBtn.setAttribute('data-i18n-title', 'lang.ptLabel');
    ptBtn.setAttribute('aria-pressed', String(current === 'pt'));
    if (current === 'pt') ptBtn.classList.add('is-active');
    ptBtn.addEventListener('click', () => {
      if (global.MatbenI18n) global.MatbenI18n.setLang('pt');
    });

    const divider = createElement('span', 'lang-divider', '|');
    divider.setAttribute('aria-hidden', 'true');

    const enBtn = createElement('button', 'lang-btn', 'EN');
    enBtn.type = 'button';
    enBtn.setAttribute('data-lang-btn', 'en');
    enBtn.setAttribute('data-i18n-title', 'lang.enLabel');
    enBtn.setAttribute('aria-pressed', String(current === 'en'));
    if (current === 'en') enBtn.classList.add('is-active');
    enBtn.addEventListener('click', () => {
      if (global.MatbenI18n) global.MatbenI18n.setLang('en');
    });

    group.append(ptBtn, divider, enBtn);
    return group;
  }

  /**
   * Modal interno de confirmação (substitui confirm() nativo)
   * Com cleanup de listeners, focus trap e restauração de foco.
   */
  function showConfirmModal(options) {
    const {
      title = tr('ui.confirmTitle'),
      message = '',
      confirmLabel = tr('ui.confirmOk'),
      cancelLabel = tr('ui.confirmCancel'),
      confirmClass = 'btn-primary',
      onConfirm = null,
      onCancel = null
    } = options || {};

    if (typeof activeModalCleanup === 'function') {
      activeModalCleanup(false);
    }

    const previousFocus = document.activeElement;

    const backdrop = createElement('div', 'modal-backdrop');
    backdrop.id = 'matben-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'matben-modal-title');

    const dialog = createElement('div', 'modal-dialog');
    const titleEl = createElement('h2', 'modal-title', title);
    titleEl.id = 'matben-modal-title';

    const msgEl = createElement('p', 'modal-message', message);

    const actions = createElement('div', 'modal-actions');
    const cancelBtn = createElement('button', 'btn btn-secondary', cancelLabel);
    cancelBtn.type = 'button';

    const confirmBtn = createElement('button', `btn ${confirmClass}`, confirmLabel);
    confirmBtn.type = 'button';

    const focusables = [cancelBtn, confirmBtn];

    function closeModal(restoreFocus) {
      document.removeEventListener('keydown', onKeyDown);
      backdrop.remove();
      activeModalCleanup = null;
      if (restoreFocus && previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(true);
        if (typeof onCancel === 'function') onCancel();
        return;
      }
      if (e.key === 'Tab') {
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

    activeModalCleanup = closeModal;

    cancelBtn.addEventListener('click', () => {
      closeModal(true);
      if (typeof onCancel === 'function') onCancel();
    });

    confirmBtn.addEventListener('click', () => {
      closeModal(true);
      if (typeof onConfirm === 'function') onConfirm();
    });

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        closeModal(true);
        if (typeof onCancel === 'function') onCancel();
      }
    });

    document.addEventListener('keydown', onKeyDown);

    actions.append(cancelBtn, confirmBtn);
    dialog.append(titleEl, msgEl, actions);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    cancelBtn.focus();
  }

  /**
   * Atualiza um banner de feedback não-punitivo
   * type: 'info' | 'hint' | 'success'
   */
  function setFeedback(bannerEl, options) {
    if (!bannerEl) return;

    bannerEl.setAttribute('role', 'status');
    bannerEl.setAttribute('aria-live', 'polite');

    if (!options || !options.message) {
      bannerEl.hidden = true;
      bannerEl.innerHTML = '';
      bannerEl.className = 'feedback-banner';
      return;
    }

    const { type = 'info', message, actionLabel, onAction } = options;
    bannerEl.className = `feedback-banner is-${type}`;
    bannerEl.hidden = false;
    bannerEl.innerHTML = '';

    const textSpan = createElement('span', 'feedback-text', message);
    bannerEl.appendChild(textSpan);

    if (actionLabel && typeof onAction === 'function') {
      const actionBtn = createElement('button', 'btn btn-success', actionLabel);
      actionBtn.type = 'button';
      actionBtn.addEventListener('click', onAction);
      bannerEl.appendChild(actionBtn);
    }
  }

  /**
   * Renderiza o cabeçalho padrão Matben de cada módulo com botão voltar, progresso e chave PT | EN
   */
  function renderModuleHeader(container, config) {
    if (!container) return null;
    const {
      moduleId,
      titleKey = '',
      subtitleKey = '',
      title = '',
      subtitle = ''
    } = config;

    container.innerHTML = '';
    const bar = createElement('header', 'module-topbar');

    const left = createElement('div', 'module-topbar-left');
    const backLink = createElement('a', 'btn btn-secondary');
    backLink.href = '../index.html';
    backLink.setAttribute('data-i18n-aria', 'nav.backAria');
    backLink.setAttribute('aria-label', tr('nav.backAria'));
    const backText = createElement('span', '', tr('nav.back'));
    backText.setAttribute('data-i18n', 'nav.back');
    backLink.append(createArrowLeftIcon(), backText);

    const titleWrap = createElement('div', 'module-topbar-titles');
    const brandPill = createElement('span', 'module-brand-pill', 'Matben');
    const h1 = createElement('h1', 'module-topbar-title', titleKey ? tr(titleKey) : title);
    if (titleKey) h1.setAttribute('data-i18n', titleKey);

    const titleRow = createElement('div', 'module-topbar-titlerow');
    titleRow.append(brandPill, h1);
    titleWrap.appendChild(titleRow);

    if (subtitleKey || subtitle) {
      const sub = createElement('p', 'module-topbar-sub', subtitleKey ? tr(subtitleKey) : subtitle);
      if (subtitleKey) sub.setAttribute('data-i18n', subtitleKey);
      titleWrap.appendChild(sub);
    }

    left.append(backLink, titleWrap);

    const right = createElement('div', 'module-topbar-right');

    const hasMiniLesson = Boolean(
      global.MatbenMiniLesson &&
      typeof global.MatbenMiniLesson.hasLesson === 'function' &&
      global.MatbenMiniLesson.hasLesson(moduleId)
    );

    if (hasMiniLesson) {
      const reviewBtn = createElement('button', 'btn btn-secondary btn-review-lesson');
      reviewBtn.type = 'button';
      reviewBtn.id = 'btn-review-lesson';
      reviewBtn.setAttribute('data-i18n-aria', 'lesson.reviewAria');
      reviewBtn.setAttribute('aria-label', tr('lesson.reviewAria'));
      const reviewLabel = createElement('span', '', tr('lesson.reviewBtn'));
      reviewLabel.setAttribute('data-i18n', 'lesson.reviewBtn');
      reviewBtn.append(createLessonIcon(), reviewLabel);
      reviewBtn.addEventListener('click', () => {
        global.MatbenMiniLesson.open(moduleId);
      });
      right.appendChild(reviewBtn);
    }

    const progressPill = createElement('div', 'module-topbar-progress');
    progressPill.setAttribute('aria-live', 'polite');

    const langSwitch = createLangSwitch();
    right.append(progressPill, langSwitch);

    function updateProgress() {
      if (!global.MatbenStorage) return;
      const stats = global.MatbenStorage.getModuleStats(moduleId);
      progressPill.textContent = tr('progress.moduleBadge', {
        completed: stats.completed,
        total: stats.total
      });
    }

    function updateDocTitle() {
      const resolvedTitle = titleKey ? tr(titleKey) : title;
      if (resolvedTitle) {
        document.title = `Matben — ${resolvedTitle}`;
      }
    }

    updateProgress();
    updateDocTitle();

    if (global.MatbenI18n) {
      global.MatbenI18n.onLangChange(() => {
        updateProgress();
        updateDocTitle();
      });
    }

    bar.append(left, right);
    container.appendChild(bar);

    if (hasMiniLesson && config.autoOpenLesson !== false) {
      global.MatbenMiniLesson.maybeAutoOpen(moduleId);
    }

    return { updateProgress };
  }

  /**
   * Controlador bilíngue de Modo Livre + 10 Desafios Progressivos + Desafio Aleatório
   */
  function createChallengeController(config) {
    const {
      moduleId,
      container,
      freeInstructionKey = 'ui.defaultFreeInstruction',
      freeInstruction = '',
      challenges = [],
      onGenerateRandom = null,
      onModeChange = null,
      onHeaderUpdate = null
    } = config;

    let currentMode = 'free'; // 'free' | 'random' | número 1..10
    let activeRandomChallenge = null;
    let completedInSession = false;
    let lastFeedbackState = null;

    container.innerHTML = '';
    const wrapper = createElement('section', 'challenge-bar');
    wrapper.setAttribute('data-i18n-aria', 'ui.modesAria');
    wrapper.setAttribute('aria-label', tr('ui.modesAria'));

    const primaryRow = createElement('div', 'mode-primary-row');
    primaryRow.setAttribute('role', 'tablist');

    const challengeGrid = createElement('div', 'challenge-grid');
    challengeGrid.setAttribute('role', 'tablist');

    const promptRow = createElement('div', 'challenge-prompt-row');
    const promptMain = createElement('div', 'challenge-prompt-main');
    const levelBadgeEl = createElement('span', 'difficulty-badge', '');
    levelBadgeEl.hidden = true;
    const instructionEl = createElement('p', 'challenge-instruction', '');
    promptMain.append(levelBadgeEl, instructionEl);

    const nextRandomBtn = createElement('button', 'btn btn-secondary btn-next-random');
    nextRandomBtn.type = 'button';
    nextRandomBtn.id = 'btn-next-random';
    nextRandomBtn.hidden = true;
    nextRandomBtn.append(createShuffleIcon(), createElement('span', 'btn-next-random-label', tr('ui.nextRandom')));
    nextRandomBtn.addEventListener('click', () => startRandomChallenge());

    promptRow.append(promptMain, nextRandomBtn);

    const feedbackEl = createElement('div', 'feedback-banner');
    feedbackEl.setAttribute('role', 'status');
    feedbackEl.setAttribute('aria-live', 'polite');
    feedbackEl.hidden = true;

    wrapper.append(primaryRow, challengeGrid, promptRow, feedbackEl);
    container.appendChild(wrapper);

    function getChallengeLevel(ch, num) {
      if (ch && (ch.level === 'easy' || ch.level === 'medium' || ch.level === 'hard')) {
        return ch.level;
      }
      if (num <= 3) return 'easy';
      if (num <= 7) return 'medium';
      return 'hard';
    }

    function getLevelLabel(level) {
      if (level === 'easy') return tr('ui.levelEasy');
      if (level === 'medium') return tr('ui.levelMedium');
      if (level === 'hard') return tr('ui.levelHard');
      return tr('ui.levelRandom');
    }

    function getActiveChallengeObject() {
      if (currentMode === 'free') return null;
      if (currentMode === 'random') return activeRandomChallenge;
      return challenges.find((c, i) => (c.id || i + 1) === currentMode) || null;
    }

    function resolveChallengeInstruction(ch) {
      if (!ch) return '';
      if (typeof ch.getInstruction === 'function') return ch.getInstruction();
      if (ch.instructionKey) return tr(ch.instructionKey, ch.instructionParams);
      return ch.instruction || '';
    }

    function getInstructionText(mode) {
      if (mode === 'free') {
        return freeInstruction || tr(freeInstructionKey);
      }
      if (mode === 'random') {
        return resolveChallengeInstruction(activeRandomChallenge);
      }
      const ch = challenges.find((c, i) => (c.id || i + 1) === mode);
      return resolveChallengeInstruction(ch);
    }

    function renderPromptAndBadge() {
      instructionEl.textContent = getInstructionText(currentMode);

      const nextLabel = nextRandomBtn.querySelector('.btn-next-random-label');
      if (nextLabel) nextLabel.textContent = tr('ui.nextRandom');

      if (currentMode === 'free') {
        levelBadgeEl.hidden = true;
        levelBadgeEl.className = 'difficulty-badge';
        levelBadgeEl.textContent = '';
        nextRandomBtn.hidden = true;
      } else if (currentMode === 'random') {
        levelBadgeEl.hidden = false;
        levelBadgeEl.className = 'difficulty-badge is-random';
        levelBadgeEl.textContent = getLevelLabel('random');
        nextRandomBtn.hidden = false;
      } else {
        const ch = challenges.find((c, i) => (c.id || i + 1) === currentMode);
        const level = getChallengeLevel(ch, currentMode);
        levelBadgeEl.hidden = false;
        levelBadgeEl.className = `difficulty-badge is-${level}`;
        levelBadgeEl.textContent = getLevelLabel(level);
        nextRandomBtn.hidden = true;
      }
    }

    function renderTabs() {
      primaryRow.innerHTML = '';
      challengeGrid.innerHTML = '';

      const stats = global.MatbenStorage
        ? global.MatbenStorage.getModuleStats(moduleId)
        : { completedChallenges: [] };

      const freeBtn = createElement('button', 'mode-tab', tr('ui.freeMode'));
      freeBtn.type = 'button';
      freeBtn.dataset.mode = 'free';
      freeBtn.setAttribute('role', 'tab');
      freeBtn.setAttribute('aria-selected', String(currentMode === 'free'));
      if (currentMode === 'free') freeBtn.classList.add('is-active');
      freeBtn.addEventListener('click', () => selectMode('free'));
      primaryRow.appendChild(freeBtn);

      if (typeof onGenerateRandom === 'function') {
        const randomBtn = createElement('button', 'mode-tab mode-tab-random');
        randomBtn.type = 'button';
        randomBtn.id = 'btn-random-mode';
        randomBtn.dataset.mode = 'random';
        randomBtn.setAttribute('role', 'tab');
        randomBtn.setAttribute('aria-selected', String(currentMode === 'random'));
        if (currentMode === 'random') randomBtn.classList.add('is-active');
        randomBtn.append(createShuffleIcon(), createElement('span', '', tr('ui.randomMode')));
        randomBtn.addEventListener('click', () => startRandomChallenge());
        primaryRow.appendChild(randomBtn);
      }

      const useCompactGrid = challenges.length > 3;
      challengeGrid.classList.toggle('is-ten', useCompactGrid);

      challenges.forEach((ch, idx) => {
        const num = ch.id || idx + 1;
        const level = getChallengeLevel(ch, num);
        const levelLabel = getLevelLabel(level);
        const isDone = stats.completedChallenges.includes(num);

        const btn = createElement('button', `mode-tab challenge-num-tab is-level-${level}`);
        btn.type = 'button';
        btn.dataset.challenge = String(num);
        btn.dataset.level = level;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(currentMode === num));
        btn.setAttribute(
          'aria-label',
          tr(isDone ? 'ui.challengeTabDoneAria' : 'ui.challengeTabAria', { num, level: levelLabel })
        );
        btn.title = tr(isDone ? 'ui.challengeTabDoneAria' : 'ui.challengeTabAria', { num, level: levelLabel });

        if (useCompactGrid) {
          const numSpan = createElement('span', 'challenge-num-label', isDone ? `${num} ✓` : String(num));
          btn.appendChild(numSpan);
        } else {
          btn.textContent = isDone
            ? tr('ui.challengeTabDone', { num })
            : tr('ui.challengeTab', { num });
        }

        if (currentMode === num) btn.classList.add('is-active');
        if (isDone) btn.classList.add('is-completed');
        btn.addEventListener('click', () => selectMode(num));
        challengeGrid.appendChild(btn);
      });
    }

    function startRandomChallenge() {
      if (typeof onGenerateRandom !== 'function') return;
      activeRandomChallenge = onGenerateRandom(activeRandomChallenge) || null;
      currentMode = 'random';
      completedInSession = false;
      lastFeedbackState = null;
      setFeedback(feedbackEl, null);
      renderPromptAndBadge();
      renderTabs();

      if (typeof onModeChange === 'function') {
        onModeChange('random', activeRandomChallenge);
      }
    }

    function selectMode(mode) {
      if (mode === 'random') {
        startRandomChallenge();
        return;
      }
      currentMode = mode;
      completedInSession = false;
      lastFeedbackState = null;
      setFeedback(feedbackEl, null);
      renderPromptAndBadge();
      renderTabs();

      if (typeof onModeChange === 'function') {
        const activeChallenge = mode === 'free'
          ? null
          : challenges.find((c, i) => (c.id || i + 1) === mode) || null;
        onModeChange(mode, activeChallenge);
      }
    }

    function showHint(message) {
      if (completedInSession) return;
      lastFeedbackState = { type: 'hint', message };
      setFeedback(feedbackEl, lastFeedbackState);
    }

    function showInfo(message) {
      if (completedInSession) return;
      lastFeedbackState = { type: 'info', message };
      setFeedback(feedbackEl, lastFeedbackState);
    }

    function clearFeedback(force) {
      if (force) {
        completedInSession = false;
      } else if (completedInSession) {
        return;
      }
      lastFeedbackState = null;
      setFeedback(feedbackEl, null);
    }

    function markCurrentCompleted(successMessage) {
      if (currentMode === 'free') return;

      if (currentMode === 'random') {
        completedInSession = true;
        const msg = typeof successMessage === 'function'
          ? successMessage()
          : (successMessage || tr('ui.randomSuccess'));
        lastFeedbackState = {
          type: 'success',
          mode: 'random',
          customMsgFn: typeof successMessage === 'function' ? successMessage : null
        };
        setFeedback(feedbackEl, {
          type: 'success',
          message: msg,
          actionLabel: tr('ui.nextRandom'),
          onAction: () => startRandomChallenge()
        });
        return;
      }

      const num = currentMode;
      completedInSession = true;

      if (global.MatbenStorage) {
        global.MatbenStorage.completeChallenge(moduleId, num);
      }

      renderTabs();
      if (typeof onHeaderUpdate === 'function') {
        onHeaderUpdate();
      }

      const nextNum = num < challenges.length ? num + 1 : null;
      const msg = typeof successMessage === 'function'
        ? successMessage()
        : (successMessage || tr('ui.defaultSuccess', { num }));
      lastFeedbackState = {
        type: 'success',
        mode: 'fixed',
        num,
        nextNum,
        customMsgFn: typeof successMessage === 'function' ? successMessage : null
      };

      setFeedback(feedbackEl, {
        type: 'success',
        message: msg,
        actionLabel: nextNum ? tr('ui.nextChallenge', { num: nextNum }) : tr('ui.backToFree'),
        onAction: () => selectMode(nextNum || 'free')
      });
    }

    if (global.MatbenI18n) {
      global.MatbenI18n.onLangChange(() => {
        renderTabs();
        renderPromptAndBadge();
        if (lastFeedbackState && lastFeedbackState.type === 'success') {
          if (lastFeedbackState.mode === 'random') {
            const msg = lastFeedbackState.customMsgFn
              ? lastFeedbackState.customMsgFn()
              : tr('ui.randomSuccess');
            setFeedback(feedbackEl, {
              type: 'success',
              message: msg,
              actionLabel: tr('ui.nextRandom'),
              onAction: () => startRandomChallenge()
            });
          } else {
            const { num, nextNum, customMsgFn } = lastFeedbackState;
            setFeedback(feedbackEl, {
              type: 'success',
              message: customMsgFn ? customMsgFn() : tr('ui.defaultSuccess', { num }),
              actionLabel: nextNum ? tr('ui.nextChallenge', { num: nextNum }) : tr('ui.backToFree'),
              onAction: () => selectMode(nextNum || 'free')
            });
          }
        }
      });
    }

    renderPromptAndBadge();
    renderTabs();

    return {
      getMode: () => currentMode,
      getActiveChallenge: getActiveChallengeObject,
      selectMode,
      startRandomChallenge,
      showHint,
      showInfo,
      clearFeedback,
      markCurrentCompleted,
      refreshTabs: renderTabs
    };
  }

  const api = {
    createElement,
    createLangSwitch,
    showConfirmModal,
    setFeedback,
    renderModuleHeader,
    createChallengeController
  };

  global.MatbenUI = api;
  global.MathLabUI = api;
})(window);
