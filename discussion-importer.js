const { parseListing, parseDiscussion } = require('./discussion-parser');
const { tagSection } = require('./section-classifier');
const { enrichQuestion } = require('./question-bank');

const origin = 'https://www.examtopics.com';
const listingPath = '/discussions/microsoft/';

function parseRetryAfter(value, currentTime = Date.now()) {
  if (typeof value !== 'string') return 0;
  const text = value.trim();
  if (/^\d+$/.test(text)) {
    const milliseconds = Number(text) * 1000;
    return Number.isSafeInteger(milliseconds) ? milliseconds : 0;
  }
  const date = Date.parse(text);
  return Number.isFinite(date) ? Math.max(0, date - currentTime) : 0;
}

function createDiscussionImporter(fetchPage, delay = () => new Promise((resolve) => setTimeout(resolve, 5000)), schedule = setTimeout, now = Date.now, checkpoint = null) {
  let state = { running: false, phase: 'idle', scanned: 0, pages: 0, found: 0, imported: 0, issue: '', questions: [], retryAt: null };
  let links = new Map();
  let pending = [];
  let enrichmentChecked = new Set();
  let rateLimitAttempts = 0;
  let checkpointAvailable = true;

  function persist() {
    if (!checkpoint || !checkpointAvailable) return;
    try {
      checkpoint.save({ version: 1, state, links: [...links], pending, rateLimitAttempts, enrichmentChecked: [...enrichmentChecked] });
      state.checkpointError = '';
    } catch {
      state.checkpointError = 'Could not save the import checkpoint';
    }
  }

  function scheduleRetry() {
    const remaining = state.retryAt - now();
    if (remaining > 0) {
      schedule(scheduleRetry, Math.min(remaining, 2147483647));
    } else {
      state.retryAt = null;
      state.issue = '';
      void run();
    }
  }

  async function run() {
    const questions = state.questions;
    try {
      state.phase = 'discovering';
      while (pending.length || (links.size < 187 && (!state.pages || state.scanned < state.pages))) {
        while (pending.length) {
          await delay();
          const url = pending[0];
          const question = parseDiscussion(await fetchPage(url), url);
          if (question) {
            const tagged = tagSection(question);
            const index = questions.findIndex((existing) => existing.id === tagged.id);
            if (index >= 0) questions[index] = enrichQuestion(questions[index], tagged);
            else questions.push(tagged);
          }
          enrichmentChecked.add(url);
          pending.shift();
          state.imported = questions.length;
          persist();
        }
        if (links.size >= 187 || (state.pages && state.scanned >= state.pages)) break;
        if (state.scanned) await delay();
        const page = state.scanned + 1;
        const url = `${origin}${listingPath}${page === 1 ? '' : `${page}/`}`;
        const listing = parseListing(await fetchPage(url));
        if (!listing.valid) throw new Error(`Discussion listing page ${page} was unavailable or its format changed`);
        if (page === 1) state.pages = Math.min(listing.pages, 5000);
        state.scanned = page;
        for (const link of listing.links) {
          const match = link.match(/topic-(\d+)-question-(\d+)-discussion/i);
          if (!match) continue;
          const key = `${match[1]}-${match[2]}`;
          if (!links.has(key) && links.size < 187) {
            links.set(key, link);
            pending.push(link);
          }
        }
        state.found = links.size;
        persist();
      }
      state.phase = 'complete';
    } catch (error) {
      state.issue = error.message;
      const temporary = error.statusCode === 429 || [502, 503, 504].includes(error.statusCode) || ['ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED', 'EAI_AGAIN', 'ENOTFOUND'].includes(error.code);
      if (temporary) {
        rateLimitAttempts += 1;
        const baseDelay = (error.statusCode === 429 ? 30 : 5) * 60 * 1000;
        const backoff = Math.min(baseDelay * (2 ** Math.min(rateLimitAttempts - 1, 9)), 24 * 60 * 60 * 1000);
        const wait = Math.max(backoff, error.retryAfterMs || 0);
        state.retryAt = now() + wait;
        state.phase = 'waiting';
        scheduleRetry();
      } else {
        state.phase = 'stopped';
      }
    } finally {
      questions.sort((left, right) => {
        const leftParts = left.source.match(/topic-(\d+)-question-(\d+)/i).slice(1).map(Number);
        const rightParts = right.source.match(/topic-(\d+)-question-(\d+)/i).slice(1).map(Number);
        return leftParts[0] - rightParts[0] || leftParts[1] - rightParts[1];
      });
      state.questions = questions;
      state.running = state.phase === 'waiting';
      persist();
    }
  }

  function start() {
    if (!state.running) {
      if (state.phase !== 'stopped') {
        links = new Map();
        pending = [];
        enrichmentChecked = new Set();
        rateLimitAttempts = 0;
        state = { running: false, phase: 'idle', scanned: 0, pages: 0, found: 0, imported: 0, issue: '', questions: [], retryAt: null };
      }
      state.running = true;
      state.issue = '';
      state.phase = 'starting';
      persist();
      void run();
    }
    return status();
  }

  function status() {
    const savedSources = new Set(state.questions.map((question) => question.source));
    return { ...state, rechecking: pending.filter((url) => savedSources.has(url)).length };
  }

  if (checkpoint) {
    try {
      const saved = checkpoint.load();
      if (saved) {
        const validUrl = (url) => typeof url === 'string' && /^https:\/\/www\.examtopics\.com\/discussions\/microsoft\/view\/\d+-exam-ai-103-topic-\d+-question-\d+-discussion\/$/i.test(url);
        if (saved.version !== 1 || !Array.isArray(saved.links) || !saved.links.every((entry) => Array.isArray(entry) && entry.length === 2 && validUrl(entry[1])) || !Array.isArray(saved.pending) || !saved.pending.every(validUrl) || !Array.isArray(saved.state?.questions) || !saved.state.questions.every((question) => validUrl(question.source)) || !Number.isInteger(saved.state.scanned) || saved.state.scanned < 0 || !Number.isInteger(saved.state.pages) || saved.state.pages < 0 || saved.state.pages > 5000) {
          throw new Error('Invalid import checkpoint');
        }
        state = saved.state;
        links = new Map(saved.links);
        pending = saved.pending;
        enrichmentChecked = new Set(Array.isArray(saved.enrichmentChecked) ? saved.enrichmentChecked.filter(validUrl) : []);
        rateLimitAttempts = saved.rateLimitAttempts || 0;
        const legacySources = state.questions.filter((question) => !Array.isArray(question.discussionComments) && !enrichmentChecked.has(question.source)).map((question) => question.source);
        pending = [...new Set([...pending, ...legacySources])];
        if (state.phase === 'waiting' && Number.isFinite(state.retryAt)) {
          state.running = true;
          scheduleRetry();
        } else if (state.running || (state.phase === 'complete' && pending.length)) {
          state.running = true;
          queueMicrotask(() => void run());
        }
      }
    } catch {
      checkpointAvailable = false;
      state.checkpointError = 'Could not load the import checkpoint';
    }
  }

  return { start, status };
}

module.exports = { createDiscussionImporter, parseRetryAfter };