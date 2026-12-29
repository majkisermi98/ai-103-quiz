const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createBalancedExam } = require('./exam-mode');

const sections = ['', 'planning', 'generative', 'vision', 'language', 'extraction'].map((value) => ({ value }));
const bank = sections.flatMap((section) => Array.from({ length: 12 }, (_, index) => ({
  id: `${section.value || 'unclassified'}-${index}`,
  section: section.value,
})));

test('creates a shuffled 50-question exam with even coverage across all six areas', () => {
  const exam = createBalancedExam(bank, sections);
  const counts = Object.fromEntries(sections.map((section) => [section.value, exam.questions.filter((question) => (question.section || '') === section.value).length]));
  assert.equal(exam.questions.length, 50);
  assert.equal(new Set(exam.questions.map((question) => question.id)).size, 50);
  assert.deepEqual(Object.values(counts).sort(), [8, 8, 8, 8, 9, 9]);
  assert.deepEqual(counts, exam.quotas);
});

test('rejects banks that cannot provide minimum coverage to every skill area', () => {
  const insufficient = bank.filter((question) => question.section !== 'vision' || Number(question.id.slice(question.id.lastIndexOf('-') + 1)) < 7);
  assert.throws(() => createBalancedExam(insufficient, sections), /at least eight questions/);
});

test('supports two random extra slots when only two areas have room for them', () => {
  const limited = sections.flatMap((section, sectionIndex) => Array.from({ length: sectionIndex < 2 ? 9 : 8 }, (_, index) => ({
    id: `${section.value || 'unclassified'}-${index}`,
    section: section.value,
  })));
  assert.equal(createBalancedExam(limited, sections).questions.length, 50);
});

test('draws a different balanced set when the previous set repeats and alternatives exist', () => {
  const previous = createBalancedExam(bank, sections, () => 0.25);
  const next = createBalancedExam(bank, sections, () => 0.25, new Set(previous.questions.map((question) => question.id)));
  assert.equal(next.questions.length, 50);
  assert.equal(new Set(next.questions.map((question) => question.id)).size, 50);
  assert.ok(next.questions.some((question) => !previous.questions.some((oldQuestion) => oldQuestion.id === question.id)));
  assert.deepEqual(Object.values(next.quotas).sort(), [8, 8, 8, 8, 9, 9]);
});