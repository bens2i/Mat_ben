/**
 * ui-helpers.js — Componentes compartilhados de UI, feedback não-punitivo,
 * cabeçalho de módulo, controle de desafios e modal interno (sem alert/confirm).
 */
(function (global) {
  'use strict';

  let activeModalCleanup = null;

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

  /**
   * Modal interno de confirmação (substitui confirm() nativo)
   * Com cleanup de listeners, focus trap e restauração de foco.
   */
  function showConfirmModal(options) {
    const {
      title = 'Confirmar ação',
      message = '',
      confirmLabel = 'Confirmar',
      cancelLabel = 'Cancelar',
      confirmClass = 'btn-primary',
      onConfirm = null,
      onCancel = null
    } = options || {};

    if (typeof activeModalCleanup === 'function') {
      activeModalCleanup(false);
    }

    const previousFocus = document.activeElement;

    const backdrop = createElement('div', 'modal-backdrop');
    backdrop.id = 'mathlab-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'mathlab-modal-title');

    const dialog = createElement('div', 'modal-dialog');
    const titleEl = createElement('h2', 'modal-title', title);
    titleEl.id = 'mathlab-modal-title';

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
   * Renderiza o cabeçalho padrão de cada módulo com botão voltar e progresso
   */
  function renderModuleHeader(container, config) {
    if (!container) return null;
    const { moduleId, title, subtitle = '' } = config;

    container.innerHTML = '';
    const bar = createElement('header', 'module-topbar');

    const left = createElement('div', 'module-topbar-left');
    const backLink = createElement('a', 'btn btn-secondary');
    backLink.href = '../index.html';
    backLink.setAttribute('aria-label', 'Voltar para o mapa de trilhas');
    backLink.append(createArrowLeftIcon(), createElement('span', '', 'Trilhas'));

    const titleWrap = createElement('div');
    const h1 = createElement('h1', 'module-topbar-title', title);
    titleWrap.appendChild(h1);
    if (subtitle) {
      const sub = createElement('p', 'module-topbar-sub', subtitle);
      titleWrap.appendChild(sub);
    }

    left.append(backLink, titleWrap);

    const progressPill = createElement('div', 'module-topbar-progress');
    progressPill.setAttribute('aria-live', 'polite');

    function updateProgress() {
      if (!global.MathLabStorage) return;
      const stats = global.MathLabStorage.getModuleStats(moduleId);
      progressPill.textContent = `${stats.completed}/${stats.total} desafios`;
    }

    updateProgress();
    bar.append(left, progressPill);
    container.appendChild(bar);

    return { updateProgress };
  }

  /**
   * Controlador de Modo Livre + 3 Desafios Guiados para os módulos
   */
  function createChallengeController(config) {
    const {
      moduleId,
      container,
      freeInstruction = 'Explore livremente as peças e observe a expressão mudar em tempo real.',
      challenges = [],
      onModeChange = null,
      onHeaderUpdate = null
    } = config;

    let currentMode = 'free'; // 'free' ou número 1..3
    let completedInSession = false;

    container.innerHTML = '';
    const wrapper = createElement('section', 'challenge-bar');
    wrapper.setAttribute('aria-label', 'Modos e desafios do módulo');

    const tabsRow = createElement('div', 'mode-tabs');
    tabsRow.setAttribute('role', 'tablist');

    const promptRow = createElement('div', 'challenge-prompt-row');
    const instructionEl = createElement('p', 'challenge-instruction', freeInstruction);
    promptRow.appendChild(instructionEl);

    const feedbackEl = createElement('div', 'feedback-banner');
    feedbackEl.setAttribute('role', 'status');
    feedbackEl.setAttribute('aria-live', 'polite');
    feedbackEl.hidden = true;

    wrapper.append(tabsRow, promptRow, feedbackEl);
    container.appendChild(wrapper);

    function renderTabs() {
      tabsRow.innerHTML = '';
      const stats = global.MathLabStorage
        ? global.MathLabStorage.getModuleStats(moduleId)
        : { completedChallenges: [] };

      const freeBtn = createElement('button', 'mode-tab', 'Modo Livre');
      freeBtn.type = 'button';
      freeBtn.setAttribute('role', 'tab');
      freeBtn.setAttribute('aria-selected', String(currentMode === 'free'));
      if (currentMode === 'free') freeBtn.classList.add('is-active');
      freeBtn.addEventListener('click', () => selectMode('free'));
      tabsRow.appendChild(freeBtn);

      challenges.forEach((ch, idx) => {
        const num = ch.id || idx + 1;
        const isDone = stats.completedChallenges.includes(num);
        const label = isDone ? `Desafio ${num} ✓` : `Desafio ${num}`;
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
      setFeedback(feedbackEl, null);

      if (mode === 'free') {
        instructionEl.textContent = freeInstruction;
      } else {
        const ch = challenges.find((c, i) => (c.id || i + 1) === mode);
        instructionEl.textContent = ch ? ch.instruction : '';
      }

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
      setFeedback(feedbackEl, { type: 'hint', message });
    }

    function showInfo(message) {
      if (completedInSession) return;
      setFeedback(feedbackEl, { type: 'info', message });
    }

    function clearFeedback(force) {
      if (force) {
        completedInSession = false;
      } else if (completedInSession) {
        return;
      }
      setFeedback(feedbackEl, null);
    }

    function markCurrentCompleted(successMessage) {
      if (currentMode === 'free') return;
      const num = currentMode;
      completedInSession = true;

      if (global.MathLabStorage) {
        global.MathLabStorage.completeChallenge(moduleId, num);
      }

      renderTabs();
      if (typeof onHeaderUpdate === 'function') {
        onHeaderUpdate();
      }

      const nextNum = num < challenges.length ? num + 1 : null;
      setFeedback(feedbackEl, {
        type: 'success',
        message: successMessage || `Muito bem! Você concluiu o Desafio ${num}!`,
        actionLabel: nextNum ? `Ir para o Desafio ${nextNum}` : 'Voltar ao Modo Livre',
        onAction: () => selectMode(nextNum || 'free')
      });
    }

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

  global.MathLabUI = {
    createElement,
    showConfirmModal,
    setFeedback,
    renderModuleHeader,
    createChallengeController
  };
})(window);
