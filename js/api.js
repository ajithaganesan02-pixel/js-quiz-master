/* global module */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuizMasterApi = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const API_BASE_STORAGE_KEY = 'gavi_quiz_master_api_base';

  function isHttpOrigin() {
    if (typeof window === 'undefined' || !window.location) return false;
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  function getApiBase() {
    if (typeof window !== 'undefined' && typeof window.QUIZ_MASTER_API_BASE === 'string') {
      const explicit = window.QUIZ_MASTER_API_BASE.trim().replace(/\/+$/, '');
      if (explicit) return explicit;
    }
    if (typeof document !== 'undefined') {
      const meta = document.querySelector('meta[name="quiz-master-api"]');
      const content = meta ? String(meta.getAttribute('content') || '').trim() : '';
      if (content) return content.replace(/\/+$/, '');
    }
    try {
      const saved = localStorage.getItem(API_BASE_STORAGE_KEY);
      if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
    } catch (_err) {
      // Ignore storage error
    }
    return '';
  }

  function buildUrl(path) {
    return `${getApiBase()}${path}`;
  }

  async function requestJson(url, options) {
    const response = await fetch(buildUrl(url), {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });

    if (!response.ok) {
      let detail = `Request failed (${response.status})`;
      try {
        const body = await response.json();
        if (body && body.detail) detail = body.detail;
      } catch (_err) {
        // Ignore JSON parse failure
      }
      throw new Error(detail);
    }

    return response.json();
  }

  async function checkHealth() {
    const customBase = getApiBase();
    if (!customBase && !isHttpOrigin()) {
      return { connected: false, reason: 'file-protocol' };
    }
    try {
      const data = await requestJson('/api/health', { method: 'GET' });
      return { connected: data && data.status === 'ok', data };
    } catch (err) {
      return { connected: false, reason: err.message };
    }
  }

  async function fetchProgress(username) {
    return requestJson(`/api/progress/${encodeURIComponent(username)}`, {
      method: 'GET',
    });
  }

  async function recordAttempt(username, payload) {
    return requestJson(`/api/progress/${encodeURIComponent(username)}/attempts`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async function saveCodeDraft(username, questionId, code) {
    return requestJson(`/api/progress/${encodeURIComponent(username)}/code`, {
      method: 'PUT',
      body: JSON.stringify({ question_id: questionId, code }),
    });
  }

  async function resetProgress(username) {
    return requestJson(`/api/progress/${encodeURIComponent(username)}`, {
      method: 'DELETE',
    });
  }

  async function fetchLearners() {
    return requestJson('/api/learners', { method: 'GET' });
  }

  return {
    isHttpOrigin,
    checkHealth,
    fetchProgress,
    recordAttempt,
    saveCodeDraft,
    resetProgress,
    fetchLearners,
  };
});
