/**
 * mod-negativos.js — Módulo 4: Elevador de Subsolo
 * Prédio visual de -10 a +10 (térreo 0 destacado), controles de subir (+) e descer (-),
 * arraste vertical via Pointer Events, expressão matemática dinâmica e 3 desafios guiados.
 */
(function () {
  'use strict';

  const MODULE_ID = 'negativos';
  const MIN_FLOOR = -10;
  const MAX_FLOOR = 10;
  const ROW_HEIGHT = 28;

  const CHALLENGES = [
    {
      id: 1,
      instruction: 'Desafio 1: O elevador está no subsolo −2. Suba 5 andares (+) para ver onde ele chega!',
      startFloor: -2,
      targetFloor: 3,
      hint: (s) => {
        const diff = 3 - s.currentFloor;
        if (diff > 0) return `Você está no ${formatSigned(s.currentFloor)}. Ainda falta subir ${diff} andar(es) (+).`;
        return `Você está no ${formatSigned(s.currentFloor)}. Passou ${Math.abs(diff)} andar(es) — desça um pouco (−).`;
      },
      successMessage: 'Boa! Saindo do −2 e subindo +5, o elevador passa pelo Térreo (0) e chega no +3!'
    },
    {
      id: 2,
      instruction: 'Desafio 2: O elevador está no +3. Desça 7 andares (−) até o subsolo!',
      startFloor: 3,
      targetFloor: -4,
      hint: (s) => {
        const diff = -4 - s.currentFloor;
        if (diff < 0) return `Você está no ${formatSigned(s.currentFloor)}. Ainda falta descer ${Math.abs(diff)} andar(es) (−).`;
        return `Você está no ${formatSigned(s.currentFloor)}. Desceu demais — suba ${diff} andar(es) (+).`;
      },
      successMessage: 'Excelente! +3 − 7 = −4. Descer além do Térreo leva aos números negativos!'
    },
    {
      id: 3,
      instruction: 'Desafio 3: O elevador está no −6. Suba até voltar exatamente ao Térreo (0)!',
      startFloor: -6,
      targetFloor: 0,
      hint: (s) => {
        const diff = 0 - s.currentFloor;
        if (diff > 0) return `Você está no ${formatSigned(s.currentFloor)}. Faltam +${diff} andares para o Térreo (0).`;
        return `Você passou do Térreo e está no ${formatSigned(s.currentFloor)}. Desça ${Math.abs(diff)} andar(es) (−).`;
      },
      successMessage: 'Perfeito! −6 + 6 = 0. Números opostos sempre se anulam e voltam ao zero!'
    }
  ];

  const state = {
    startFloor: 0,
    currentFloor: 0,
    activeChallenge: null
  };

  // DOM
  const headerContainer = document.getElementById('module-header');
  const challengeContainer = document.getElementById('challenge-container');
  const eqMain = document.getElementById('neg-eq-main');
  const eqSub = document.getElementById('neg-eq-sub');

  const floorsColumn = document.getElementById('floors-column');
  const elevatorShaft = document.getElementById('elevator-shaft');
  const elevatorCar = document.getElementById('elevator-car');
  const carFloorLabel = document.getElementById('car-floor-label');
  const elevatorTrail = document.getElementById('elevator-trail');
  const startPin = document.getElementById('start-pin');

  const displayFloor = document.getElementById('display-floor');
  const displayZone = document.getElementById('display-zone');
  const tripSummary = document.getElementById('trip-summary');
  const btnResetTrip = document.getElementById('btn-reset-trip');
  const deltaButtons = Array.from(document.querySelectorAll('[data-delta]'));

  const floorRowMap = new Map();
  let headerApi = null;
  let challengeCtrl = null;

  function clampFloor(n) {
    return Math.max(MIN_FLOOR, Math.min(MAX_FLOOR, n));
  }

  function formatSigned(n) {
    if (n > 0) return `+${n}`;
    if (n < 0) return `−${Math.abs(n)}`;
    return '0';
  }

  function floorToRowIndex(floor) {
    return MAX_FLOOR - floor;
  }

  function getZoneLabel(floor) {
    if (floor > 0) return `${floor}º andar acima do solo`;
    if (floor < 0) return `${Math.abs(floor)}º subsolo`;
    return 'Térreo (ponto zero)';
  }

  function getValueClass(n) {
    if (n > 0) return 'val-pos';
    if (n < 0) return 'val-neg';
    return 'val-zero';
  }

  function buildBuildingDOM() {
    floorsColumn.innerHTML = '';
    // Manter os elementos dinâmicos do poço e inserir as guias antes deles
    const oldGuides = elevatorShaft.querySelectorAll('.shaft-guide');
    oldGuides.forEach((g) => g.remove());

    for (let f = MAX_FLOOR; f >= MIN_FLOOR; f--) {
      const zoneClass = f > 0 ? 'is-above' : f < 0 ? 'is-below' : 'is-ground';

      const row = document.createElement('div');
      row.className = `floor-row ${zoneClass}`;
      row.dataset.floor = String(f);
      row.textContent = f === 0 ? '0 T' : formatSigned(f);
      row.title = `Ir para o andar ${formatSigned(f)}`;
      row.addEventListener('click', () => moveToFloor(f));
      floorsColumn.appendChild(row);
      floorRowMap.set(f, row);

      const guide = document.createElement('div');
      guide.className = `shaft-guide ${zoneClass}`;
      guide.dataset.floor = String(f);
      if (f === 0) guide.textContent = 'TÉRREO';
      else if (f === MAX_FLOOR) guide.textContent = 'COBERTURA';
      else if (f === MIN_FLOOR) guide.textContent = 'SUBSOLO PROFUNDO';
      guide.addEventListener('click', () => moveToFloor(f));
      elevatorShaft.insertBefore(guide, elevatorTrail);
    }
  }

  function moveToFloor(targetFloor) {
    const next = clampFloor(targetFloor);
    if (next === state.currentFloor) return;
    state.currentFloor = next;
    render();
    evaluateChallenge();
  }

  function moveBy(delta) {
    const proposed = state.currentFloor + delta;
    let emittedInfo = false;
    if (proposed > MAX_FLOOR) {
      state.currentFloor = MAX_FLOOR;
      challengeCtrl.showInfo('O elevador chegou no último andar (+10).');
      emittedInfo = true;
    } else if (proposed < MIN_FLOOR) {
      state.currentFloor = MIN_FLOOR;
      challengeCtrl.showInfo('O elevador chegou no último subsolo (−10).');
      emittedInfo = true;
    } else {
      state.currentFloor = proposed;
    }
    render();
    evaluateChallenge(emittedInfo);
  }

  function evaluateChallenge(preserveInfo) {
    const ch = state.activeChallenge;
    if (!ch) return;

    if (state.currentFloor === ch.targetFloor) {
      challengeCtrl.markCurrentCompleted(ch.successMessage);
    } else if (!preserveInfo) {
      challengeCtrl.showHint(ch.hint(state));
    }
  }

  function render() {
    const { startFloor, currentFloor } = state;
    const totalDelta = currentFloor - startFloor;

    // Destaque da linha do andar atual
    floorRowMap.forEach((el, floor) => {
      el.classList.toggle('is-current', floor === currentFloor);
    });

    // Posição da cabine e do pino inicial
    const currentTop = floorToRowIndex(currentFloor) * ROW_HEIGHT + 1;
    const startCenterY = floorToRowIndex(startFloor) * ROW_HEIGHT + ROW_HEIGHT / 2;
    const currentCenterY = floorToRowIndex(currentFloor) * ROW_HEIGHT + ROW_HEIGHT / 2;

    elevatorCar.style.top = `${currentTop}px`;
    elevatorCar.setAttribute('aria-valuenow', String(currentFloor));
    carFloorLabel.textContent = formatSigned(currentFloor);

    startPin.style.top = `${startCenterY}px`;

    if (totalDelta === 0) {
      elevatorTrail.hidden = true;
    } else {
      elevatorTrail.hidden = false;
      const topY = Math.min(startCenterY, currentCenterY);
      const height = Math.abs(currentCenterY - startCenterY);
      elevatorTrail.style.top = `${topY}px`;
      elevatorTrail.style.height = `${height}px`;
      elevatorTrail.classList.toggle('is-down', totalDelta < 0);
    }

    // Painel digital
    displayFloor.textContent = formatSigned(currentFloor);
    displayFloor.className = `display-floor ${getValueClass(currentFloor)}`;
    displayZone.textContent = getZoneLabel(currentFloor);

    // Legenda matemática dinâmica
    if (totalDelta === 0) {
      eqMain.innerHTML = `<span class="${getValueClass(currentFloor)}">${formatSigned(currentFloor)}</span>`;
      eqSub.textContent = `Elevador no andar ${formatSigned(currentFloor)} (${getZoneLabel(currentFloor)})`;
    } else {
      const opSign = totalDelta > 0 ? '+' : '−';
      const opClass = totalDelta > 0 ? 'val-pos' : 'val-neg';
      const absDelta = Math.abs(totalDelta);
      eqMain.innerHTML =
        `<span class="${getValueClass(startFloor)}">${formatSigned(startFloor)}</span> ` +
        `<span class="${opClass}">${opSign} ${absDelta}</span> = ` +
        `<span class="${getValueClass(currentFloor)}">${formatSigned(currentFloor)}</span>`;

      const dirText = totalDelta > 0 ? `subiu ${absDelta}` : `desceu ${absDelta}`;
      eqSub.textContent = `Partiu de ${formatSigned(startFloor)}, ${dirText} e chegou em ${formatSigned(currentFloor)}`;
    }

    const deltaText = totalDelta === 0 ? '0' : (totalDelta > 0 ? `+${totalDelta}` : `−${Math.abs(totalDelta)}`);
    tripSummary.textContent = `Partida: ${formatSigned(startFloor)} · Deslocamento: ${deltaText} · Atual: ${formatSigned(currentFloor)}`;

    // Estado dos botões de subir/descer
    deltaButtons.forEach((btn) => {
      const d = Number(btn.dataset.delta);
      btn.disabled = (d > 0 && currentFloor >= MAX_FLOOR) || (d < 0 && currentFloor <= MIN_FLOOR);
    });
  }

  /**
   * Arraste vertical da cabine via Pointer Events (touch-safe)
   */
  function setupCarDrag() {
    let dragging = false;
    let pointerId = null;

    function floorFromClientY(clientY) {
      const rect = elevatorShaft.getBoundingClientRect();
      const relY = clientY - rect.top;
      const idx = Math.floor(relY / ROW_HEIGHT);
      return clampFloor(MAX_FLOOR - idx);
    }

    elevatorCar.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      pointerId = e.pointerId;
      try {
        elevatorCar.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    elevatorCar.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        moveBy(1);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        moveBy(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        moveToFloor(MAX_FLOOR);
      } else if (e.key === 'End') {
        e.preventDefault();
        moveToFloor(MIN_FLOOR);
      }
    });

    elevatorCar.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const f = floorFromClientY(e.clientY);
      if (f !== state.currentFloor) {
        moveToFloor(f);
      }
    });

    function endDrag(e) {
      if (e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
    }

    elevatorCar.addEventListener('pointerup', endDrag);
    elevatorCar.addEventListener('pointercancel', endDrag);
  }

  // Inicialização
  buildBuildingDOM();
  setupCarDrag();

  headerApi = window.MathLabUI.renderModuleHeader(headerContainer, {
    moduleId: MODULE_ID,
    title: '4. Elevador de Subsolo',
    subtitle: 'Suba e desça acima e abaixo do térreo com números negativos.'
  });

  challengeCtrl = window.MathLabUI.createChallengeController({
    moduleId: MODULE_ID,
    container: challengeContainer,
    freeInstruction: 'Use os botões + e − ou arraste o elevador para explorar andares positivos e negativos.',
    challenges: CHALLENGES,
    onHeaderUpdate: () => headerApi.updateProgress(),
    onModeChange: (mode, activeChallenge) => {
      state.activeChallenge = activeChallenge;
      if (activeChallenge) {
        state.startFloor = activeChallenge.startFloor;
        state.currentFloor = activeChallenge.startFloor;
      } else {
        state.startFloor = 0;
        state.currentFloor = 0;
      }
      render();
    }
  });

  deltaButtons.forEach((btn) => {
    btn.addEventListener('click', () => moveBy(Number(btn.dataset.delta)));
  });

  btnResetTrip.addEventListener('click', () => {
    if (state.activeChallenge) {
      state.startFloor = state.activeChallenge.startFloor;
      state.currentFloor = state.activeChallenge.startFloor;
    } else {
      state.startFloor = 0;
      state.currentFloor = 0;
    }
    challengeCtrl.clearFeedback(true);
    render();
  });

  render();
})();
