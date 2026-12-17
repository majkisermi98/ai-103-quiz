const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parsePage } = require('./parser');

test('preserves multiple-choice metadata and image answers', () => {
  const html = `<div class="exam-question-card" id="qqq1"><div class="question-body">
    <p class="card-text">Sample question<img src="/question.png"></p>
    <ul><li class="multi-choice-item" data-correct123><span class="multi-choice-letter" data-choice-letter="A">A.</span>First</li>
    <li class="multi-choice-item"><span class="multi-choice-letter" data-choice-letter="B">B.</span>Second</li></ul>
    <div class="question-answer">Solution<img src="/answer.png"></div></div></div>`;
  const questions = parsePage(html, 'https://example.com/view/');
  assert.equal(questions.length, 1);
  assert.equal(questions[0].text, 'Sample question');
  assert.deepEqual(questions[0].images, ['https://example.com/question.png']);
  assert.deepEqual(questions[0].choices.map((choice) => choice.correct), [true, false]);
  assert.deepEqual(questions[0].answerImages, ['https://example.com/answer.png']);
});

test('ignores pages without question cards', () => {
  assert.deepEqual(parsePage('<p>Access denied</p>', 'https://example.com/'), []);
});

test('preserves lazy-loaded solution images without treating placeholders as URLs', () => {
  const html = `<div class="exam-question-card"><div class="question-body"><p class="card-text">Example</p>
    <div class="question-answer"><img src="/placeholder.png" data-src="/solution.png"></div></div></div>`;
  assert.deepEqual(parsePage(html, 'https://example.com/view/')[0].answerImages, ['https://example.com/solution.png']);
});