(function () {
  'use strict';

  const STORAGE_KEY = 'gavi_quiz_master_progress_v1';
  const USER_STORAGE_KEY = 'gavi_quiz_master_user_v1';

  const { escapeHtml, highlightJS } = window.QuizMasterHighlighter;
  const sandbox = window.QuizMasterSandbox;
  const engine = window.QuizMasterEngine;
  const api = window.QuizMasterApi;
  const TOPICS = []
    .concat(window.QuizMasterTopicsPart1 || [])
    .concat(window.QuizMasterTopicsPart2 || []);
  const HOMEWORK = window.QuizMasterHomework || [];

  const state = {
    username: loadSavedUsername(),
    backendOnline: false,
    progress: loadProgress(),
    stats: { total_attempts: 0, correct_attempts: 0, accuracy_pct: 0 },
    recentAttempts: [],
    activeTab: 'topics',
    homeworkTopicFilter: 'all',
    session: null, // { title, topicId, queue, index, results: {}, currentInput: null, lastValidation: null, showSolution: false }
    notesTopicId: null,
  };

  // DOM References
  const el = {
    brandHomeBtn: document.getElementById('brandHomeBtn'),
    backendStatusPill: document.getElementById('backendStatusPill'),
    learnerProfileBtn: document.getElementById('learnerProfileBtn'),
    activeUsernameLabel: document.getElementById('activeUsernameLabel'),
    overallProgressText: document.getElementById('overallProgressText'),
    overallProgressBar: document.getElementById('overallProgressBar'),
    streakBadge: document.getElementById('streakBadge'),
    openSandboxBtn: document.getElementById('openSandboxBtn'),
    resetProgressBtn: document.getElementById('resetProgressBtn'),

    roadmapView: document.getElementById('roadmapView'),
    quizView: document.getElementById('quizView'),
    summaryView: document.getElementById('summaryView'),

    tabButtons: document.querySelectorAll('.tab-btn'),
    topicsTabPanel: document.getElementById('topicsTabPanel'),
    modesTabPanel: document.getElementById('modesTabPanel'),
    reviewTabPanel: document.getElementById('reviewTabPanel'),
    historyTabPanel: document.getElementById('historyTabPanel'),
    homeworkTabPanel: document.getElementById('homeworkTabPanel'),
    topicsGrid: document.getElementById('topicsGrid'),
    modesGrid: document.getElementById('modesGrid'),
    reviewContainer: document.getElementById('reviewContainer'),
    historyContainer: document.getElementById('historyContainer'),
    homeworkContainer: document.getElementById('homeworkContainer'),
    mistakesCountBadge: document.getElementById('mistakesCountBadge'),

    backToRoadmapBtn: document.getElementById('backToRoadmapBtn'),
    arenaTopicBadge: document.getElementById('arenaTopicBadge'),
    arenaTypeBadge: document.getElementById('arenaTypeBadge'),
    arenaCounter: document.getElementById('arenaCounter'),
    arenaDots: document.getElementById('arenaDots'),
    arenaNotesBtn: document.getElementById('arenaNotesBtn'),
    arenaHintBtn: document.getElementById('arenaHintBtn'),
    hintBanner: document.getElementById('hintBanner'),
    questionStage: document.getElementById('questionStage'),
    feedbackBanner: document.getElementById('feedbackBanner'),

    summaryCard: document.getElementById('summaryCard'),

    notesModal: document.getElementById('notesModal'),
    notesModalTopicNum: document.getElementById('notesModalTopicNum'),
    notesModalTitle: document.getElementById('notesModalTitle'),
    notesModalBody: document.getElementById('notesModalBody'),
    closeNotesModalBtn: document.getElementById('closeNotesModalBtn'),
    tryNotesInSandboxBtn: document.getElementById('tryNotesInSandboxBtn'),
    startTopicFromNotesBtn: document.getElementById('startTopicFromNotesBtn'),

    sandboxModal: document.getElementById('sandboxModal'),
    closeSandboxModalBtn: document.getElementById('closeSandboxModalBtn'),
    clearSandboxBtn: document.getElementById('clearSandboxBtn'),
    runSandboxBtn: document.getElementById('runSandboxBtn'),
    sandboxTextarea: document.getElementById('sandboxTextarea'),
    sandboxLineNumbers: document.getElementById('sandboxLineNumbers'),
    sandboxConsoleOutput: document.getElementById('sandboxConsoleOutput'),

    profileModal: document.getElementById('profileModal'),
    closeProfileModalBtn: document.getElementById('closeProfileModalBtn'),
    profileSwitchForm: document.getElementById('profileSwitchForm'),
    profileUsernameInput: document.getElementById('profileUsernameInput'),
    profileErrorText: document.getElementById('profileErrorText'),
    existingLearnersMount: document.getElementById('existingLearnersMount'),
  };

  function loadSavedUsername() {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved && saved.trim() ? saved.trim().toLowerCase() : 'learner';
    } catch (_err) {
      return 'learner';
    }
  }

  function saveUsername(username) {
    try {
      localStorage.setItem(USER_STORAGE_KEY, username);
    } catch (_err) {
      // Ignore storage error
    }
  }

  function defaultProgress() {
    return {
      mastered: {}, // { [questionId]: true }
      wrong: {}, // { [questionId]: true }
      streak: 0,
      savedCode: {}, // { [questionId]: string }
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return {
        mastered: parsed.mastered || {},
        wrong: parsed.wrong || {},
        streak: Number(parsed.streak) || 0,
        savedCode: parsed.savedCode || {},
      };
    } catch (_err) {
      return defaultProgress();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch (_err) {
      // Ignore storage quota errors cleanly
    }
  }

  function getTotalQuestionsCount() {
    return TOPICS.reduce((acc, t) => acc + t.questions.length, 0);
  }

  function updateHeaderStats() {
    const total = getTotalQuestionsCount();
    const masteredCount = Object.keys(state.progress.mastered).length;
    const pct = total > 0 ? Math.round((masteredCount / total) * 100) : 0;

    el.overallProgressText.textContent = `${masteredCount} / ${total} Mastered`;
    el.overallProgressBar.style.width = `${pct}%`;
    el.streakBadge.innerHTML = `Streak: <strong>${state.progress.streak}</strong>`;
    el.mistakesCountBadge.textContent = String(Object.keys(state.progress.wrong).length);
    el.activeUsernameLabel.textContent = state.username;
  }

  function setBackendStatus(mode, label) {
    el.backendStatusPill.className = `backend-pill ${mode}`;
    el.backendStatusPill.textContent = label;
  }

  function applyServerProgress(data) {
    state.username = data.username || state.username;
    saveUsername(state.username);
    state.progress = {
      mastered: data.mastered || {},
      wrong: data.wrong || {},
      streak: Number(data.streak) || 0,
      savedCode: data.saved_code || {},
    };
    state.stats = data.stats || { total_attempts: 0, correct_attempts: 0, accuracy_pct: 0 };
    state.recentAttempts = Array.isArray(data.recent_attempts) ? data.recent_attempts : [];
    saveProgress();
  }

  async function initBackendSync() {
    if (!api) return;
    setBackendStatus('loading', 'Connecting...');
    const health = await api.checkHealth();
    if (!health.connected) {
      state.backendOnline = false;
      setBackendStatus('offline', 'Local Mode');
      return;
    }

    try {
      const progressData = await api.fetchProgress(state.username);
      state.backendOnline = true;
      setBackendStatus('online', 'Python DB: Online');
      applyServerProgress(progressData);
      renderRoadmap();
    } catch (_err) {
      state.backendOnline = false;
      setBackendStatus('offline', 'Local Mode');
    }
  }

  function syncCodeDraftToBackend(questionId, code) {
    if (!state.backendOnline || !api) return;
    api.saveCodeDraft(state.username, questionId, code).catch(() => {
      // Keep local progress if backend temporarily unavailable
    });
  }

  function syncAttemptToBackend(q, res, userAnswer) {
    if (!state.backendOnline || !api) return;
    api
      .recordAttempt(state.username, {
        question_id: q.id,
        topic_id: q.topicId,
        question_type: q.type,
        is_correct: Boolean(res.correct),
        user_answer: String(userAnswer || '').slice(0, 9500),
        feedback_reason: String(res.wrongReason || '').slice(0, 900),
      })
      .then((serverData) => {
        applyServerProgress(serverData);
        updateHeaderStats();
        if (!el.roadmapView.hidden) {
          renderRoadmap();
        }
      })
      .catch(() => {
        // Fallback silently to localStorage state
      });
  }

  function switchView(viewName) {
    el.roadmapView.hidden = viewName !== 'roadmap';
    el.quizView.hidden = viewName !== 'quiz';
    el.summaryView.hidden = viewName !== 'summary';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ===========================================================================
  // ROADMAP RENDERING
  // ===========================================================================
  function renderRoadmap() {
    updateHeaderStats();
    renderTopicsGrid();
    renderModesGrid();
    renderReviewList();
    renderAttemptHistory();
    renderHomeworkPanel();
  }

  function renderHomeworkPanel() {
    if (!el.homeworkContainer) return;

    const topicNumbers = Array.from(new Set(HOMEWORK.map((item) => item.topicNumber))).sort(
      (a, b) => a - b
    );

    const filtered =
      state.homeworkTopicFilter === 'all'
        ? HOMEWORK
        : HOMEWORK.filter((item) => item.topicNumber === Number(state.homeworkTopicFilter));

    el.homeworkContainer.innerHTML = `
      <div class="homework-banner">
        <div>
          <span class="eyebrow">Read-Only Assignment Sheet · Topics 1 to 12</span>
          <h2>Real-Time JavaScript Practice Problems</h2>
          <p class="muted-text">
            Read each problem below, write your own JavaScript code on your laptop (VS Code,
            Node.js, or Browser DevTools), run it, and show the output to your tutor.
          </p>
        </div>
        <span class="homework-readonly-badge">Read-Only Mode</span>
      </div>

      <div class="homework-filters" role="group" aria-label="Filter homework by topic">
        <button
          type="button"
          class="homework-filter-btn ${state.homeworkTopicFilter === 'all' ? 'active' : ''}"
          data-hw-topic="all"
        >
          All 12 Topics (${HOMEWORK.length})
        </button>
        ${topicNumbers
          .map(
            (num) => `
          <button
            type="button"
            class="homework-filter-btn ${Number(state.homeworkTopicFilter) === num ? 'active' : ''}"
            data-hw-topic="${num}"
          >
            Topic ${num}
          </button>
        `
          )
          .join('')}
      </div>

      <div class="homework-grid">
        ${filtered
          .map(
            (hw) => `
          <article class="homework-card">
            <div class="topic-card-top">
              <span class="topic-num">Topic ${hw.topicNumber} · ${escapeHtml(hw.topicTitle)}</span>
              <span class="homework-level-badge ${hw.level.toLowerCase()}">${escapeHtml(hw.level)}</span>
            </div>
            <h3>${escapeHtml(hw.title)}</h3>
            <p class="homework-scenario">${escapeHtml(hw.scenario)}</p>
            <div>
              <strong style="font-size: 0.88rem; color: #1e3a8a;">Requirements:</strong>
              <ul class="req-list">
                ${hw.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
              </ul>
            </div>
            <div class="homework-io-grid">
              <div>
                <div class="homework-io-label">Sample Input</div>
                <pre class="homework-io-box">${escapeHtml(hw.sampleInput)}</pre>
              </div>
              <div>
                <div class="homework-io-label">Expected Output (Show to Tutor)</div>
                <pre class="homework-io-box output">${escapeHtml(hw.expectedOutput)}</pre>
              </div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `;

    el.homeworkContainer.querySelectorAll('.homework-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.homeworkTopicFilter = btn.getAttribute('data-hw-topic') || 'all';
        renderHomeworkPanel();
      });
    });
  }

  function renderAttemptHistory() {
    if (!el.historyContainer) return;

    if (!state.backendOnline) {
      el.historyContainer.innerHTML = `
        <h3>Python SQLite Attempt History</h3>
        <p class="muted-text">
          You are currently in <strong>Local Mode</strong> (opened directly via file://).
          Start the Python backend with <code>python run_server.py</code> and open
          <code>http://127.0.0.1:8000</code> to store full attempt history &amp; multi-user profiles in SQLite.
        </p>
      `;
      return;
    }

    const stats = state.stats || { total_attempts: 0, correct_attempts: 0, accuracy_pct: 0 };
    const rows = state.recentAttempts || [];

    el.historyContainer.innerHTML = `
      <div class="topic-card-top">
        <div>
          <h3>Attempt History — ${escapeHtml(state.username)}</h3>
          <p class="muted-text">Saved live in Python SQLite database.</p>
        </div>
      </div>
      <div class="history-stats-row">
        <div class="history-stat-chip">Total Attempts: <strong>${stats.total_attempts}</strong></div>
        <div class="history-stat-chip">Correct: <strong>${stats.correct_attempts}</strong></div>
        <div class="history-stat-chip">Accuracy: <strong>${stats.accuracy_pct}%</strong></div>
      </div>
      ${
        rows.length === 0
          ? '<p class="muted-text">No attempts recorded yet. Start any topic quiz to see your history!</p>'
          : `<div class="review-list">
              ${rows
                .map((item) => {
                  const typeMeta = engine.QUESTION_TYPES.find((t) => t.id === item.question_type);
                  return `
                    <div class="review-item">
                      <div>
                        <strong>${escapeHtml(item.question_id)}</strong>
                        <span class="muted-text"> · ${escapeHtml(typeMeta ? typeMeta.label : item.question_type)}</span>
                        <div class="muted-text">${escapeHtml(item.created_at)}</div>
                      </div>
                      <span style="font-weight: 700; color: ${item.is_correct ? 'var(--success)' : 'var(--danger)'};">
                        ${item.is_correct ? '✓ Correct' : '✗ Wrong'}
                      </span>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    `;
  }

  function renderTopicsGrid() {
    el.topicsGrid.innerHTML = TOPICS.map((topic) => {
      const total = topic.questions.length;
      const done = topic.questions.filter((q) => state.progress.mastered[q.id]).length;
      const isComplete = done === total;

      return `
        <article class="topic-card">
          <div class="topic-card-top">
            <span class="topic-num">Topic ${topic.number} · ${escapeHtml(topic.badge)}</span>
            <span class="topic-status ${isComplete ? 'done' : ''}">
              ${isComplete ? '✓ Mastered' : `${done} / ${total}`}
            </span>
          </div>
          <h3>${escapeHtml(topic.title)}</h3>
          <p>${escapeHtml(topic.summary)}</p>
          <div class="topic-card-actions">
            <button
              type="button"
              class="btn btn-secondary btn-sm js-open-notes"
              data-topic-id="${escapeHtml(topic.id)}"
            >
              Concept Notes
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm js-start-topic"
              data-topic-id="${escapeHtml(topic.id)}"
            >
              ${done > 0 && !isComplete ? 'Continue Quiz' : 'Start 5-Step Quiz'}
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderModesGrid() {
    el.modesGrid.innerHTML = engine.QUESTION_TYPES.map((t, idx) => {
      const matching = engine.buildQuestionQueue(TOPICS, { type: t.id });
      const mastered = matching.filter((q) => state.progress.mastered[q.id]).length;

      return `
        <article class="mode-card">
          <span class="eyebrow">Mode ${idx + 1} of 5</span>
          <h3>${escapeHtml(t.label)}</h3>
          <p>${escapeHtml(t.description)}</p>
          <div class="muted-text">${mastered} / ${matching.length} mastered across all topics</div>
          <button
            type="button"
            class="btn btn-primary btn-sm js-start-mode"
            data-mode="${escapeHtml(t.id)}"
          >
            Practice All ${matching.length} Questions
          </button>
        </article>
      `;
    }).join('');
  }

  function renderReviewList() {
    const wrongIds = Object.keys(state.progress.wrong);
    if (wrongIds.length === 0) {
      el.reviewContainer.innerHTML = `
        <h3>No Pending Mistakes</h3>
        <p class="muted-text">
          Any question you miss during practice shows up here automatically so you can review and master it.
        </p>
      `;
      return;
    }

    const items = engine.buildQuestionQueue(TOPICS, { questionIds: wrongIds });
    el.reviewContainer.innerHTML = `
      <div class="topic-card-top">
        <div>
          <h3>Questions to Review (${items.length})</h3>
          <p class="muted-text">Practice these again until you get them right.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="practiceAllWrongBtn">
          Practice All Mistakes →
        </button>
      </div>
      <div class="review-list">
        ${items
          .map((q) => {
            const typeMeta = engine.QUESTION_TYPES.find((t) => t.id === q.type);
            return `
              <div class="review-item">
                <div>
                  <strong>Topic ${q.topicNumber}: ${escapeHtml(q.topicTitle)}</strong>
                  <div class="muted-text">
                    ${escapeHtml(typeMeta ? typeMeta.label : q.type)} — ${escapeHtml(q.title)}
                  </div>
                </div>
                <button
                  type="button"
                  class="btn btn-secondary btn-sm js-practice-single"
                  data-qid="${escapeHtml(q.id)}"
                >
                  Retry Question
                </button>
              </div>
            `;
          })
          .join('')}
      </div>
    `;

    const allBtn = document.getElementById('practiceAllWrongBtn');
    if (allBtn) {
      allBtn.addEventListener('click', () => {
        startSession({
          title: 'Mistake Review Drill',
          topicId: null,
          queue: items,
        });
      });
    }
  }

  // ===========================================================================
  // SESSION MANAGEMENT
  // ===========================================================================
  function startSession({ title, topicId, queue }) {
    if (!queue || queue.length === 0) return;
    state.session = {
      title,
      topicId: topicId || null,
      queue,
      index: 0,
      results: {}, // { [q.id]: boolean }
      blankAnswers: [],
      activeBlankSlot: 0,
      selectedExplainIdx: -1,
      explainOwnWords: '',
      lastValidation: null,
      showSolution: false,
      hintOpen: false,
    };
    switchView('quiz');
    renderCurrentQuestion();
  }

  function currentQuestion() {
    if (!state.session) return null;
    return state.session.queue[state.session.index] || null;
  }

  function initQuestionState(q) {
    const sess = state.session;
    sess.lastValidation = null;
    sess.showSolution = false;
    sess.hintOpen = false;
    sess.selectedExplainIdx = -1;
    sess.explainOwnWords = '';

    if (q.type === 'fill-blank') {
      const count = (q.correctAnswers || []).length;
      sess.blankAnswers = new Array(count).fill('');
      sess.activeBlankSlot = 0;
    } else {
      sess.blankAnswers = [];
      sess.activeBlankSlot = 0;
    }
  }

  // ===========================================================================
  // CODE EDITOR HELPERS (Line numbers + Tab indent + Ctrl+Enter)
  // ===========================================================================
  function updateLineNumbers(textarea, lineNumsEl) {
    const lines = String(textarea.value || '').split('\n').length;
    const arr = [];
    for (let i = 1; i <= lines; i += 1) {
      arr.push(i);
    }
    lineNumsEl.textContent = arr.join('\n');
  }

  function enhanceCodeTextarea(textarea, lineNumsEl, onSubmitShortcut) {
    if (!textarea || !lineNumsEl) return;

    const sync = () => {
      updateLineNumbers(textarea, lineNumsEl);
    };

    textarea.addEventListener('input', sync);
    textarea.addEventListener('scroll', () => {
      lineNumsEl.scrollTop = textarea.scrollTop;
    });

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const val = textarea.value;
        textarea.value = val.slice(0, start) + '  ' + val.slice(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        sync();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (typeof onSubmitShortcut === 'function') {
          onSubmitShortcut();
        }
      }
    });

    sync();
  }

  // ===========================================================================
  // RENDER ACTIVE QUESTION
  // ===========================================================================
  function renderCurrentQuestion() {
    const q = currentQuestion();
    if (!q) {
      renderSummary();
      return;
    }

    initQuestionState(q);

    const sess = state.session;
    const typeMeta = engine.QUESTION_TYPES.find((t) => t.id === q.type);
    el.arenaTopicBadge.textContent = `Topic ${q.topicNumber}: ${q.topicTitle}`;
    el.arenaTypeBadge.textContent = typeMeta ? typeMeta.label : q.type;
    el.arenaCounter.textContent = `Question ${sess.index + 1} of ${sess.queue.length}`;

    el.arenaDots.innerHTML = sess.queue
      .map((item, idx) => {
        let cls = 'arena-dot';
        if (idx === sess.index) cls += ' current';
        else if (sess.results[item.id] === true) cls += ' passed';
        else if (sess.results[item.id] === false) cls += ' failed';
        return `<span class="${cls}" title="Question ${idx + 1}"></span>`;
      })
      .join('');

    el.hintBanner.hidden = true;
    el.hintBanner.textContent = '';
    el.arenaHintBtn.textContent = 'Show Hint';
    el.feedbackBanner.hidden = true;
    el.feedbackBanner.innerHTML = '';

    if (q.type === 'predict') renderPredictStage(q);
    else if (q.type === 'find-error') renderFindErrorStage(q);
    else if (q.type === 'fill-blank') renderFillBlankStage(q);
    else if (q.type === 'write-code') renderWriteCodeStage(q);
    else if (q.type === 'explain') renderExplainStage(q);
  }

  // 1. PREDICT THE OUTPUT
  function renderPredictStage(q) {
    el.questionStage.innerHTML = `
      <div class="question-card">
        <div class="question-header">
          <h2>${escapeHtml(q.title)}</h2>
          <p class="question-prompt">${escapeHtml(q.prompt)}</p>
        </div>
        <div class="code-block">
          <div class="code-block-header"><span>script.js</span><span>Read &amp; Trace</span></div>
          <pre><code>${highlightJS(q.code)}</code></pre>
        </div>
        <label class="predict-input-label" for="predictOutputInput">
          Type the exact console output (for multiple lines, press Enter between lines):
        </label>
        <textarea
          id="predictOutputInput"
          class="predict-textarea"
          placeholder="Example:\nStep 1\nStep 2"
          spellcheck="false"
        ></textarea>
        <div class="stage-actions">
          <button type="button" class="btn btn-primary" id="checkPredictBtn">
            Check Output (Ctrl+Enter)
          </button>
        </div>
      </div>
    `;

    const input = document.getElementById('predictOutputInput');
    const checkBtn = document.getElementById('checkPredictBtn');

    const submit = () => {
      const res = engine.validateAnswer(q, input.value);
      handleValidationResult(q, res);
    };

    checkBtn.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        submit();
      }
    });
    input.focus();
  }

  // 2. FIND THE ERROR
  function renderFindErrorStage(q) {
    const initialCode = state.progress.savedCode[q.id] || q.buggyCode;

    el.questionStage.innerHTML = `
      <div class="question-card">
        <div class="question-header">
          <h2>${escapeHtml(q.title)}</h2>
          <p class="question-prompt">${escapeHtml(q.prompt)}</p>
        </div>
        <div class="editor-wrapper">
          <div class="editor-toolbar">
            <span>buggy_code.js — Edit directly to fix the bug</span>
            <div class="editor-actions">
              <button type="button" class="btn btn-ghost btn-sm" id="resetBuggyCodeBtn">
                Reset Buggy Code
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="runFixPreviewBtn">
                Test Run
              </button>
              <button type="button" class="btn btn-primary btn-sm" id="validateFixBtn">
                Run &amp; Validate Fix (Ctrl+Enter)
              </button>
            </div>
          </div>
          <div class="code-editor-box">
            <pre class="line-numbers" id="fixLineNumbers" aria-hidden="true">1</pre>
            <textarea
              id="fixCodeTextarea"
              class="code-textarea"
              spellcheck="false"
              aria-label="Fix the JavaScript code"
            >${escapeHtml(initialCode)}</textarea>
          </div>
        </div>
        <div class="console-box" style="margin-top: 0.9rem;">
          <div class="console-header">Console Output</div>
          <pre class="console-output" id="fixConsoleOutput">Click "Test Run" or "Run &amp; Validate Fix" to execute your fix...</pre>
        </div>
      </div>
    `;

    const textarea = document.getElementById('fixCodeTextarea');
    const lineNums = document.getElementById('fixLineNumbers');
    const consoleOut = document.getElementById('fixConsoleOutput');

    const previewRun = () => {
      state.progress.savedCode[q.id] = textarea.value;
      saveProgress();
      syncCodeDraftToBackend(q.id, textarea.value);
      const runRes = sandbox.runCode(textarea.value, { testCases: q.testCases });
      if (runRes.error) {
        consoleOut.classList.add('error');
        consoleOut.textContent = runRes.friendlyError || runRes.error;
      } else {
        consoleOut.classList.remove('error');
        consoleOut.textContent = runRes.output || '(Ran cleanly with no console.log output)';
      }
    };

    const submitFix = () => {
      state.progress.savedCode[q.id] = textarea.value;
      saveProgress();
      const res = engine.validateAnswer(q, textarea.value);
      if (res.wrongReason && !res.output && res.empty !== true) {
        consoleOut.classList.add('error');
        consoleOut.textContent = res.wrongReason;
      } else {
        consoleOut.classList.remove('error');
        consoleOut.textContent = res.output || '(no output)';
      }
      handleValidationResult(q, res);
    };

    enhanceCodeTextarea(textarea, lineNums, submitFix);
    document.getElementById('resetBuggyCodeBtn').addEventListener('click', () => {
      textarea.value = q.buggyCode;
      state.progress.savedCode[q.id] = q.buggyCode;
      saveProgress();
      syncCodeDraftToBackend(q.id, q.buggyCode);
      updateLineNumbers(textarea, lineNums);
      consoleOut.classList.remove('error');
      consoleOut.textContent = 'Reset to original buggy code.';
      el.feedbackBanner.hidden = true;
    });
    document.getElementById('runFixPreviewBtn').addEventListener('click', previewRun);
    document.getElementById('validateFixBtn').addEventListener('click', submitFix);
  }

  // 3. FILL IN THE BLANKS
  function renderFillBlankStage(q) {
    const sess = state.session;

    function buildInteractiveCodeHtml() {
      let highlighted = highlightJS(q.codeTemplate);
      const count = (q.correctAnswers || []).length;
      for (let i = 0; i < count; i += 1) {
        const val = sess.blankAnswers[i];
        const isActive = sess.activeBlankSlot === i;
        const cls = `blank-slot${val ? ' filled' : ''}${isActive ? ' active-slot' : ''}`;
        const label = val ? escapeHtml(val) : `[ Blank ${i + 1} ]`;
        const btnHtml = `<button type="button" class="${cls}" data-slot="${i}">${label}</button>`;
        highlighted = highlighted.replace(`___${i}___`, btnHtml);
      }
      return highlighted;
    }

    el.questionStage.innerHTML = `
      <div class="question-card">
        <div class="question-header">
          <h2>${escapeHtml(q.title)}</h2>
          <p class="question-prompt">${escapeHtml(q.prompt)}</p>
        </div>
        <div class="code-block">
          <div class="code-block-header">
            <span>Click a blank slot, then pick the matching option below</span>
            <span>${sess.blankAnswers.length} blank(s)</span>
          </div>
          <pre><code id="fillBlankCodeMount">${buildInteractiveCodeHtml()}</code></pre>
        </div>
        <div class="options-chip-row" id="fillOptionsMount">
          ${q.options
            .map(
              (opt) =>
                `<button type="button" class="option-chip js-blank-option" data-opt="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`
            )
            .join('')}
        </div>
        <div class="stage-actions">
          <button type="button" class="btn btn-primary" id="checkBlanksBtn">
            Check Answer
          </button>
          <button type="button" class="btn btn-ghost btn-sm" id="clearBlanksBtn">
            Clear Blanks
          </button>
        </div>
      </div>
    `;

    const codeMount = document.getElementById('fillBlankCodeMount');

    const refreshTemplate = () => {
      codeMount.innerHTML = buildInteractiveCodeHtml();
      codeMount.querySelectorAll('.blank-slot').forEach((btn) => {
        btn.addEventListener('click', () => {
          const slotIdx = Number(btn.getAttribute('data-slot'));
          if (sess.blankAnswers[slotIdx]) {
            sess.blankAnswers[slotIdx] = '';
          }
          sess.activeBlankSlot = slotIdx;
          refreshTemplate();
        });
      });
    };

    refreshTemplate();

    document.querySelectorAll('.js-blank-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-opt');
        sess.blankAnswers[sess.activeBlankSlot] = val;
        // Auto-advance to next empty slot if any
        const nextEmpty = sess.blankAnswers.findIndex((v) => !v);
        if (nextEmpty !== -1) {
          sess.activeBlankSlot = nextEmpty;
        }
        refreshTemplate();
      });
    });

    document.getElementById('clearBlanksBtn').addEventListener('click', () => {
      sess.blankAnswers = sess.blankAnswers.map(() => '');
      sess.activeBlankSlot = 0;
      refreshTemplate();
      el.feedbackBanner.hidden = true;
    });

    document.getElementById('checkBlanksBtn').addEventListener('click', () => {
      const res = engine.validateAnswer(q, sess.blankAnswers);
      handleValidationResult(q, res);
    });
  }

  // 4. WRITE YOUR OWN CODE (SPLIT-SCREEN WORKSPACE)
  function renderWriteCodeStage(q) {
    const initialCode = state.progress.savedCode[q.id] || q.starterCode || '';

    el.questionStage.innerHTML = `
      <div class="split-workspace">
        <!-- LEFT SIDE: Problem Description & Live Test Cases -->
        <div class="problem-pane">
          <div>
            <span class="eyebrow">Problem Description</span>
            <h2>${escapeHtml(q.title)}</h2>
          </div>
          <p>${escapeHtml(q.description)}</p>
          <div>
            <strong style="font-size: 0.9rem;">Requirements:</strong>
            <ul class="req-list">
              ${(q.requirements || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <strong style="font-size: 0.9rem;">Expected Example Output:</strong>
            <div class="example-box">${escapeHtml(q.exampleOutput || '')}</div>
          </div>
          <div class="test-cases-panel">
            <h3>Validation Checks</h3>
            <div id="writeTestCasesMount">
              ${(q.testCases || [])
                .map(
                  (tc) => `
                <div class="test-case-row">
                  <div>○ ${escapeHtml(tc.description)}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- RIGHT SIDE: Coding Space & Console -->
        <div class="editor-pane">
          <div class="editor-wrapper">
            <div class="editor-toolbar">
              <span>solution.js</span>
              <div class="editor-actions">
                <button type="button" class="btn btn-ghost btn-sm" id="resetWriteCodeBtn">
                  Reset Starter
                </button>
                <button type="button" class="btn btn-secondary btn-sm" id="runWriteCodeBtn">
                  Run Code
                </button>
                <button type="button" class="btn btn-success btn-sm" id="submitWriteCodeBtn">
                  Submit &amp; Validate (Ctrl+Enter)
                </button>
              </div>
            </div>
            <div class="code-editor-box">
              <pre class="line-numbers" id="writeLineNumbers" aria-hidden="true">1</pre>
              <textarea
                id="writeCodeTextarea"
                class="code-textarea"
                spellcheck="false"
                aria-label="Write your JavaScript solution"
              >${escapeHtml(initialCode)}</textarea>
            </div>
          </div>

          <div class="console-box">
            <div class="console-header">Console Output</div>
            <pre class="console-output" id="writeConsoleOutput">Write your code on the right matching the description, then click "Submit &amp; Validate".</pre>
          </div>
        </div>
      </div>
    `;

    const textarea = document.getElementById('writeCodeTextarea');
    const lineNums = document.getElementById('writeLineNumbers');
    const consoleOut = document.getElementById('writeConsoleOutput');
    const testMount = document.getElementById('writeTestCasesMount');

    const renderTestResults = (testResults) => {
      if (!testResults || testResults.length === 0) return;
      testMount.innerHTML = testResults
        .map(
          (tr) => `
          <div class="test-case-row ${tr.passed ? 'pass' : 'fail'}">
            <div><strong>${tr.passed ? '✓' : '✗'}</strong> ${escapeHtml(tr.description)}</div>
            ${
              !tr.passed
                ? `<div class="test-case-detail">Expected: ${escapeHtml(tr.expected)} | Got: ${escapeHtml(tr.actual)}</div>`
                : ''
            }
          </div>
        `
        )
        .join('');
    };

    const runOnly = () => {
      state.progress.savedCode[q.id] = textarea.value;
      saveProgress();
      syncCodeDraftToBackend(q.id, textarea.value);
      const runRes = sandbox.runCode(textarea.value, { testCases: q.testCases });
      if (runRes.error) {
        consoleOut.classList.add('error');
        consoleOut.textContent = runRes.friendlyError || runRes.error;
      } else {
        consoleOut.classList.remove('error');
        consoleOut.textContent = runRes.output || '(Ran without console.log output)';
      }
      if (runRes.testResults && runRes.testResults.length > 0) {
        renderTestResults(runRes.testResults);
      }
    };

    const submitWrite = () => {
      state.progress.savedCode[q.id] = textarea.value;
      saveProgress();
      const res = engine.validateAnswer(q, textarea.value);
      if (res.wrongReason && !res.output && !res.testResults?.length) {
        consoleOut.classList.add('error');
        consoleOut.textContent = res.wrongReason;
      } else {
        consoleOut.classList.remove('error');
        consoleOut.textContent = res.output || '(no console.log output)';
      }
      renderTestResults(res.testResults);
      handleValidationResult(q, res);
    };

    enhanceCodeTextarea(textarea, lineNums, submitWrite);

    document.getElementById('resetWriteCodeBtn').addEventListener('click', () => {
      textarea.value = q.starterCode || '';
      state.progress.savedCode[q.id] = textarea.value;
      saveProgress();
      syncCodeDraftToBackend(q.id, textarea.value);
      updateLineNumbers(textarea, lineNums);
      consoleOut.classList.remove('error');
      consoleOut.textContent = 'Starter code restored.';
      el.feedbackBanner.hidden = true;
    });
    document.getElementById('runWriteCodeBtn').addEventListener('click', runOnly);
    document.getElementById('submitWriteCodeBtn').addEventListener('click', submitWrite);
  }

  // 5. EXPLAIN THE CODE
  function renderExplainStage(q) {
    const sess = state.session;
    const letters = ['A', 'B', 'C', 'D'];

    el.questionStage.innerHTML = `
      <div class="question-card">
        <div class="question-header">
          <h2>${escapeHtml(q.title)}</h2>
          <p class="question-prompt">${escapeHtml(q.prompt)}</p>
        </div>

        <div class="code-block">
          <div class="code-block-header"><span>explain_me.js</span><span>Understand Why</span></div>
          <pre><code>${highlightJS(q.code)}</code></pre>
        </div>

        <label class="predict-input-label" for="explainOwnWordsInput">
          Step 1 (Optional Practice): Explain how this works in your own words:
        </label>
        <textarea
          id="explainOwnWordsInput"
          class="explain-textarea"
          placeholder="Example: First it checks..., then..."
        ></textarea>
        <div class="concept-badges" id="conceptBadgesMount">
          ${(q.keyConcepts || [])
            .map(
              (kw) =>
                `<span class="concept-badge" data-kw="${escapeHtml(kw)}">Key idea: ${escapeHtml(kw)}</span>`
            )
            .join('')}
        </div>

        <div style="margin-top: 1.1rem;">
          <strong style="font-size: 0.92rem;">Step 2: Choose the accurate explanation:</strong>
          <div class="explain-options" id="explainOptionsMount">
            ${q.options
              .map(
                (opt, idx) => `
              <button
                type="button"
                class="explain-option-card ${sess.selectedExplainIdx === idx ? 'selected' : ''}"
                data-idx="${idx}"
              >
                <span class="explain-option-letter">${letters[idx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="stage-actions">
          <button type="button" class="btn btn-primary" id="checkExplainBtn">
            Check Explanation
          </button>
        </div>
      </div>
    `;

    const ownInput = document.getElementById('explainOwnWordsInput');
    const badgesMount = document.getElementById('conceptBadgesMount');

    ownInput.addEventListener('input', () => {
      sess.explainOwnWords = ownInput.value;
      const lower = ownInput.value.toLowerCase();
      badgesMount.querySelectorAll('.concept-badge').forEach((badge) => {
        const kw = badge.getAttribute('data-kw').toLowerCase();
        badge.classList.toggle('hit', lower.includes(kw));
      });
    });

    const optMount = document.getElementById('explainOptionsMount');
    optMount.querySelectorAll('.explain-option-card').forEach((card) => {
      card.addEventListener('click', () => {
        sess.selectedExplainIdx = Number(card.getAttribute('data-idx'));
        optMount.querySelectorAll('.explain-option-card').forEach((c) => {
          c.classList.toggle(
            'selected',
            Number(c.getAttribute('data-idx')) === sess.selectedExplainIdx
          );
        });
      });
    });

    document.getElementById('checkExplainBtn').addEventListener('click', () => {
      const res = engine.validateAnswer(q, {
        selectedIndex: sess.selectedExplainIdx,
        ownWords: sess.explainOwnWords,
      });
      handleValidationResult(q, res);
    });
  }

  // ===========================================================================
  // INSTANT VALIDATION FEEDBACK + LEARNING LOOP
  // ===========================================================================
  function handleValidationResult(q, res) {
    const sess = state.session;
    sess.lastValidation = res;

    if (res.empty) {
      el.feedbackBanner.hidden = false;
      el.feedbackBanner.className = 'feedback-banner error';
      el.feedbackBanner.innerHTML = `
        <h3 class="feedback-title">Incomplete Answer</h3>
        <p class="feedback-reason">${escapeHtml(res.wrongReason)}</p>
      `;
      return;
    }

    if (res.correct) {
      state.progress.mastered[q.id] = true;
      delete state.progress.wrong[q.id];
      state.progress.streak += 1;
      sess.results[q.id] = true;
    } else {
      state.progress.wrong[q.id] = true;
      state.progress.streak = 0;
      sess.results[q.id] = false;
    }

    saveProgress();
    updateHeaderStats();
    syncAttemptToBackend(q, res, summarizeSubmissionForHistory(q));

    const isLast = sess.index >= sess.queue.length - 1;
    const nextLabel = isLast ? 'View Results Summary →' : 'Next Question →';

    if (res.correct) {
      el.feedbackBanner.hidden = false;
      el.feedbackBanner.className = 'feedback-banner success';
      el.feedbackBanner.innerHTML = `
        <h3 class="feedback-title">✓ Correct! Great job!</h3>
        <div class="feedback-explain">
          <strong>Why this works:</strong> ${escapeHtml(res.explanation)}
        </div>
        <div class="feedback-actions">
          <button type="button" class="btn btn-success" id="nextQuestionBtn">${nextLabel}</button>
        </div>
      `;
    } else {
      const hasSolution = Boolean(q.sampleSolution);
      el.feedbackBanner.hidden = false;
      el.feedbackBanner.className = 'feedback-banner error';
      el.feedbackBanner.innerHTML = `
        <h3 class="feedback-title">✗ Not Quite Right — Let's Learn Why</h3>
        <p class="feedback-reason">${escapeHtml(res.wrongReason)}</p>
        <div class="feedback-explain">
          <strong>Explanation:</strong> ${escapeHtml(res.explanation)}
        </div>
        <div id="sampleSolutionMount" hidden style="margin-top: 0.75rem;">
          <div class="code-block" style="margin: 0;">
            <div class="code-block-header"><span>Recommended Solution</span></div>
            <pre><code>${hasSolution ? highlightJS(q.sampleSolution) : ''}</code></pre>
          </div>
        </div>
        <div class="feedback-actions">
          <button type="button" class="btn btn-secondary" id="retryQuestionBtn">
            Try Again
          </button>
          ${
            hasSolution
              ? '<button type="button" class="btn btn-ghost" id="toggleSolutionBtn">View Sample Solution</button>'
              : ''
          }
          <button type="button" class="btn btn-primary" id="nextQuestionBtn">
            ${nextLabel}
          </button>
        </div>
      `;

      const retryBtn = document.getElementById('retryQuestionBtn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          el.feedbackBanner.hidden = true;
        });
      }

      const solBtn = document.getElementById('toggleSolutionBtn');
      const solMount = document.getElementById('sampleSolutionMount');
      if (solBtn && solMount) {
        solBtn.addEventListener('click', () => {
          const showing = !solMount.hidden;
          solMount.hidden = showing;
          solBtn.textContent = showing ? 'Hide Sample Solution' : 'View Sample Solution';
        });
      }
    }

    const nextBtn = document.getElementById('nextQuestionBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        sess.index += 1;
        renderCurrentQuestion();
      });
      nextBtn.focus();
    }

    el.feedbackBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ===========================================================================
  // SUMMARY VIEW
  // ===========================================================================
  function renderSummary() {
    const sess = state.session;
    const total = sess.queue.length;
    const passed = sess.queue.filter((q) => sess.results[q.id] === true).length;
    const pct = total > 0 ? Math.round((passed / total) * 100) : 0;
    const wrongItems = sess.queue.filter((q) => sess.results[q.id] !== true);

    const currentTopicIdx = sess.topicId ? TOPICS.findIndex((t) => t.id === sess.topicId) : -1;
    const nextTopic =
      currentTopicIdx !== -1 && currentTopicIdx + 1 < TOPICS.length
        ? TOPICS[currentTopicIdx + 1]
        : null;

    switchView('summary');

    el.summaryCard.innerHTML = `
      <div class="summary-score-row">
        <div>
          <span class="eyebrow">Session Complete</span>
          <h2 style="margin: 0;">${escapeHtml(sess.title)}</h2>
          <p class="muted-text" style="margin: 0.25rem 0 0;">
            ${
              pct === 100
                ? 'Outstanding! You mastered every question in this set.'
                : 'Great practice! Review any missed explanations and keep building momentum.'
            }
          </p>
        </div>
        <div class="summary-big-score">${passed} / ${total} (${pct}%)</div>
      </div>

      <div class="summary-list">
        ${sess.queue
          .map((q) => {
            const typeMeta = engine.QUESTION_TYPES.find((t) => t.id === q.type);
            const ok = sess.results[q.id] === true;
            return `
              <div class="summary-row">
                <div>
                  <strong>${escapeHtml(typeMeta ? typeMeta.label : q.type)}</strong>
                  <span class="muted-text"> — ${escapeHtml(q.title)}</span>
                </div>
                <span style="font-weight: 700; color: ${ok ? 'var(--success)' : 'var(--danger)'};">
                  ${ok ? '✓ Mastered' : '✗ Needs Review'}
                </span>
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="stage-actions">
        <button type="button" class="btn btn-secondary" id="summaryRoadmapBtn">
          ← Back to Roadmap
        </button>
        ${
          wrongItems.length > 0
            ? `<button type="button" class="btn btn-primary" id="retryWrongBtn">Retry Missed (${wrongItems.length})</button>`
            : ''
        }
        ${
          nextTopic
            ? `<button type="button" class="btn btn-success" id="goNextTopicBtn">Next Topic: ${escapeHtml(nextTopic.title)} →</button>`
            : ''
        }
      </div>
    `;

    document.getElementById('summaryRoadmapBtn').addEventListener('click', () => {
      switchView('roadmap');
      renderRoadmap();
    });

    const retryBtn = document.getElementById('retryWrongBtn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        startSession({
          title: `${sess.title} (Retry)`,
          topicId: sess.topicId,
          queue: wrongItems,
        });
      });
    }

    const nextTopicBtn = document.getElementById('goNextTopicBtn');
    if (nextTopicBtn && nextTopic) {
      nextTopicBtn.addEventListener('click', () => {
        startTopicById(nextTopic.id);
      });
    }
  }

  // ===========================================================================
  // MODALS: CONCEPT NOTES & FREE JS SANDBOX
  // ===========================================================================
  function openNotesModal(topicId) {
    const topic = TOPICS.find((t) => t.id === topicId);
    if (!topic) return;

    state.notesTopicId = topic.id;
    el.notesModalTopicNum.textContent = `Topic ${topic.number} · ${topic.badge}`;
    el.notesModalTitle.textContent = topic.title;

    el.notesModalBody.innerHTML = `
      <p>${escapeHtml(topic.cheatSheet.concept)}</p>
      <strong style="font-size: 0.92rem;">Key Takeaways:</strong>
      <ul>
        ${topic.cheatSheet.keyPoints.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
      </ul>
      <div class="code-block">
        <div class="code-block-header"><span>Example Code</span><span>Try it in Sandbox</span></div>
        <pre><code>${highlightJS(topic.cheatSheet.exampleCode)}</code></pre>
      </div>
    `;

    el.startTopicFromNotesBtn.hidden =
      state.session && !el.quizView.hidden && state.session.topicId === topic.id;

    el.notesModal.hidden = false;
  }

  function closeNotesModal() {
    el.notesModal.hidden = true;
  }

  function openSandboxModal(prefillCode) {
    if (typeof prefillCode === 'string') {
      el.sandboxTextarea.value = prefillCode;
      updateLineNumbers(el.sandboxTextarea, el.sandboxLineNumbers);
    }
    el.sandboxModal.hidden = false;
    el.sandboxTextarea.focus();
  }

  function summarizeSubmissionForHistory(q) {
    if (q.type === 'predict') {
      const inp = document.getElementById('predictOutputInput');
      return inp ? inp.value : '';
    }
    if (q.type === 'find-error') {
      const inp = document.getElementById('fixCodeTextarea');
      return inp ? inp.value : '';
    }
    if (q.type === 'write-code') {
      const inp = document.getElementById('writeCodeTextarea');
      return inp ? inp.value : '';
    }
    if (q.type === 'fill-blank') {
      return (state.session?.blankAnswers || []).join(', ');
    }
    if (q.type === 'explain') {
      const idx = state.session?.selectedExplainIdx;
      return typeof idx === 'number' && q.options[idx] ? q.options[idx] : '';
    }
    return '';
  }

  function closeSandboxModal() {
    el.sandboxModal.hidden = true;
  }

  async function openProfileModal() {
    el.profileUsernameInput.value = state.username;
    el.profileErrorText.hidden = true;
    el.profileErrorText.textContent = '';
    el.existingLearnersMount.innerHTML = '';
    el.profileModal.hidden = false;
    el.profileUsernameInput.focus();

    if (state.backendOnline && api) {
      try {
        const learners = await api.fetchLearners();
        if (Array.isArray(learners) && learners.length > 0) {
          el.existingLearnersMount.innerHTML = learners
            .map(
              (l) => `
              <button
                type="button"
                class="btn btn-secondary btn-sm js-pick-learner"
                data-username="${escapeHtml(l.username)}"
              >
                ${escapeHtml(l.username)} (${l.mastered_count}/65)
              </button>
            `
            )
            .join('');
        }
      } catch (_err) {
        // Ignore non-critical learner list error
      }
    }
  }

  function closeProfileModal() {
    el.profileModal.hidden = true;
  }

  async function switchLearnerProfile(rawUsername) {
    const cleaned = String(rawUsername || '')
      .trim()
      .toLowerCase();
    if (!/^[a-z0-9_-]{1,40}$/.test(cleaned)) {
      el.profileErrorText.hidden = false;
      el.profileErrorText.textContent =
        'Use 1-40 characters: letters, numbers, hyphens (-), or underscores (_).';
      return;
    }

    if (state.backendOnline && api) {
      try {
        const data = await api.fetchProgress(cleaned);
        applyServerProgress(data);
        closeProfileModal();
        switchView('roadmap');
        renderRoadmap();
      } catch (err) {
        el.profileErrorText.hidden = false;
        el.profileErrorText.textContent = err.message || 'Could not load profile.';
      }
    } else {
      state.username = cleaned;
      saveUsername(cleaned);
      closeProfileModal();
      updateHeaderStats();
    }
  }

  function runSandboxCode() {
    const res = sandbox.runCode(el.sandboxTextarea.value);
    if (res.error) {
      el.sandboxConsoleOutput.classList.add('error');
      el.sandboxConsoleOutput.textContent = res.friendlyError || res.error;
    } else {
      el.sandboxConsoleOutput.classList.remove('error');
      el.sandboxConsoleOutput.textContent =
        res.output || '(Code ran cleanly with no console.log output)';
    }
  }

  // ===========================================================================
  // EVENT WIRING
  // ===========================================================================
  function startTopicById(topicId) {
    const topic = TOPICS.find((t) => t.id === topicId);
    if (!topic) return;
    const queue = engine.buildQuestionQueue(TOPICS, { topicId: topic.id });
    startSession({
      title: `Topic ${topic.number}: ${topic.title}`,
      topicId: topic.id,
      queue,
    });
  }

  function wireEvents() {
    el.brandHomeBtn.addEventListener('click', () => {
      switchView('roadmap');
      renderRoadmap();
    });

    el.backToRoadmapBtn.addEventListener('click', () => {
      switchView('roadmap');
      renderRoadmap();
    });

    el.tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        state.activeTab = target;
        el.tabButtons.forEach((b) => {
          const active = b.getAttribute('data-tab') === target;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        el.topicsTabPanel.classList.toggle('active', target === 'topics');
        el.modesTabPanel.classList.toggle('active', target === 'modes');
        el.reviewTabPanel.classList.toggle('active', target === 'review');
        el.historyTabPanel.classList.toggle('active', target === 'history');
        el.homeworkTabPanel.classList.toggle('active', target === 'homework');
      });
    });

    // Delegated clicks inside roadmap
    el.topicsGrid.addEventListener('click', (e) => {
      const notesBtn = e.target.closest('.js-open-notes');
      if (notesBtn) {
        openNotesModal(notesBtn.getAttribute('data-topic-id'));
        return;
      }
      const startBtn = e.target.closest('.js-start-topic');
      if (startBtn) {
        startTopicById(startBtn.getAttribute('data-topic-id'));
      }
    });

    el.modesGrid.addEventListener('click', (e) => {
      const modeBtn = e.target.closest('.js-start-mode');
      if (!modeBtn) return;
      const mode = modeBtn.getAttribute('data-mode');
      const typeMeta = engine.QUESTION_TYPES.find((t) => t.id === mode);
      const queue = engine.buildQuestionQueue(TOPICS, { type: mode });
      startSession({
        title: `${typeMeta ? typeMeta.label : mode} Practice`,
        topicId: null,
        queue,
      });
    });

    el.reviewContainer.addEventListener('click', (e) => {
      const singleBtn = e.target.closest('.js-practice-single');
      if (!singleBtn) return;
      const qid = singleBtn.getAttribute('data-qid');
      const queue = engine.buildQuestionQueue(TOPICS, { questionIds: [qid] });
      startSession({
        title: 'Mistake Review',
        topicId: null,
        queue,
      });
    });

    // Arena controls
    el.arenaNotesBtn.addEventListener('click', () => {
      const q = currentQuestion();
      if (q) openNotesModal(q.topicId);
    });

    el.arenaHintBtn.addEventListener('click', () => {
      const q = currentQuestion();
      if (!q || !state.session) return;
      state.session.hintOpen = !state.session.hintOpen;
      el.hintBanner.hidden = !state.session.hintOpen;
      el.hintBanner.textContent = `Hint: ${q.hint}`;
      el.arenaHintBtn.textContent = state.session.hintOpen ? 'Hide Hint' : 'Show Hint';
    });

    // Notes Modal
    el.closeNotesModalBtn.addEventListener('click', closeNotesModal);
    el.notesModal.addEventListener('click', (e) => {
      if (e.target === el.notesModal) closeNotesModal();
    });
    el.tryNotesInSandboxBtn.addEventListener('click', () => {
      const topic = TOPICS.find((t) => t.id === state.notesTopicId);
      closeNotesModal();
      openSandboxModal(topic ? topic.cheatSheet.exampleCode : undefined);
    });
    el.startTopicFromNotesBtn.addEventListener('click', () => {
      const topicId = state.notesTopicId;
      closeNotesModal();
      if (topicId) startTopicById(topicId);
    });

    // Sandbox Modal
    el.openSandboxBtn.addEventListener('click', () => openSandboxModal());
    el.closeSandboxModalBtn.addEventListener('click', closeSandboxModal);
    el.sandboxModal.addEventListener('click', (e) => {
      if (e.target === el.sandboxModal) closeSandboxModal();
    });
    el.clearSandboxBtn.addEventListener('click', () => {
      el.sandboxTextarea.value = '';
      updateLineNumbers(el.sandboxTextarea, el.sandboxLineNumbers);
      el.sandboxConsoleOutput.classList.remove('error');
      el.sandboxConsoleOutput.textContent = 'Cleared.';
    });
    el.runSandboxBtn.addEventListener('click', runSandboxCode);
    enhanceCodeTextarea(el.sandboxTextarea, el.sandboxLineNumbers, runSandboxCode);

    // Profile Switcher Modal
    el.learnerProfileBtn.addEventListener('click', openProfileModal);
    el.closeProfileModalBtn.addEventListener('click', closeProfileModal);
    el.profileModal.addEventListener('click', (e) => {
      if (e.target === el.profileModal) closeProfileModal();
    });
    el.profileSwitchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      switchLearnerProfile(el.profileUsernameInput.value);
    });
    el.existingLearnersMount.addEventListener('click', (e) => {
      const pickBtn = e.target.closest('.js-pick-learner');
      if (pickBtn) {
        switchLearnerProfile(pickBtn.getAttribute('data-username'));
      }
    });

    // Reset Progress
    el.resetProgressBtn.addEventListener('click', async () => {
      if (window.confirm('Reset all saved Quiz Master progress, streak, and saved code?')) {
        if (state.backendOnline && api) {
          try {
            const resetData = await api.resetProgress(state.username);
            applyServerProgress(resetData);
          } catch (_err) {
            state.progress = defaultProgress();
            saveProgress();
          }
        } else {
          state.progress = defaultProgress();
          saveProgress();
        }
        switchView('roadmap');
        renderRoadmap();
      }
    });

    // Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el.notesModal.hidden) closeNotesModal();
        if (!el.sandboxModal.hidden) closeSandboxModal();
        if (!el.profileModal.hidden) closeProfileModal();
      }
    });
  }

  // Boot
  wireEvents();
  renderRoadmap();
  initBackendSync();
})();
