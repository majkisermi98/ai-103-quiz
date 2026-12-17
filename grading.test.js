const { test } = require('node:test');
const assert = require('node:assert/strict');
const { answerKey, gradeSelection } = require('./public/grading');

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