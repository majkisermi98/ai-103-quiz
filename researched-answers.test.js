const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fingerprint, attachResearch } = require('./researched-answers');

test('attaches documented research only to the exact reviewed content', () => {
  const question = { id: 'example', text: 'Synthetic question', images: [], choices: [{ letter: 'A', text: 'First' }] };
  const catalog = { example: { fingerprint: fingerprint(question), explanation: 'Documented reasoning.', sources: [{ title: 'Microsoft Learn', url: 'https://learn.microsoft.com/example' }] } };
  const result = attachResearch(question, catalog);
  assert.equal(result.research.explanation, 'Documented reasoning.');
  assert.equal(result.research.origin, 'microsoft-learn-review');
  assert.equal(attachResearch(result, catalog), result);
  const changed = attachResearch({ ...result, choices: [{ letter: 'A', text: 'Changed' }] }, catalog);
  assert.equal(changed.research, undefined);
});

test('does not attach research to a different question identifier', () => {
  const question = { id: 'other', text: 'Synthetic question', images: [], choices: [] };
  const catalog = { example: { fingerprint: fingerprint(question), explanation: 'Not for this question.', sources: [] } };
  assert.equal(attachResearch(question, catalog).research, undefined);
});