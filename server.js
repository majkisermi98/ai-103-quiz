const http = require('node:http');
const https = require('node:https');
const fs = require('node:fs/promises');
const path = require('node:path');
const { parsePage } = require('./parser');
const { createBrowserSession } = require('./browser-session');
const { createDiscussionImporter, parseRetryAfter } = require('./discussion-importer');
const { createCheckpointStore } = require('./checkpoint-store');
const { createQuestionBank } = require('./question-bank');
const { tagSection } = require('./section-classifier');

const port = Number(process.env.PORT || 4173);
const publicDir = path.join(__dirname, 'public');
const origin = 'https://www.examtopics.com';
const basePath = '/exams/microsoft/ai-103/view/';
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const browserSession = createBrowserSession();
const discussionImporter = createDiscussionImporter(fetchPage, undefined, undefined, undefined, createCheckpointStore(path.join(__dirname, '.discussion-checkpoint.json')));
const questionBank = createQuestionBank(createCheckpointStore(path.join(__dirname, '.question-bank.json')));

function readJson(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', (chunk) => {
      size += chunk.length;
      if (size <= 20 * 1024 * 1024) chunks.push(chunk);
    });
    request.on('end', () => {
      if (size > 20 * 1024 * 1024) return reject(new Error('Question data is too large'));
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new Error('Invalid JSON')); }
    });
    request.on('error', reject);
  });
}

function fetchPage(url) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, { headers: { 'User-Agent': 'AI-103-Personal-Study-Quiz/1.0', 'Accept': 'text/html' }, timeout: 15000 }, (response) => {
      if (response.statusCode !== 200) {
        response.resume();
        const error = new Error(`Site returned HTTP ${response.statusCode}`);
        error.statusCode = response.statusCode;
        error.retryAfterMs = parseRetryAfter(response.headers['retry-after']);
        reject(error);
        return;
      }
      let html = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => {
        html += chunk;
        if (html.length > 5_000_000) request.destroy(new Error('Page exceeded the size limit'));
      });
      response.on('end', () => resolve(html));
      response.on('error', reject);
    });
    request.on('timeout', () => request.destroy(Object.assign(new Error('Site request timed out'), { code: 'ETIMEDOUT' })));
    request.on('error', reject);
  });
}

async function importQuestions() {
  const questions = [];
  const seen = new Set();
  let issue = '';
  let pages = 0;
  for (let page = 1; page <= 19; page += 1) {
    const url = `${origin}${basePath}${page === 1 ? '' : `${page}/`}`;
    try {
      const html = await browserSession.fetchPage(url) ?? await fetchPage(url);
      const parsed = parsePage(html, url).map(tagSection);
      if (!parsed.length && /create a free account or log in to continue/i.test(html)) {
        throw new Error('ExamTopics requires an account to continue');
      }
      if (!parsed.length) throw new Error('No questions found; the page may require access or its format may have changed');
      const fresh = parsed.filter((question) => !seen.has(question.id));
      if (!fresh.length) throw new Error('Page contained no new questions');
      fresh.forEach((question) => seen.add(question.id));
      questions.push(...fresh);
      pages += 1;
    } catch (error) {
      issue = `Stopped at page ${page}: ${error.message}`;
      break;
    }
    if (page < 19) await sleep(1000);
  }
  return { questions, pages, issue, expected: 187 };
}

const server = http.createServer(async (request, response) => {
  if (request.headers.host !== `127.0.0.1:${port}`) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }
  if (request.method === 'POST' && request.url.startsWith('/api/')) {
    if (request.headers.host !== `127.0.0.1:${port}` || request.headers.origin !== `http://127.0.0.1:${port}`) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }
  }
  if (request.method === 'POST' && request.url === '/api/questions/section') {
    try {
      const data = await readJson(request);
      const questions = questionBank.setSection(data.question, data.section);
      response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify({ questions }));
    } catch (error) {
      const status = error instanceof RangeError ? 404 : error instanceof TypeError || ['Invalid JSON', 'Question data is too large'].includes(error.message) ? 400 : 500;
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify({ error: status === 500 ? 'Could not save the skill area' : error.message }));
    }
    return;
  }
  if ((request.method === 'GET' || request.method === 'POST') && request.url === '/api/questions') {
    try {
      if (request.method === 'POST') {
        const data = await readJson(request);
        questionBank.add(data.questions);
      }
      const questions = questionBank.add(discussionImporter.status().questions);
      response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify({ questions }));
    } catch (error) {
      const invalid = error instanceof TypeError || ['Invalid JSON', 'Question data is too large'].includes(error.message);
      response.writeHead(invalid ? 400 : 500, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify({ error: invalid ? error.message : 'Could not save the shared question bank' }));
    }
    return;
  }
  if (request.method === 'POST' && request.url === '/api/discussions/start') {
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(discussionImporter.start()));
    return;
  }
  if (request.method === 'GET' && request.url === '/api/discussions/status') {
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(discussionImporter.status()));
    return;
  }
  if (request.method === 'POST' && request.url === '/api/sign-in') {
    try {
      await browserSession.start();
      response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify({ opened: true }));
    } catch (error) {
      response.writeHead(500, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify({ error: `Could not open Microsoft Edge: ${error.message}` }));
    }
    return;
  }
  if (request.method === 'POST' && request.url === '/api/sign-out') {
    await browserSession.close();
    response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify({ closed: true }));
    return;
  }
  if (request.method === 'POST' && request.url === '/api/import') {
    try {
      const result = await importQuestions();
      try { questionBank.add(result.questions); }
      catch { result.warning = 'Could not save the shared question bank'; }
      response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify(result));
    } catch {
      response.writeHead(500, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: 'Import failed' }));
    }
    return;
  }
  const files = { '/': ['index.html', 'text/html'], '/style.css': ['style.css', 'text/css'], '/grading.js': ['grading.js', 'text/javascript'], '/exam-mode.js': ['../exam-mode.js', 'text/javascript'], '/app.js': ['app.js', 'text/javascript'] };
  const file = files[new URL(request.url, 'http://127.0.0.1').pathname];
  if (request.method !== 'GET' || !file) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }
  try {
    const contents = await fs.readFile(path.join(publicDir, file[0]));
    response.writeHead(200, { 'Content-Type': `${file[1]}; charset=utf-8`, 'X-Content-Type-Options': 'nosniff' });
    response.end(contents);
  } catch {
    response.writeHead(500);
    response.end('Unable to load application');
  }
});

server.listen(port, '127.0.0.1', () => console.log(`AI-103 quiz: http://127.0.0.1:${port}`));