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
   * Controlador bilíngue de Modo Livre + 3 Desafios Guiados para os módulos
   */
  function createChallengeController(config) {
    const {
      moduleId,
      container,
      freeInstructionKey = 'ui.defaultFreeInstruction',
      freeInstruction = '',
      challenges = [],
      onModeChange = null,
      onHeaderUpdate = null
    } = config;

    let currentMode = 'free'; // 'free' ou número 1..3
    let completedInSession = false;
    let lastFeedbackState = null;

    container.innerHTML = '';
    const wrapper = createElement('section', 'challenge-bar');
    wrapper.setAttribute('data-i18n-aria', 'ui.modesAria');
    wrapper.setAttribute('aria-label', tr('ui.modesAria'));

    const tabsRow = createElement('div', 'mode-tabs');
    tabsRow.setAttribute('role', 'tablist');

    const promptRow = createElement('div', 'challenge-prompt-row');
    const instructionEl = createElement('p', 'challenge-instruction', '');
    promptRow.appendChild(instructionEl);

    const feedbackEl = createElement('div', 'feedback-banner');
    feedbackEl.setAttribute('role', 'status');
    feedbackEl.setAttribute('aria-live', 'polite');
    feedbackEl.hidden = true;

    wrapper.append(tabsRow, promptRow, feedbackEl);
    container.appendChild(wrapper);

    function getInstructionText(mode) {
      if (mode === 'free') {
        return freeInstruction || tr(freeInstructionKey);
      }
      const ch = challenges.find((c, i) => (c.id || i + 1) === mode);
      if (!ch) return '';
      if (ch.instructionKey) return tr(ch.instructionKey, ch.instructionParams);
      if (typeof ch.getInstruction === 'function') return ch.getInstruction();
      return ch.instruction || '';
    }

    function renderInstruction() {
      instructionEl.textContent = getInstructionText(currentMode);
    }

    function renderTabs() {
      tabsRow.innerHTML = '';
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
      tabsRow.appendChild(freeBtn);

      challenges.forEach((ch, idx) => {
        const num = ch.id || idx + 1;
        const isDone = stats.completedChallenges.includes(num);
        const label = isDone
          ? tr('ui.challengeTabDone', { num })
          : tr('ui.challengeTab', { num });
        const btn = createElement('button', 'mode-tab', label);
        btn.type = 'button';
        btn.dataset.challenge = String(num);
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(currentMode === num));
        if (currentMode === num) btn.classList.add('is-active');
        if (isDone) btn.classList.add('is-completed');
        btn.addEventListener('click', () => selectMode(num));
        tabsRow.appendChild(btn);
      });
    }

    function selectMode(mode) {
      currentMode = mode;
      completedInSession = false;
      lastFeedbackState = null;
      setFeedback(feedbackEl, null);
      renderInstruction();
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
      const msg = successMessage || tr('ui.defaultSuccess', { num });
      lastFeedbackState = {
        type: 'success',
        num,
        nextNum,
        customMsg: successMessage || null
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
        renderInstruction();
        if (lastFeedbackState && lastFeedbackState.type === 'success') {
          const { num, nextNum } = lastFeedbackState;
          setFeedback(feedbackEl, {
            type: 'success',
            message: tr('ui.defaultSuccess', { num }),
            actionLabel: nextNum ? tr('ui.nextChallenge', { num: nextNum }) : tr('ui.backToFree'),
            onAction: () => selectMode(nextNum || 'free')
          });
        }
      });
    }

    renderInstruction();
    renderTabs();

    return {
      getMode: () => currentMode,
      selectMode,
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
