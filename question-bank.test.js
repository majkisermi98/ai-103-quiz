const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createQuestionBank } = require('./question-bank');
const { attachImageChoices, reviewedImageChoices } = require('./image-question-options');
const { answerKey } = require('./public/grading');

function question(id, source) {
  return { id, source, text: 'Example', choices: [], images: [], answer: '', answerImages: [] };
}

test('merges questions across clients and persists them without duplicates', () => {
  let data;
  const store = { load: () => data, save: (value) => { data = structuredClone(value); } };
  const bank = createQuestionBank(store);
  const exam = question('qqq1', 'https://www.examtopics.com/exams/microsoft/ai-103/view/');
  const duplicate = question('discussion-1', 'https://www.examtopics.com/discussions/microsoft/view/1-exam-ai-103-topic-1-question-1-discussion/');
  const second = question('discussion-2', 'https://www.examtopics.com/discussions/microsoft/view/2-exam-ai-103-topic-1-question-2-discussion/');
  bank.add([exam]);
  bank.add([duplicate, second]);
  assert.deepEqual(bank.list().map((item) => item.id), ['qqq1', 'discussion-2']);
  assert.deepEqual(createQuestionBank(store).list().map((item) => item.id), ['qqq1', 'discussion-2']);
});

test('rejects invalid batches without modifying the bank', () => {
  let saves = 0;
  const bank = createQuestionBank({ load: () => null, save: () => { saves += 1; } });
  const invalid = question('invalid', 'javascript:alert(1)');
  assert.throws(() => bank.add([invalid]), /Invalid question data/);
  assert.equal(bank.list().length, 0);
  assert.equal(saves, 0);
});

test('classifies existing and new questions and preserves manual corrections', () => {
  let data = { version: 1, questions: [{ ...question('qqq1', 'https://www.examtopics.com/exams/microsoft/ai-103/view/'), text: 'Use document intelligence and OCR for field extraction.' }] };
  const store = { load: () => data, save: (value) => { data = structuredClone(value); } };
  const bank = createQuestionBank(store);
  assert.equal(bank.list()[0].section, 'extraction');
  assert.equal(data.questions[0].sectionSource, 'automatic');
  bank.setSection(bank.list()[0], 'vision');
  assert.equal(createQuestionBank(store).list()[0].section, 'vision');
  assert.equal(createQuestionBank(store).list()[0].sectionSource, 'manual');
  assert.throws(() => bank.setSection(bank.list()[0], 'not-a-section'), /Invalid/);
});

test('saves a correction when a client has the alternate source for the same question', () => {
  let data;
  const store = { load: () => data, save: (value) => { data = structuredClone(value); } };
  const bank = createQuestionBank(store);
  const discussion = question('discussion-1', 'https://www.examtopics.com/discussions/microsoft/view/1-exam-ai-103-topic-1-question-1-discussion/');
  const exam = question('qqq1', 'https://www.examtopics.com/exams/microsoft/ai-103/view/');
  bank.add([discussion]);
  bank.setSection(exam, 'language');
  assert.equal(bank.list()[0].section, 'language');
  assert.equal(bank.list()[0].sectionSource, 'manual');
});

test('enriches a matching question with a later solution image and discussion without changing its identity', () => {
  let data;
  const store = { load: () => data, save: (value) => { data = structuredClone(value); } };
  const bank = createQuestionBank(store);
  const discussion = { ...question('discussion-1', 'https://www.examtopics.com/discussions/microsoft/view/1-exam-ai-103-topic-1-question-1-discussion/'), text: 'Which service processes the supplied document?' };
  const exam = { ...question('qqq1', 'https://www.examtopics.com/exams/microsoft/ai-103/view/'), text: 'Which service processes the supplied document?', answerImages: ['https://img.examtopics.com/solution.png'], discussionComments: [{ text: 'An explanation', selected: '', images: [] }] };
  bank.add([discussion]);
  bank.setSection(discussion, 'vision');
  bank.add([exam]);
  assert.equal(bank.list()[0].id, 'discussion-1');
  assert.equal(bank.list()[0].section, 'vision');
  assert.deepEqual(bank.list()[0].answerImages, ['https://img.examtopics.com/solution.png']);
  assert.equal(bank.list()[0].discussionComments[0].text, 'An explanation');
  assert.deepEqual(createQuestionBank(store).list()[0].answerImages, ['https://img.examtopics.com/solution.png']);
});

test('does not attach answers from different questions with colliding identifiers', () => {
  const bank = createQuestionBank({ load: () => null, save: () => {} });
  const existing = { ...question('qqq1', 'https://www.examtopics.com/exams/microsoft/ai-103/view/'), text: 'First question has a different scenario.' };
  const incoming = { ...question('qqq1', 'https://www.examtopics.com/exams/microsoft/ai-103/view/'), text: 'Second question has a different scenario.', answerImages: ['https://img.examtopics.com/other.png'] };
  bank.add([existing]);
  bank.add([incoming]);
  assert.deepEqual(bank.list()[0].answerImages, []);
});

test('enriches image-only questions when the exact source identity matches', () => {
  const bank = createQuestionBank({ load: () => null, save: () => {} });
  const existing = { ...question('qqq1', 'https://www.examtopics.com/exams/microsoft/ai-103/view/'), text: '' };
  bank.add([existing]);
  bank.add([{ ...existing, answerImages: ['https://img.examtopics.com/solution.png'] }]);
  assert.deepEqual(bank.list()[0].answerImages, ['https://img.examtopics.com/solution.png']);
});

test('preserves reviewed answers and visual choices when a discussion merges into an exam question', () => {
  const reviewed = require('./docs/questions.json').questions.find((item) => item.id === 'discussion-436151');
  const existing = {
    ...reviewed,
    id: 'qqq169',
    source: 'https://www.examtopics.com/exams/microsoft/ai-103/view/',
    answer: 'Community selections (unverified): A (2)',
    answerSource: 'community',
  };
  delete existing.research;
  delete existing.imageChoices;
  delete existing.imageChoicesGradeable;

  const bank = createQuestionBank({ load: () => null, save: () => {} });
  bank.add([existing]);
  bank.add([reviewed]);

  assert.equal(bank.list().length, 1);
  assert.equal(bank.list()[0].answerSource, 'manual');
  assert.equal(bank.list()[0].research.origin, 'microsoft-learn-review');
  assert.equal(bank.list()[0].imageChoices.length, 6);
});

test('attaches reviewed selectable choices to every current image-based question', () => {
  const questions = require('./docs/questions.json').questions;
  const imageQuestions = questions.filter((item) => Object.hasOwn(reviewedImageChoices, item.id));
  assert.equal(imageQuestions.length, 58);
  for (const question of imageQuestions) {
    const converted = attachImageChoices(question);
    assert.ok(converted.imageChoices?.length, `${question.id} should expose image-derived options`);
    if (reviewedImageChoices[question.id].gradeable !== false) {
      assert.ok(converted.imageChoices.some((choice) => choice.correct), `${question.id} should have a reviewed key`);
      assert.ok(answerKey(converted), `${question.id} should be gradeable`);
    } else {
      assert.equal(answerKey(converted), null, `${question.id} should remain review-only`);
    }
  }
});