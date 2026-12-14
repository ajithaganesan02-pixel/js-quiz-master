'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const highlighter = require('../js/highlighter.js');
const sandbox = require('../js/sandbox.js');
const engine = require('../js/quiz-engine.js');
const part1 = require('../js/topics-part1.js');
const part2 = require('../js/topics-part2.js');
const homework = require('../js/homework-data.js');

const ALL_TOPICS = [...part1, ...part2];
const EXPECTED_TYPES = ['predict', 'find-error', 'fill-blank', 'write-code', 'explain'];

test('Curriculum covers all 13 topics in order with all 5 question types', () => {
  assert.equal(ALL_TOPICS.length, 13, 'Must have exactly 13 topics');

  const seenIds = new Set();
  ALL_TOPICS.forEach((topic, idx) => {
    assert.equal(topic.number, idx + 1, `Topic number mismatch at index ${idx}`);
    assert.ok(topic.cheatSheet && topic.cheatSheet.exampleCode, `Topic ${topic.number} missing cheatSheet`);
    assert.equal(topic.questions.length, 5, `Topic ${topic.number} must have 5 questions`);

    const types = topic.questions.map((q) => q.type);
    assert.deepEqual(types, EXPECTED_TYPES, `Topic ${topic.number} must cover all 5 question types in order`);

    topic.questions.forEach((q) => {
      assert.ok(!seenIds.has(q.id), `Duplicate question ID: ${q.id}`);
      seenIds.add(q.id);
      assert.ok(q.explanation && q.explanation.length > 10, `Missing explanation for ${q.id}`);
      assert.ok(q.hint && q.hint.length > 5, `Missing hint for ${q.id}`);
    });
  });

  assert.equal(seenIds.size, 65, 'Total questions must be 65');
});

test('All 13 cheatSheet example snippets execute without errors', () => {
  for (const topic of ALL_TOPICS) {
    const res = sandbox.runCode(topic.cheatSheet.exampleCode);
    assert.equal(res.error, null, `Cheat sheet example failed in Topic ${topic.number}: ${res.error}`);
  }
});

test('All 13 Predict the Output questions match real sandbox execution and reject wrong answers', () => {
  const predictQuestions = engine.buildQuestionQueue(ALL_TOPICS, { type: 'predict' });
  assert.equal(predictQuestions.length, 13);

  for (const q of predictQuestions) {
    const runRes = sandbox.runCode(q.code);
    assert.equal(runRes.error, null, `${q.id} code failed to run: ${runRes.error}`);
    assert.equal(
      engine.normalizeOutput(runRes.output),
      engine.normalizeOutput(q.expectedOutput),
      `${q.id} expectedOutput mismatch`
    );

    const passCheck = engine.validateAnswer(q, q.expectedOutput);
    assert.equal(passCheck.correct, true, `${q.id} should pass with expectedOutput`);

    const failCheck = engine.validateAnswer(q, '__WRONG_OUTPUT__');
    assert.equal(failCheck.correct, false, `${q.id} should fail with wrong answer`);
    assert.ok(failCheck.wrongReason.length > 0);
    assert.ok(failCheck.explanation.length > 0);
  }
});

test('All 13 Find the Error questions fail with buggyCode and pass with sampleSolution', () => {
  const errorQuestions = engine.buildQuestionQueue(ALL_TOPICS, { type: 'find-error' });
  assert.equal(errorQuestions.length, 13);

  for (const q of errorQuestions) {
    const buggyRes = engine.validateAnswer(q, q.buggyCode);
    assert.equal(buggyRes.correct, false, `${q.id} buggyCode should NOT pass validation`);
    assert.ok(buggyRes.wrongReason.length > 0, `${q.id} must provide wrongReason for buggyCode`);

    const fixedRes = engine.validateAnswer(q, q.sampleSolution);
    assert.equal(fixedRes.correct, true, `${q.id} sampleSolution failed: ${fixedRes.wrongReason}`);
  }
});

test('All 13 Fill in the Blanks questions validate correctAnswers and reject wrong picks', () => {
  const blankQuestions = engine.buildQuestionQueue(ALL_TOPICS, { type: 'fill-blank' });
  assert.equal(blankQuestions.length, 13);

  for (const q of blankQuestions) {
    q.correctAnswers.forEach((ans, idx) => {
      assert.ok(q.codeTemplate.includes(`___${idx}___`), `${q.id} missing placeholder ___${idx}___`);
      assert.ok(q.options.includes(ans), `${q.id} options missing correct answer "${ans}"`);
    });

    const passRes = engine.validateAnswer(q, q.correctAnswers);
    assert.equal(passRes.correct, true, `${q.id} should pass with correctAnswers`);

    const wrongArr = q.correctAnswers.map((ans) => {
      return q.options.find((opt) => opt !== ans) || 'invalid';
    });
    const failRes = engine.validateAnswer(q, wrongArr);
    assert.equal(failRes.correct, false, `${q.id} should fail with wrong options`);
    assert.ok(failRes.wrongReason.length > 0);
  }
});

test('All 13 Write Your Own Code questions fail with starterCode and pass all tests with sampleSolution', () => {
  const writeQuestions = engine.buildQuestionQueue(ALL_TOPICS, { type: 'write-code' });
  assert.equal(writeQuestions.length, 13);

  for (const q of writeQuestions) {
    const starterRes = engine.validateAnswer(q, q.starterCode);
    assert.equal(starterRes.correct, false, `${q.id} starterCode should NOT pass`);

    const solutionRes = engine.validateAnswer(q, q.sampleSolution);
    assert.equal(solutionRes.correct, true, `${q.id} sampleSolution failed: ${solutionRes.wrongReason}`);
    assert.ok(solutionRes.testResults.length > 0, `${q.id} must run at least 1 test case`);
    assert.ok(solutionRes.testResults.every((t) => t.passed), `${q.id} every test case must pass`);
  }
});

test('All 13 Explain the Code questions validate reasoning and detect key concepts', () => {
  const explainQuestions = engine.buildQuestionQueue(ALL_TOPICS, { type: 'explain' });
  assert.equal(explainQuestions.length, 13);

  for (const q of explainQuestions) {
    assert.equal(q.options.length, 4, `${q.id} must have 4 options`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);

    const passRes = engine.validateAnswer(q, {
      selectedIndex: q.correctIndex,
      ownWords: (q.keyConcepts || []).join(' '),
    });
    assert.equal(passRes.correct, true, `${q.id} should pass with correctIndex`);
    assert.equal(passRes.matchedConcepts.length, (q.keyConcepts || []).length);

    const wrongIdx = (q.correctIndex + 1) % 4;
    const failRes = engine.validateAnswer(q, { selectedIndex: wrongIdx, ownWords: '' });
    assert.equal(failRes.correct, false, `${q.id} should fail with wrongIndex`);
    assert.ok(failRes.wrongReason.length > 0);
  }
});

test('Sandbox stops infinite loops safely and translates errors for beginners', () => {
  const whileRes = sandbox.runCode('while (true) { let x = 1; }');
  assert.equal(whileRes.ok, false);
  assert.match(whileRes.friendlyError, /Infinite loop detected/);

  const forRes = sandbox.runCode('for (let i = 0; i < 5; i--) { console.log(i); }');
  assert.equal(forRes.ok, false);
  assert.match(forRes.friendlyError, /Infinite loop detected/);

  const constRes = sandbox.runCode('const x = 1; x = 2;');
  assert.equal(constRes.ok, false);
  assert.match(constRes.friendlyError, /const/);
});

test('Highlighter escapes HTML safely and keeps blank placeholders intact', () => {
  const out = highlighter.highlightJS('let x = "<script>alert(1)</script>"; ___0___');
  assert.ok(!out.includes('<script>'));
  assert.ok(out.includes('&lt;script&gt;'));
  assert.ok(out.includes('___0___'));
});

test('Read-only real-time homework covers all 12 topics in English without spoilers', () => {
  assert.equal(homework.length, 24, 'Expected 24 homework problems (2 per topic for Topics 1-12)');
  const topicSet = new Set(homework.map((h) => h.topicNumber));
  assert.equal(topicSet.size, 12);
  for (let n = 1; n <= 12; n += 1) {
    assert.ok(topicSet.has(n), `Missing homework problems for Topic ${n}`);
  }
  for (const item of homework) {
    assert.ok(item.title && item.scenario && item.expectedOutput);
    assert.ok(Array.isArray(item.requirements) && item.requirements.length >= 2);
    assert.equal(item.sampleSolution, undefined, `${item.id} must remain read-only with no solution`);
  }
});
