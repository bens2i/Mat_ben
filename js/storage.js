/**
 * storage.js — Persistência padronizada e resiliente no localStorage
 * Chaves: matben_progress_v1 e matben_lang_v1
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'matben_progress_v1';
  const LANG_KEY = 'matben_lang_v1';
  const DEFAULT_TOTAL = 10;
  const SUPPORTED_LANGS = ['pt', 'en'];

  const EF1_MODULE_IDS = [
    'dezena',
    'base10',
    'multiplicacao',
    'divisao',
    'fracoes',
    'decimais',
    'padroes',
    'geometria',
    'medidas',
    'graficos'
  ];

  const EF2_MODULE_IDS = [
    'negativos',
    'balanca',
    'porcentagem',
    'proporcao',
    'potencias',
    'angulos',
    'pitagoras',
    'cartesiano'
  ];

  const MODULE_IDS = EF1_MODULE_IDS.concat(EF2_MODULE_IDS);

  function getDefaultProgress() {
    const base = {};
    for (const id of MODULE_IDS) {
      base[id] = { completedChallenges: [], total: DEFAULT_TOTAL, lessonSeen: false };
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
    let hadInvalidItem = false;
    let needsMigration = false;
    let lessonSeen = false;

    if (entry.total !== DEFAULT_TOTAL) {
      if (entry.total === 3 || entry.total === undefined) {
        needsMigration = true;
      } else {
        hadInvalidItem = true;
      }
    }

    if (typeof entry.lessonSeen === 'boolean') {
      lessonSeen = entry.lessonSeen;
    } else if (entry.lessonSeen === undefined) {
      lessonSeen = false;
      needsMigration = true;
    } else {
      lessonSeen = false;
      hadInvalidItem = true;
    }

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
        total: DEFAULT_TOTAL,
        lessonSeen
      },
      hadInvalidItem,
      needsMigration
    };
  }

  function safeWrite(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.warn('[MatbenStorage] Não foi possível salvar progresso no localStorage:', err);
      return false;
    }
  }

  function loadProgress() {
    const defaults = getDefaultProgress();
    let raw = null;

    try {
      raw = global.localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      console.warn('[MatbenStorage] localStorage indisponível. Usando estado padrão em memória.', err);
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
      let needsMigration = false;

      for (const id of MODULE_IDS) {
        const result = sanitizeModuleEntry(parsed[id]);
        if (result) {
          normalized[id] = result.clean;
          if (result.hadInvalidItem) hadInvalidField = true;
          if (result.needsMigration) needsMigration = true;
        } else {
          normalized[id] = { completedChallenges: [], total: DEFAULT_TOTAL, lessonSeen: false };
          hadInvalidField = true;
        }
      }

      if (hadInvalidField) {
        console.warn('[MatbenStorage] Dados parciais ou inválidos em matben_progress_v1. Restaurando schema padrão.');
        safeWrite(normalized);
      } else if (needsMigration) {
        safeWrite(normalized);
      }

      return normalized;
    } catch (err) {
      console.warn('[MatbenStorage] JSON corrompido em matben_progress_v1. Restaurando schema padrão.', err);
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
      console.warn('[MatbenStorage] Módulo desconhecido:', moduleId);
      return loadProgress();
    }
    const num = Number(challengeNumber);
    if (!Number.isInteger(num) || num < 1 || num > DEFAULT_TOTAL) {
      console.warn('[MatbenStorage] Número de desafio inválido:', challengeNumber);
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

  function isLessonSeen(moduleId) {
    if (!MODULE_IDS.includes(moduleId)) return false;
    const progress = loadProgress();
    return Boolean(progress[moduleId] && progress[moduleId].lessonSeen);
  }

  function markLessonSeen(moduleId, seen) {
    if (!MODULE_IDS.includes(moduleId)) {
      console.warn('[MatbenStorage] Módulo desconhecido para lessonSeen:', moduleId);
      return loadProgress();
    }
    const nextValue = seen === undefined ? true : Boolean(seen);
    const progress = loadProgress();
    if (progress[moduleId].lessonSeen !== nextValue) {
      progress[moduleId].lessonSeen = nextValue;
      safeWrite(progress);
    }
    return progress;
  }

  function getModuleStats(moduleId, cachedProgress) {
    const progress = cachedProgress || loadProgress();
    const entry = progress[moduleId] || { completedChallenges: [], total: DEFAULT_TOTAL, lessonSeen: false };
    const completed = entry.completedChallenges.length;
    const total = entry.total || DEFAULT_TOTAL;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      completed,
      total,
      percent,
      completedChallenges: entry.completedChallenges.slice(),
      lessonSeen: Boolean(entry.lessonSeen)
    };
  }

  function getStatsForList(ids, cachedProgress) {
    const progress = cachedProgress || loadProgress();
    let completed = 0;
    let total = 0;

    for (const id of ids) {
      const entry = progress[id] || { completedChallenges: [], total: DEFAULT_TOTAL };
      completed += entry.completedChallenges.length;
      total += entry.total || DEFAULT_TOTAL;
    }

    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  }

  function getCycleStats(cycle, cachedProgress) {
    const ids = cycle === 'ef2' ? EF2_MODULE_IDS : EF1_MODULE_IDS;
    return getStatsForList(ids, cachedProgress);
  }

  function getOverallStats(cachedProgress) {
    return getStatsForList(MODULE_IDS, cachedProgress);
  }

  function resetProgress() {
    const defaults = getDefaultProgress();
    safeWrite(defaults);
    return defaults;
  }

  function loadLang() {
    try {
      const stored = global.localStorage.getItem(LANG_KEY);
      if (stored === null) {
        saveLang('pt');
        return 'pt';
      }
      if (SUPPORTED_LANGS.includes(stored)) {
        return stored;
      }
      console.warn('[MatbenStorage] Idioma inválido em matben_lang_v1. Restaurando padrão "pt".');
      saveLang('pt');
      return 'pt';
    } catch (err) {
      console.warn('[MatbenStorage] localStorage indisponível para idioma. Usando "pt".', err);
      return 'pt';
    }
  }

  function saveLang(lang) {
    const valid = SUPPORTED_LANGS.includes(lang) ? lang : 'pt';
    try {
      global.localStorage.setItem(LANG_KEY, valid);
      return true;
    } catch (err) {
      console.warn('[MatbenStorage] Não foi possível salvar idioma em matben_lang_v1:', err);
      return false;
    }
  }

  const api = {
    STORAGE_KEY,
    LANG_KEY,
    DEFAULT_TOTAL,
    MODULE_IDS: MODULE_IDS.slice(),
    EF1_MODULE_IDS: EF1_MODULE_IDS.slice(),
    EF2_MODULE_IDS: EF2_MODULE_IDS.slice(),
    getDefaultProgress,
    loadProgress,
    saveProgress,
    completeChallenge,
    isChallengeCompleted,
    isLessonSeen,
    markLessonSeen,
    getModuleStats,
    getCycleStats,
    getOverallStats,
    resetProgress,
    loadLang,
    saveLang
  };

  global.MatbenStorage = api;
  global.MathLabStorage = api;
})(window);
