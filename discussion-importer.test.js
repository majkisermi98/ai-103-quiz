const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createDiscussionImporter, parseRetryAfter } = require('./discussion-importer');

test('parses Retry-After seconds and HTTP dates', () => {
  assert.equal(parseRetryAfter('60', 0), 60000);
  assert.equal(parseRetryAfter('Thu, 01 Jan 1970 01:00:00 GMT', 0), 3600000);
  assert.equal(parseRetryAfter('invalid', 0), 0);
  assert.equal(parseRetryAfter(undefined, 0), 0);
});

test('discovers and downloads available discussion questions', async () => {
  const listing = '<div class="discussion-list-page-indicator"><strong>1</strong><strong>1</strong></div><a href="/discussions/microsoft/view/123-exam-ai-103-topic-1-question-2-discussion/">Question</a>';
  const discussion = '<div class="question-body"><p class="card-text">Sample question<br>A. First<br>B. Second</p></div>';
  const importer = createDiscussionImporter(async (url) => url.includes('/view/') ? discussion : listing, async () => {});
  importer.start();
  while (importer.status().running) await new Promise((resolve) => setImmediate(resolve));
  const result = importer.status();
  assert.equal(result.phase, 'complete');
  assert.equal(result.found, 1);
  assert.equal(result.questions.length, 1);
});

test('stops cleanly on an access error', async () => {
  const importer = createDiscussionImporter(async () => { throw new Error('HTTP 403'); }, async () => {});
  importer.start();
  while (importer.status().running) await new Promise((resolve) => setImmediate(resolve));
  assert.equal(importer.status().phase, 'stopped');
  assert.equal(importer.status().issue, 'HTTP 403');
});

test('automatically resumes after the requested cooldown without losing the pending question', async () => {
  const listing = '<div class="discussion-list-page-indicator"><strong>1</strong><strong>1</strong></div><a href="/discussions/microsoft/view/123-exam-ai-103-topic-1-question-2-discussion/">Question</a>';
  const discussion = '<div class="question-body"><p class="card-text">Sample question</p></div>';
  let attempts = 0;
  let clock = 0;
  let retry;
  let retryDelay;
  const importer = createDiscussionImporter(async (url) => {
    if (!url.includes('/view/')) return listing;
    attempts += 1;
    if (attempts === 1) throw Object.assign(new Error('HTTP 429'), { statusCode: 429, retryAfterMs: 3600000 });
    return discussion;
  }, async () => {}, (callback, milliseconds) => { retry = callback; retryDelay = milliseconds; }, () => clock);
  importer.start();
  while (importer.status().phase !== 'waiting') await new Promise((resolve) => setImmediate(resolve));
  assert.equal(retryDelay, 3600000);
  assert.equal(importer.status().retryAt, 3600000);
  assert.equal(importer.start().phase, 'waiting');
  clock = 3600000;
  retry();
  while (importer.status().running) await new Promise((resolve) => setImmediate(resolve));
  assert.equal(importer.status().phase, 'complete');
  assert.equal(importer.status().questions.length, 1);
  assert.equal(importer.status().issue, '');
  assert.equal(attempts, 2);
});

test('restores a waiting checkpoint and continues after restart', async () => {
  const listing = '<div class="discussion-list-page-indicator"><strong>1</strong><strong>1</strong></div><a href="/discussions/microsoft/view/123-exam-ai-103-topic-1-question-2-discussion/">Question</a>';
  const discussion = '<div class="question-body"><p class="card-text">Sample question</p></div>';
  let saved;
  let clock = 0;
  let retry;
  const checkpoint = { load: () => saved, save: (value) => { saved = JSON.parse(JSON.stringify(value)); } };
  const first = createDiscussionImporter(async (url) => {
    if (!url.includes('/view/')) return listing;
    throw Object.assign(new Error('HTTP 429'), { statusCode: 429 });
  }, async () => {}, () => {}, () => clock, checkpoint);
  first.start();
  while (first.status().phase !== 'waiting') await new Promise((resolve) => setImmediate(resolve));
  const restored = createDiscussionImporter(async () => discussion, async () => {}, (callback) => { retry = callback; }, () => clock, checkpoint);
  assert.equal(restored.status().phase, 'waiting');
  assert.equal(restored.status().found, 1);
  clock = restored.status().retryAt;
  retry();
  while (restored.status().running) await new Promise((resolve) => setImmediate(resolve));
  assert.equal(restored.status().phase, 'complete');
  assert.equal(restored.status().questions.length, 1);
});

test('backs off longer after repeated rate limits', async () => {
  let clock = 0;
  let retry;
  let wait;
  let attempts = 0;
  const importer = createDiscussionImporter(async () => {
    attempts += 1;
    throw Object.assign(new Error('HTTP 429'), { statusCode: 429 });
  }, async () => {}, (callback, milliseconds) => { retry = callback; wait = milliseconds; }, () => clock);
  importer.start();
  while (importer.status().phase !== 'waiting') await new Promise((resolve) => setImmediate(resolve));
  assert.equal(wait, 1800000);
  clock += wait;
  retry();
  while (attempts < 2 || importer.status().phase !== 'waiting') await new Promise((resolve) => setImmediate(resolve));
  assert.equal(wait, 3600000);
});

test('automatically retries temporary network errors', async () => {
  let wait;
  const importer = createDiscussionImporter(async () => {
    throw Object.assign(new Error('Connection reset'), { code: 'ECONNRESET' });
  }, async () => {}, (_, milliseconds) => { wait = milliseconds; }, () => 0);
  importer.start();
  while (importer.status().phase !== 'waiting') await new Promise((resolve) => setImmediate(resolve));
  assert.equal(wait, 300000);
  assert.equal(importer.status().running, true);
});

test('rejects unsafe checkpoint links without overwriting the checkpoint', () => {
  let saved = false;
  const checkpoint = {
    load: () => ({ version: 1, state: { questions: [], scanned: 1, pages: 1 }, links: [['1-1', 'https://other.example/']], pending: [] }),
    save: () => { saved = true; }
  };
  const importer = createDiscussionImporter(async () => { throw new Error('test'); }, async () => {}, () => {}, () => 0, checkpoint);
  assert.equal(importer.status().checkpointError, 'Could not load the import checkpoint');
  importer.start();
  assert.equal(saved, false);
});

test('rechecks older imported discussions without duplicating questions', async () => {
  const url = 'https://www.examtopics.com/discussions/microsoft/view/123-exam-ai-103-topic-1-question-2-discussion/';
  const previous = { id: 'discussion-123', source: url, text: 'Sample question text.', choices: [], images: [], answer: '', answerImages: [], section: 'vision', sectionSource: 'manual' };
  let saved = { version: 1, state: { running: false, phase: 'complete', scanned: 1, pages: 1, found: 1, imported: 1, issue: '', questions: [previous], retryAt: null }, links: [['1-2', url]], pending: [], rateLimitAttempts: 0 };
  const checkpoint = { load: () => saved, save: (value) => { saved = structuredClone(value); } };
  const html = '<div class="question-body"><p class="card-text">Sample question text.</p></div><div class="question-answer"><img src="/solution.png"></div><div class="comment-container"><div class="comment-body"><div class="comment-content">Community explanation</div></div></div>';
  const importer = createDiscussionImporter(async () => html, async () => {}, () => {}, () => 0, checkpoint);
  assert.equal(importer.status().rechecking, 1);
  while (importer.status().running) await new Promise((resolve) => setImmediate(resolve));
  const result = importer.status();
  assert.equal(result.rechecking, 0);
  assert.equal(result.questions.length, 1);
  assert.equal(result.questions[0].sectionSource, 'manual');
  assert.deepEqual(result.questions[0].answerImages, ['https://www.examtopics.com/solution.png']);
  assert.equal(result.questions[0].discussionComments[0].text, 'Community explanation');
  assert.deepEqual(saved.enrichmentChecked, [url]);
});