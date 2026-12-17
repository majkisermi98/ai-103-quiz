const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseListing, parseDiscussion } = require('./discussion-parser');

test('finds only AI-103 discussion links and the page count', () => {
  const html = `<div class="discussion-list-page-indicator"><strong>1</strong><strong>12</strong></div>
    <a href="/discussions/microsoft/view/123-exam-ai-103-topic-1-question-2-discussion/">Question</a>
    <a href="/discussions/microsoft/view/456-exam-ai-102-topic-1-question-2-discussion/">Other</a>`;
  const result = parseListing(html);
  assert.equal(result.pages, 12);
  assert.deepEqual(result.links, ['https://www.examtopics.com/discussions/microsoft/view/123-exam-ai-103-topic-1-question-2-discussion/']);
});

test('preserves choices, images, and unverified community selections', () => {
  const html = `<div class="question-body"><p class="card-text">Sample question<br><img src="/image.png"><br>A. First<br>B. Second</p></div>
    <div class="comment-container"><div class="comment-body"><div class="badge"><strong>B</strong></div></div></div>`;
  const result = parseDiscussion(html, 'https://www.examtopics.com/discussions/microsoft/view/123-exam-ai-103-topic-1-question-2-discussion/');
  assert.equal(result.text, 'Sample question');
  assert.deepEqual(result.images, ['https://www.examtopics.com/image.png']);
  assert.deepEqual(result.choices.map((choice) => choice.letter), ['A', 'B']);
  assert.ok(result.choices.every((choice) => !choice.correct));
  assert.equal(result.answer, 'Community selections (unverified): B (1)');
});

test('does not turn a single lettered fragment into answer choices', () => {
  const result = parseDiscussion('<div class="question-body"><p class="card-text">Prompt<br>A. Single item</p></div>', 'https://www.examtopics.com/example');
  assert.equal(result.choices.length, 0);
  assert.match(result.text, /Single item/);
});

test('extracts solution images separately from question and comment images', () => {
  const html = `<div class="question-body"><p class="card-text">Question<img src="/question.png"></p></div>
    <div class="question-answer"><img data-src="/solution.png"></div>
    <div class="comment-container"><div class="comment-body"><div class="badge"><strong>B</strong></div><div class="comment-content">Community explanation<br><img src="/community.png"></div></div></div>`;
  const result = parseDiscussion(html, 'https://www.examtopics.com/example');
  assert.deepEqual(result.images, ['https://www.examtopics.com/question.png']);
  assert.deepEqual(result.answerImages, ['https://www.examtopics.com/solution.png']);
  assert.deepEqual(result.discussionComments, [{ text: 'Community explanation', selected: 'B', images: ['https://www.examtopics.com/community.png'] }]);
});

test('preserves explicit suggested answers and structured community vote counts', () => {
  const html = `<div class="question-body"><p class="card-text">Sample question<br>A. First<br>B. Second<br>C. Third</p></div>
    <span class="correct-answer">B, C</span>
    <div class="voted-answers-tally"><script type="application/json">[{"voted_answers":"A","vote_count":8},{"voted_answers":"BC","vote_count":2}]</script></div>`;
  const result = parseDiscussion(html, 'https://www.examtopics.com/discussions/microsoft/view/123-exam-ai-103-topic-1-question-2-discussion/');
  assert.deepEqual(result.choices.filter((choice) => choice.correct).map((choice) => choice.letter), ['B', 'C']);
  assert.equal(result.answer, 'B, C\nCommunity selections (unverified): A (8), BC (2)');
});

test('does not mark malformed or unavailable suggested choices', () => {
  const html = '<div class="question-body"><p class="card-text">Sample<br>A. First<br>B. Second</p></div><span class="correct-answer">Answer: C</span>';
  const result = parseDiscussion(html, 'https://www.examtopics.com/example');
  assert.ok(result.choices.every((choice) => !choice.correct));
});

test('preserves images inside a correct-answer element', () => {
  const html = '<div class="question-body"><p class="card-text">Question</p></div><div class="correct-answer"><img src="/solution.png"></div>';
  const result = parseDiscussion(html, 'https://www.examtopics.com/example');
  assert.deepEqual(result.answerImages, ['https://www.examtopics.com/solution.png']);
  assert.equal(result.answerSource, 'examtopics');
});