/**
 * storage.js — Persistência padronizada e resiliente no localStorage
 * Chave única: mathlab_progress_v1
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'mathlab_progress_v1';
  const MODULE_IDS = ['base10', 'multiplicacao', 'fracoes', 'negativos', 'balanca'];
  const DEFAULT_TOTAL = 3;

  function getDefaultProgress() {
    const base = {};
    for (const id of MODULE_IDS) {
      base[id] = { completedChallenges: [], total: DEFAULT_TOTAL };
    }
    return base;
  }

  function sanitizeModuleEntry(entry) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      return null;
    }
    if (!Array.isArray(entry.completedChallenges)) {
      return null;
    }

    const validSet = new Set();
    let hadInvalidItem = entry.total !== DEFAULT_TOTAL;

    for (const item of entry.completedChallenges) {
      if (Number.isInteger(item) && item >= 1 && item <= DEFAULT_TOTAL) {
        if (validSet.has(item)) {
          hadInvalidItem = true;
        }
        validSet.add(item);
      } else {
        hadInvalidItem = true;
      }
    }

    return {
      clean: {
        completedChallenges: Array.from(validSet).sort((a, b) => a - b),
        total: DEFAULT_TOTAL
      },
      hadInvalidItem
    };
  }

  function safeWrite(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.warn('[MathLabStorage] Não foi possível salvar progresso no localStorage:', err);
      return false;
    }
  }

  function loadProgress() {
    const defaults = getDefaultProgress();
    let raw = null;

    try {
      raw = global.localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      console.warn('[MathLabStorage] localStorage indisponível. Usando estado padrão em memória.', err);
      return defaults;
    }

    if (raw === null) {
      safeWrite(defaults);
      return defaults;
    }

    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Estrutura raiz inválida');
      }

      const normalized = {};
      let hadInvalidField = false;

      for (const id of MODULE_IDS) {
        const result = sanitizeModuleEntry(parsed[id]);
        if (result) {
          normalized[id] = result.clean;
          if (result.hadInvalidItem) hadInvalidField = true;
        } else {
          normalized[id] = { completedChallenges: [], total: DEFAULT_TOTAL };
          hadInvalidField = true;
        }
      }

      if (hadInvalidField) {
        console.warn('[MathLabStorage] Dados parciais ou inválidos encontrados em mathlab_progress_v1. Restaurando schema padrão.');
        safeWrite(normalized);
      }

      return normalized;
    } catch (err) {
      console.warn('[MathLabStorage] JSON corrompido em mathlab_progress_v1. Restaurando schema padrão.', err);
      safeWrite(defaults);
      return defaults;
    }
  }

  function saveProgress(progress) {
    const normalized = getDefaultProgress();
    if (progress && typeof progress === 'object') {
      for (const id of MODULE_IDS) {
        const result = sanitizeModuleEntry(progress[id]);
        if (result) {
          normalized[id] = result.clean;
        }
      }
    }
    safeWrite(normalized);
    return normalized;
  }

  function completeChallenge(moduleId, challengeNumber) {
    if (!MODULE_IDS.includes(moduleId)) {
      console.warn('[MathLabStorage] Módulo desconhecido:', moduleId);
      return loadProgress();
    }
    const num = Number(challengeNumber);
    if (!Number.isInteger(num) || num < 1 || num > DEFAULT_TOTAL) {
      console.warn('[MathLabStorage] Número de desafio inválido:', challengeNumber);
      return loadProgress();
    }

    const progress = loadProgress();
    const list = progress[moduleId].completedChallenges;
    if (!list.includes(num)) {
      list.push(num);
      list.sort((a, b) => a - b);
      safeWrite(progress);
    }
    return progress;
  }

  function isChallengeCompleted(moduleId, challengeNumber) {
    const progress = loadProgress();
    if (!progress[moduleId]) return false;
    return progress[moduleId].completedChallenges.includes(Number(challengeNumber));
  }

  function getModuleStats(moduleId, cachedProgress) {
    const progress = cachedProgress || loadProgress();
    const entry = progress[moduleId] || { completedChallenges: [], total: DEFAULT_TOTAL };
    const completed = entry.completedChallenges.length;
    const total = entry.total || DEFAULT_TOTAL;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      completed,
      total,
      percent,
      completedChallenges: entry.completedChallenges.slice()
    };
  }

  function getOverallStats(cachedProgress) {
    const progress = cachedProgress || loadProgress();
    let completed = 0;
    let total = 0;

    for (const id of MODULE_IDS) {
      completed += progress[id].completedChallenges.length;
      total += progress[id].total;
    }

    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  }

  function resetProgress() {
    const defaults = getDefaultProgress();
    safeWrite(defaults);
    return defaults;
  }

  global.MathLabStorage = {
    STORAGE_KEY,
    MODULE_IDS: MODULE_IDS.slice(),
    getDefaultProgress,
    loadProgress,
    saveProgress,
    completeChallenge,
    isChallengeCompleted,
    getModuleStats,
    getOverallStats,
    resetProgress
  };
})(window);
