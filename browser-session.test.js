const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createBrowserSession } = require('./browser-session');

test('uses the browser session only after opening sign-in', async () => {
  let requested;
  let closed = false;
  let pageClosed = false;
  let pageCount = 0;
  const context = {
    newPage: async () => {
      pageCount += 1;
      if (pageCount === 1) return { goto: async (url) => { assert.equal(url, 'https://www.examtopics.com/login/'); } };
      return {
        goto: async (url) => { requested = url; return { status: () => 200 }; },
        url: () => requested,
        waitForSelector: async () => {},
        content: async () => '<p>example</p>',
        close: async () => { pageClosed = true; }
      };
    }
  };
  const session = createBrowserSession(async () => ({ newContext: async () => context, on: () => {}, close: async () => { closed = true; } }));
  assert.equal(await session.fetchPage('https://www.examtopics.com/'), null);
  await session.start();
  assert.equal(await session.fetchPage('https://www.examtopics.com/example/'), '<p>example</p>');
  assert.equal(requested, 'https://www.examtopics.com/example/');
  assert.equal(pageClosed, true);
  await session.close();
  assert.equal(closed, true);
  assert.equal(await session.fetchPage('https://www.examtopics.com/'), null);
});

test('stops on an access redirect', async () => {
  let pageCount = 0;
  const context = { newPage: async () => {
    pageCount += 1;
    if (pageCount === 1) return { goto: async () => {} };
    return { goto: async () => ({ status: () => 200 }), url: () => 'https://www.examtopics.com/login/', close: async () => {} };
  } };
  const session = createBrowserSession(async () => ({ newContext: async () => context, on: () => {}, close: async () => {} }));
  await session.start();
  await assert.rejects(session.fetchPage('https://www.examtopics.com/example/'), /redirected/);
});