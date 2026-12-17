const { chromium } = require('playwright-core');

function createBrowserSession(launch = () => chromium.launch({ channel: 'msedge', headless: false })) {
  let browser;
  let context;
  let starting;

  async function start() {
    if (context) return;
    if (starting) return starting;
    starting = (async () => {
      const newBrowser = await launch();
      try {
        const newContext = await newBrowser.newContext();
        const page = await newContext.newPage();
        await page.goto('https://www.examtopics.com/login/', { waitUntil: 'domcontentloaded', timeout: 30000 });
        browser = newBrowser;
        context = newContext;
        browser.on('disconnected', () => { browser = undefined; context = undefined; });
      } catch (error) {
        await newBrowser.close();
        throw error;
      }
    })();
    try {
      await starting;
    } finally {
      starting = undefined;
    }
  }

  async function fetchPage(url) {
    if (!context) return null;
    const page = await context.newPage();
    try {
      const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      if (!response || response.status() !== 200) throw new Error(`Site returned HTTP ${response ? response.status() : 'unknown'}`);
      const requested = new URL(url);
      const loaded = new URL(page.url());
      if (requested.origin !== loaded.origin || requested.pathname !== loaded.pathname) {
        throw new Error('Site redirected to another page; account access may be required');
      }
      await page.waitForSelector('.exam-question-card', { timeout: 5000 }).catch(() => {});
      const html = await page.content();
      if (html.length > 5_000_000) throw new Error('Page exceeded the size limit');
      return html;
    } finally {
      await page.close();
    }
  }

  async function close() {
    if (browser) await browser.close();
    browser = undefined;
    context = undefined;
  }

  return { start, fetchPage, close };
}

module.exports = { createBrowserSession };