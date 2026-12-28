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

test('does not grade ties, missing votes, invalid choices or empty selections', () => {
  const choices = [{ letter: 'A' }, { letter: 'B' }];
  assert.equal(answerKey({ choices, answer: 'Community selections (unverified): A (1), B (1)' }), null);
  assert.equal(answerKey({ choices, answer: '' }), null);
  assert.equal(answerKey({ choices, answer: 'Community selections (unverified): C (1)' }), null);
  assert.equal(gradeSelection({ letters: ['A'] }, []), null);
});

test('estimates exam score by official skill-area weights and excludes ungradable or unclassified questions', () => {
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

  assert.equal(estimate.scoredQuestions, 2);
  assert.equal(estimate.correctAnswers, 1);
  assert.equal(estimate.includedAreas, 2);
  assert.equal(estimate.score, 27.5 / 60);
});

test('returns no estimate when no scored answers belong to a measured skill area', () => {
  const questions = [{ id: 'image', section: 'vision', choices: [], answer: '' }];
  assert.deepEqual(estimateSkillScore(questions, { image: { selected: [] } }), {
    score: null,
    scoredQuestions: 0,
    correctAnswers: 0,
    includedAreas: 0,
  });
});