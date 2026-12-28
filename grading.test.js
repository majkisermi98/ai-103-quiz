const { test } = require('node:test');
const assert = require('node:assert/strict');
const { answerKey, gradeSelection, estimateSkillScore } = require('./public/grading');

test('grades against source-marked answers, even when community votes differ', () => {
  const question = { choices: [{ letter: 'A', correct: false }, { letter: 'B', correct: true }], answer: 'Community selections (unverified): A (3)' };
  const key = answerKey(question);
  assert.deepEqual(key, { letters: ['B'], source: 'site' });
  assert.equal(gradeSelection(key, ['B']), true);
  assert.equal(gradeSelection(key, ['A']), false);
});

test('grades multiple selections against the most common visible community vote', () => {
  const question = { choices: [{ letter: 'A' }, { letter: 'B' }, { letter: 'C' }], answer: 'Community selections (unverified): BC (3), A (1)' };
  const key = answerKey(question);
  assert.deepEqual(key, { letters: ['B', 'C'], source: 'community' });
  assert.equal(gradeSelection(key, ['C', 'B']), true);
  assert.equal(gradeSelection(key, ['B']), false);
});

test('grades a Microsoft Learn manual multi-select answer', () => {
  const question = {
    choices: [{ letter: 'A' }, { letter: 'B' }, { letter: 'C' }, { letter: 'D' }],
    answer: 'Microsoft Learn manual answer: A,D',
  };
  const key = answerKey(question);
  assert.deepEqual(key, { letters: ['A', 'D'], source: 'manual' });
  assert.equal(gradeSelection(key, ['D', 'A']), true);
  assert.equal(gradeSelection(key, ['A']), false);
});

test('grades OCR-derived image choices from their reviewed correct flags', () => {
  const question = {
    choices: [],
    imageChoices: [
      { letter: 'A', text: 'Tool choice: auto', correct: false },
      { letter: 'B', text: 'Tool choice: required', correct: true },
      { letter: 'C', text: 'Authentication: isolated identity', correct: true },
    ],
  };
  const key = answerKey(question);
  assert.deepEqual(key, { letters: ['B', 'C'], source: 'image-review' });
  assert.equal(gradeSelection(key, ['C', 'B']), true);
  assert.equal(gradeSelection(key, ['B']), false);
});

test('does not grade ties, missing votes, invalid choices or empty selections', () => {
  const choices = [{ letter: 'A' }, { letter: 'B' }];
  assert.equal(answerKey({ choices, answer: 'Community selections (unverified): A (1), B (1)' }), null);
  assert.equal(answerKey({ choices, answer: '' }), null);
  assert.equal(answerKey({ choices, answer: 'Community selections (unverified): C (1)' }), null);
  assert.equal(gradeSelection({ letters: ['A'] }, []), null);
});

test('estimates exam score by official skill-area weights and includes unclassified gradable questions', () => {
  const questions = [
    { id: 'plan', section: 'planning', choices: [{ letter: 'A', correct: true }, { letter: 'B', correct: false }] },
    { id: 'gen', section: 'generative', choices: [{ letter: 'A', correct: false }, { letter: 'B', correct: true }] },
    { id: 'vision', section: 'vision', choices: [], answer: '' },
    { id: 'unclassified', section: null, choices: [{ letter: 'A', correct: true }] },
  ];
  const results = {
    plan: { selected: ['A'] },
    gen: { selected: ['A'] },
    vision: { selected: [] },
    unclassified: { selected: ['A'] },
  };

  const estimate = estimateSkillScore(questions, results);

  assert.equal(estimate.scoredQuestions, 3);
  assert.equal(estimate.correctAnswers, 2);
  assert.equal(estimate.includedAreas, 2);
  assert.equal(estimate.unclassifiedQuestions, 1);
  assert.equal(estimate.score, ((27.5 / 60) * 2 + 1) / 3);
});

test('a later skill classification moves an answer into the weighted skill-area score', () => {
  const questions = [
    { id: 'plan', section: 'planning', choices: [{ letter: 'A', correct: true }, { letter: 'B', correct: false }] },
    { id: 'gen', section: 'generative', choices: [{ letter: 'A', correct: false }, { letter: 'B', correct: true }] },
    { id: 'vision', section: null, choices: [{ letter: 'A', correct: true }] },
  ];
  const results = {
    plan: { selected: ['A'] },
    gen: { selected: ['A'] },
    vision: { selected: ['A'] },
  };

  const unclassifiedEstimate = estimateSkillScore(questions, results);
  questions[2].section = 'vision';
  const classifiedEstimate = estimateSkillScore(questions, results);

  assert.equal(unclassifiedEstimate.scoredQuestions, 3);
  assert.equal(unclassifiedEstimate.unclassifiedQuestions, 1);
  assert.equal(classifiedEstimate.scoredQuestions, 3);
  assert.equal(classifiedEstimate.unclassifiedQuestions, 0);
  assert.equal(classifiedEstimate.includedAreas, 3);
  assert.notEqual(unclassifiedEstimate.score, classifiedEstimate.score);
});

test('returns no estimate when no scored answers are gradable', () => {
  const questions = [{ id: 'image', section: 'vision', choices: [], answer: '' }];
  assert.deepEqual(estimateSkillScore(questions, { image: { selected: [] } }), {
    score: null,
    scoredQuestions: 0,
    correctAnswers: 0,
    includedAreas: 0,
    unclassifiedQuestions: 0,
  });
});