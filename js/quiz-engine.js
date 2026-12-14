/* global module, require */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const sandbox = require('./sandbox.js');
    module.exports = factory(sandbox);
  } else {
    root.QuizMasterEngine = factory(root.QuizMasterSandbox);
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (sandbox) {
  'use strict';

  const QUESTION_TYPES = [
    {
      id: 'predict',
      label: 'Predict the Output',
      shortLabel: 'Predict',
      description: 'Read the code carefully and predict what console.log prints.',
    },
    {
      id: 'find-error',
      label: 'Find the Error',
      shortLabel: 'Find Error',
      description: 'Spot the bug in the code and fix it so it runs properly.',
    },
    {
      id: 'fill-blank',
      label: 'Fill in the Blanks',
      shortLabel: 'Fill Blanks',
      description: 'Choose the right option(s) to complete the missing code.',
    },
    {
      id: 'write-code',
      label: 'Write Your Own Code',
      shortLabel: 'Write Code',
      description: 'Read the problem description and write working JS code.',
    },
    {
      id: 'explain',
      label: 'Explain the Code',
      shortLabel: 'Explain',
      description: 'Understand how and why the code produces its result.',
    },
  ];

  /**
   * Normalizes multi-line console output for fair beginner comparison.
   * @param {string} text
   * @returns {string}
   */
  function normalizeOutput(text) {
    return String(text || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.trim())
      .join('\n')
      .trim();
  }

  /**
   * Evaluates a user's answer for any of the 5 question types.
   * @param {object} question
   * @param {*} submission
   * @returns {object}
   */
  function validateAnswer(question, submission) {
    if (!question || !question.type) {
      return { correct: false, wrongReason: 'Invalid question.', explanation: '' };
    }

    if (question.type === 'predict') {
      const rawAnswer = typeof submission === 'string' ? submission : '';
      const normalizedUser = normalizeOutput(rawAnswer);
      const expected = normalizeOutput(question.expectedOutput);
      const acceptedList = [expected].concat((question.acceptedOutputs || []).map(normalizeOutput));

      if (!normalizedUser) {
        return {
          correct: false,
          empty: true,
          wrongReason: 'Please type your predicted output before checking.',
          expectedOutput: expected,
          explanation: question.explanation,
        };
      }

      const correct = acceptedList.includes(normalizedUser);
      return {
        correct,
        userOutput: normalizedUser,
        expectedOutput: expected,
        wrongReason: correct
          ? ''
          : `You predicted "${normalizedUser}", but JavaScript actually outputs "${expected}".`,
        explanation: question.explanation,
      };
    }

    if (question.type === 'find-error') {
      const code = typeof submission === 'string' ? submission : '';
      if (!code.trim()) {
        return {
          correct: false,
          empty: true,
          wrongReason: 'The editor is empty. Fix the buggy code and try again.',
          explanation: question.explanation,
          sampleSolution: question.sampleSolution,
        };
      }

      const result = sandbox.runCode(code, { testCases: question.testCases });
      if (result.error) {
        return {
          correct: false,
          output: result.output,
          testResults: result.testResults,
          wrongReason: result.friendlyError || result.error,
          explanation: question.explanation,
          sampleSolution: question.sampleSolution,
        };
      }

      if (!result.ok) {
        const failed = result.testResults.find((t) => !t.passed);
        return {
          correct: false,
          output: result.output,
          testResults: result.testResults,
          wrongReason: failed
            ? `${failed.description}: expected ${failed.expected}, but got ${failed.actual}.`
            : 'The code ran, but it did not produce the expected result yet.',
          explanation: question.explanation,
          sampleSolution: question.sampleSolution,
        };
      }

      return {
        correct: true,
        output: result.output,
        testResults: result.testResults,
        wrongReason: '',
        explanation: question.explanation,
        sampleSolution: question.sampleSolution,
      };
    }

    if (question.type === 'fill-blank') {
      const chosen = Array.isArray(submission) ? submission : [];
      const expected = question.correctAnswers || [];

      if (
        chosen.length !== expected.length ||
        chosen.some((val) => val === null || val === undefined || val === '')
      ) {
        return {
          correct: false,
          empty: true,
          wrongReason: 'Please fill in all blanks by picking options below.',
          explanation: question.explanation,
        };
      }

      const correct = expected.every((ans, idx) => chosen[idx] === ans);
      let specificNote = '';
      if (!correct && question.optionFeedback) {
        const wrongPicked = chosen.find((val, idx) => val !== expected[idx]);
        if (wrongPicked && question.optionFeedback[wrongPicked]) {
          specificNote = question.optionFeedback[wrongPicked];
        }
      }

      return {
        correct,
        chosen,
        expected,
        wrongReason: correct
          ? ''
          : specificNote ||
            `You selected [${chosen.join(', ')}], but the correct answer is [${expected.join(', ')}].`,
        explanation: question.explanation,
      };
    }

    if (question.type === 'write-code') {
      const code = typeof submission === 'string' ? submission : '';
      if (!code.trim()) {
        return {
          correct: false,
          empty: true,
          output: '',
          testResults: [],
          wrongReason: 'Write your JavaScript code in the editor first.',
          explanation: question.explanation,
          sampleSolution: question.sampleSolution,
        };
      }

      const result = sandbox.runCode(code, { testCases: question.testCases });
      if (result.error) {
        return {
          correct: false,
          output: result.output,
          testResults: result.testResults,
          wrongReason: result.friendlyError || result.error,
          explanation: question.explanation,
          sampleSolution: question.sampleSolution,
        };
      }

      if (!result.ok) {
        const failed = result.testResults.find((t) => !t.passed);
        return {
          correct: false,
          output: result.output,
          testResults: result.testResults,
          wrongReason: failed
            ? `Test failed — ${failed.description} (Expected: ${failed.expected}, Got: ${failed.actual}).`
            : 'Some test cases did not pass yet. Check the requirements on the left!',
          explanation: question.explanation,
          sampleSolution: question.sampleSolution,
        };
      }

      return {
        correct: true,
        output: result.output,
        testResults: result.testResults,
        wrongReason: '',
        explanation: question.explanation,
        sampleSolution: question.sampleSolution,
      };
    }

    if (question.type === 'explain') {
      const payload = submission && typeof submission === 'object' ? submission : {};
      const selectedIndex = typeof payload.selectedIndex === 'number' ? payload.selectedIndex : -1;
      const ownWords = String(payload.ownWords || '').trim();

      if (selectedIndex < 0) {
        return {
          correct: false,
          empty: true,
          wrongReason: 'Please choose the best explanation option below.',
          explanation: question.explanation,
        };
      }

      const correct = selectedIndex === question.correctIndex;
      const matchedConcepts = (question.keyConcepts || []).filter((kw) =>
        ownWords.toLowerCase().includes(kw.toLowerCase())
      );

      let wrongReason = '';
      if (!correct) {
        const chosenText = question.options[selectedIndex] || '';
        wrongReason = `Not quite — "${chosenText}" does not match how JavaScript executes this snippet.`;
      }

      return {
        correct,
        selectedIndex,
        correctIndex: question.correctIndex,
        matchedConcepts,
        wrongReason,
        explanation: question.explanation,
      };
    }

    return {
      correct: false,
      wrongReason: `Unsupported question type: ${question.type}`,
      explanation: '',
    };
  }

  /**
   * Builds a flat list of questions across topics filtered by topicId, type, or IDs.
   * @param {Array<object>} topics
   * @param {{ topicId?: string, type?: string, questionIds?: Array<string> }} filter
   */
  function buildQuestionQueue(topics, filter) {
    const opts = filter || {};
    const queue = [];

    for (const topic of topics || []) {
      if (opts.topicId && topic.id !== opts.topicId) continue;
      for (const q of topic.questions || []) {
        if (opts.type && q.type !== opts.type) continue;
        if (Array.isArray(opts.questionIds) && !opts.questionIds.includes(q.id)) {
          continue;
        }
        queue.push({
          ...q,
          topicId: topic.id,
          topicNumber: topic.number,
          topicTitle: topic.title,
        });
      }
    }

    return queue;
  }

  return {
    QUESTION_TYPES,
    normalizeOutput,
    validateAnswer,
    buildQuestionQueue,
  };
});
