/**
 * Real Headless Chrome E2E, Responsive, Accessibility & Performance Test (NFR.1, NFR.3, R5.1, R5.2, R5.3, R5.4).
 * Uses locally installed Google Chrome / Edge via Chrome DevTools Protocol (zero external npm packages).
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { preview } from 'vite';

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

const browserExe = CHROME_CANDIDATES.find(p => fs.existsSync(p));
if (!browserExe) {
  console.error('No local Chrome/Edge executable found for browser E2E.');
  process.exit(1);
}

const PORT = 4179;
const CDP_PORT = 9229;
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mt-chrome-e2e-'));

const server = await preview({ preview: { host: '127.0.0.1', port: PORT, strictPort: true } });
const chromeProc = spawn(
  browserExe,
  [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    '--remote-allow-origins=*',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

async function waitForCdpTarget() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      const targets = await res.json();
      const page = targets.find(t => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      // retry
    }
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('Timed out waiting for Chrome DevTools target');
}

class CdpClient {
  constructor(ws) {
    this.ws = ws;
    this.seq = 1;
    this.pending = new Map();
    ws.addEventListener('message', ev => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = this.seq++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalExpr(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Browser eval error: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }
}

try {
  const wsUrl = await waitForCdpTarget();
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  const cdp = new CdpClient(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      window.__lcpMs = null;
      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) window.__lcpMs = Math.round(last.startTime);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {}
    `,
  });

  async function waitForSelector(selector, timeoutMs = 6000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const ok = await cdp.evalExpr(`Boolean(document.querySelector(${JSON.stringify(selector)}))`);
      if (ok) return true;
      await new Promise(r => setTimeout(r, 120));
    }
    return false;
  }

  async function waitForBodyText(needle, timeoutMs = 6000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const ok = await cdp.evalExpr(
        `document.body.innerText.toLowerCase().includes(${JSON.stringify(needle.toLowerCase())})`
      );
      if (ok) return true;
      await new Promise(r => setTimeout(r, 120));
    }
    return false;
  }

  // =========================================================================
  // JOURNEY A: New Learner — Cold Load Perf (NFR.1), Onboarding (R5.4), Language (R5.1)
  // =========================================================================
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
  const deadline = Date.now() + 6000;
  while (Date.now() < deadline) {
    const ready = await cdp.evalExpr(
      `Boolean(document.querySelector('main#main-content')) && performance.getEntriesByType('paint').some(p => p.name === 'first-contentful-paint')`
    );
    if (ready) break;
    await new Promise(r => setTimeout(r, 150));
  }
  await new Promise(r => setTimeout(r, 250));

  const coldPerf = await cdp.evalExpr(`(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByType('paint').find(p => p.name === 'first-contentful-paint');
    return {
      route: '/',
      cacheMode: 'cold',
      domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
      fcpMs: fcp ? Math.round(fcp.startTime) : null,
      lcpMs: window.__lcpMs,
      hasOnboardingDialog: Boolean(document.querySelector('[role="dialog"]')),
      hasMainLandmark: Boolean(document.querySelector('main#main-content')),
      hasSkipLink: Boolean(document.querySelector('a[href="#main-content"]')),
    };
  })()`);

  assert.equal(coldPerf.hasMainLandmark, true);
  assert.equal(coldPerf.hasSkipLink, true);
  assert.equal(coldPerf.hasOnboardingDialog, true, 'First-run onboarding tour must appear');
  assert.ok(coldPerf.fcpMs !== null && coldPerf.fcpMs < 2000, `Expected cold FCP < 2000ms, got ${coldPerf.fcpMs}ms`);

  // Complete / dismiss onboarding & verify persistence after reload
  await cdp.evalExpr(`document.querySelector('[role="dialog"] button')?.click()`);
  await new Promise(r => setTimeout(r, 200));
  assert.equal(await cdp.evalExpr(`localStorage.getItem('mt_onboarding_completed_v1')`), 'true');
  await cdp.send('Page.reload', { ignoreCache: false });
  await waitForSelector('main#main-content');
  await new Promise(r => setTimeout(r, 250));
  assert.equal(
    await cdp.evalExpr(`Boolean(document.querySelector('[role="dialog"]'))`),
    false,
    'Onboarding must remain dismissed after reload'
  );

  // Language switching (en -> te -> hi -> en) without reload
  for (const lang of ['te', 'hi']) {
    await cdp.evalExpr(`(() => {
      const sel = document.querySelector('select[aria-label="Select language"]');
      sel.value = ${JSON.stringify(lang)};
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    await new Promise(r => setTimeout(r, 250));
    assert.equal(await cdp.evalExpr(`document.documentElement.lang`), lang);
    const navText = await cdp.evalExpr(`document.querySelector('nav')?.innerText || ''`);
    assert.equal(navText.includes('Glossary'), false, `Glossary should be translated in ${lang}`);
  }
  await cdp.evalExpr(`(() => {
    const sel = document.querySelector('select[aria-label="Select language"]');
    sel.value = 'en';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);

  // =========================================================================
  // JOURNEY B: Learning -> Lesson -> Adaptive Quiz Completion -> Alert (R2.1, R5.2)
  // =========================================================================
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/learn` });
  assert.equal(await waitForBodyText('Curriculum Syllabus'), true);
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/learn/intro-to-stock-market` });
  assert.equal(await waitForSelector('h1'), true);

  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/quizzes/market-fundamentals-quiz` });
  assert.equal(await waitForBodyText('Question 1 of'), true);
  const quizBadge = await cdp.evalExpr(`document.body.innerText.toLowerCase().includes('adaptive:')`);
  assert.equal(quizBadge, true);

  // Complete all questions in the quiz
  const totalQuestions = await cdp.evalExpr(`(() => {
    const m = document.body.innerText.match(/Question\\s+1\\s+of\\s+(\\d+)/i);
    return m ? Number(m[1]) : 5;
  })()`);
  for (let q = 0; q < totalQuestions; q++) {
    await cdp.evalExpr(`(() => {
      const optBtns = Array.from(document.querySelectorAll('main button')).filter(b => {
        const letter = b.querySelector('div')?.innerText?.trim();
        return ['A', 'B', 'C', 'D'].includes(letter || '');
      });
      optBtns[0]?.click();
    })()`);
    await new Promise(r => setTimeout(r, 150));
    await cdp.evalExpr(`(() => {
      const nextBtn = Array.from(document.querySelectorAll('main button')).find(b =>
        /Next Question|View Results/i.test(b.innerText || '')
      );
      nextBtn?.click();
    })()`);
    await new Promise(r => setTimeout(r, 200));
  }

  const quizAlert = await cdp.evalExpr(`document.querySelector('[role="status"]')?.innerText?.trim() || null`);
  assert.ok(quizAlert && /Quiz completed:/i.test(quizAlert), `Expected quiz completion alert, got ${quizAlert}`);
  const quizDone = await waitForBodyText('Retake Quiz') || (await waitForBodyText('Quiz Complete'));
  assert.equal(quizDone, true, 'Quiz results screen must appear after completing all questions');

  // =========================================================================
  // JOURNEY C: Paper-Trading Simulator — Invalid Rejection, Trade Execution, State & Alert
  // =========================================================================
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/simulator` });
  assert.equal(await waitForBodyText('Virtual Trading Simulator'), true);

  // Open BUY modal for first stock
  await cdp.evalExpr(`Array.from(document.querySelectorAll('button')).find(b => /^BUY\\s+/i.test(b.innerText.trim()))?.click()`);
  assert.equal(await waitForBodyText('Confirm Simulated BUY Order'), true);

  // Invalid quantity check (0 shares -> HTML5 validation rejects submit)
  await cdp.evalExpr(`(() => {
    const inp = document.querySelector('input[type="number"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(inp, '0');
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await new Promise(r => setTimeout(r, 120));
  const zeroValid = await cdp.evalExpr(`document.querySelector('input[type="number"]')?.checkValidity()`);
  assert.equal(zeroValid, false, 'Invalid 0 quantity must fail validation');

  // Valid quantity via 25% preset -> submit & verify state + alert
  await cdp.evalExpr(`Array.from(document.querySelectorAll('form button[type="button"]')).find(b => b.innerText.trim() === '25%')?.click()`);
  await new Promise(r => setTimeout(r, 150));
  await cdp.evalExpr(`Array.from(document.querySelectorAll('button[type="submit"]')).find(b => /Confirm Simulated/i.test(b.innerText))?.click()`);
  await new Promise(r => setTimeout(r, 250));
  const simDebug = await cdp.evalExpr(`({
    val: document.querySelector('input[type="number"]')?.value || null,
    toasts: Array.from(document.querySelectorAll('[role="status"]')).map(e => e.innerText.trim()).filter(Boolean),
    feedback: document.querySelector('form')?.innerText?.slice(0, 220) || null
  })`);
  const simAlert = simDebug.toasts.find(t => /simulated|Bought|shares|order|purchase/i.test(t)) || simDebug.toasts[0] || null;
  assert.ok(simDebug.feedback && simDebug.feedback.includes('Successfully simulated purchase'), 'Trade must succeed in modal');
  assert.ok(simAlert, `Expected simulator trade alert, got ${JSON.stringify(simDebug)}`);

  // Close BuySellModal & test Market Scenario Lab end-to-end journey
  await cdp.evalExpr(`document.querySelector('form')?.closest('.fixed')?.querySelector('button')?.click()`);
  await new Promise(r => setTimeout(r, 200));
  await cdp.evalExpr(`document.querySelector('#market-scenario-lab button')?.scrollIntoView({ block: 'center' })`);
  await cdp.evalExpr(`Array.from(document.querySelectorAll('#market-scenario-lab button')).find(b => /Start Simulation/i.test(b.innerText))?.click()`);
  assert.equal(await waitForBodyText('Launch Terminal'), true, 'Scenario briefing must open');
  await cdp.evalExpr(`Array.from(document.querySelectorAll('#market-scenario-lab button')).find(b => /Launch Terminal/i.test(b.innerText))?.click()`);
  assert.equal(await waitForBodyText('Order & Risk Ticket'), true, 'Scenario terminal must launch');

  // Execute a scenario trade, pause, resume, finish & view scorecard, then replay
  await cdp.evalExpr(`Array.from(document.querySelectorAll('#market-scenario-lab button[type="submit"]')).find(b => /Submit MARKET BUY/i.test(b.innerText))?.click()`);
  await new Promise(r => setTimeout(r, 250));
  await cdp.evalExpr(`Array.from(document.querySelectorAll('#market-scenario-lab button')).find(b => /^Pause$/i.test(b.innerText.trim()))?.click()`);
  assert.equal(await waitForBodyText('Resume'), true, 'Scenario pause must toggle to Resume');
  await cdp.evalExpr(`Array.from(document.querySelectorAll('#market-scenario-lab button')).find(b => /^Resume$/i.test(b.innerText.trim()))?.click()`);
  await cdp.evalExpr(`Array.from(document.querySelectorAll('#market-scenario-lab button')).find(b => /Finish & Score/i.test(b.innerText))?.click()`);
  assert.equal(await waitForBodyText('Post-Scenario Scorecard'), true, 'Scorecard must render');
  await cdp.evalExpr(`Array.from(document.querySelectorAll('#market-scenario-lab button')).find(b => /Replay Exact Scenario/i.test(b.innerText))?.click()`);
  assert.equal(await waitForBodyText('Order & Risk Ticket'), true, 'Replay must relaunch scenario terminal');

  // =========================================================================
  // JOURNEY D: Risk Education — Profile Answer, Scam Section, Crash Sim & PDF Alert
  // =========================================================================
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/risk-management` });
  assert.equal(await waitForBodyText('10-Question Risk Profile Questionnaire'), true);

  await cdp.evalExpr(`(() => {
    const radios = document.querySelectorAll('input[type="radio"]');
    radios[3]?.click();
  })()`);
  await new Promise(r => setTimeout(r, 200));
  const riskProfileAlert = await cdp.evalExpr(`document.querySelector('[role="status"]')?.innerText?.trim() || null`);
  assert.ok(riskProfileAlert && riskProfileAlert.includes('Risk profile assessed:'), `Expected risk profile alert, got ${riskProfileAlert}`);

  // Wait past 600ms throttle before triggering PDF download alert
  await new Promise(r => setTimeout(r, 700));
  await cdp.evalExpr(`Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Download Risk Report (PDF)'))?.click()`);
  await new Promise(r => setTimeout(r, 200));
  const pdfAlert = await cdp.evalExpr(`document.querySelector('[role="status"]')?.innerText?.trim() || null`);
  assert.ok(pdfAlert && pdfAlert.includes('generated as PDF'), `Expected PDF alert, got ${pdfAlert}`);

  // =========================================================================
  // JOURNEY E: Security — Unauthenticated Admin Gate
  // =========================================================================
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/admin/eod-import` });
  await new Promise(r => setTimeout(r, 500));
  const adminGated = await cdp.evalExpr(
    `!/Import Bhavcopy CSV/i.test(document.body.innerText) && /Sign In|Restricted|Admin|Unauthorized/i.test(document.body.innerText)`
  );
  assert.equal(adminGated, true, 'Unauthenticated user must not see admin Bhavcopy import controls');

  // =========================================================================
  // NFR.1: Warm-Cache FCP & LCP across 5 Required Routes
  // =========================================================================
  const warmPerf = [];
  for (const route of ['/dashboard', '/learn', '/quizzes', '/simulator', '/risk-management']) {
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${route}` });
    await waitForSelector('h1');
    await new Promise(r => setTimeout(r, 250));
    const m = await cdp.evalExpr(`(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByType('paint').find(p => p.name === 'first-contentful-paint');
      return {
        route: location.pathname,
        cacheMode: 'warm',
        fcpMs: fcp ? Math.round(fcp.startTime) : null,
        lcpMs: window.__lcpMs,
        domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
      };
    })()`);
    warmPerf.push(m);
  }

  // =========================================================================
  // R5.3: 6 Viewport Widths (360, 375, 390, 768, 1024, 1440) across 8 Routes
  // =========================================================================
  const widths = [360, 375, 390, 768, 1024, 1440];
  const responsiveRoutes = ['/dashboard', '/learn', '/quizzes', '/simulator', '/risk-management', '/leaderboard', '/profile'];
  const responsiveSummary = [];
  for (const width of widths) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 800,
      deviceScaleFactor: width < 768 ? 2 : 1,
      mobile: width < 768,
    });
    for (const route of responsiveRoutes) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${route}` });
      await waitForSelector('main#main-content');
      await new Promise(r => setTimeout(r, 200));
      const check = await cdp.evalExpr(`(() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const unnamedButtons = Array.from(document.querySelectorAll('button')).filter(b => {
          const text = (b.innerText || '').trim();
          const aria = (b.getAttribute('aria-label') || b.getAttribute('title') || '').trim();
          return !text && !aria;
        }).length;
        return { scrollWidth: sw, innerWidth: iw, overflow: sw > iw, unnamedButtons };
      })()`);
      assert.equal(check.overflow, false, `Horizontal overflow at ${width}px on ${route}: ${check.scrollWidth} > ${check.innerWidth}`);
      assert.equal(check.unnamedButtons, 0, `Unnamed buttons at ${width}px on ${route}`);
    }
    responsiveSummary.push({ width, routesChecked: responsiveRoutes.length, overflowCount: 0, unnamedButtonsCount: 0 });
  }

  console.log('BROWSER E2E & PERF SUMMARY:', JSON.stringify({
    coldPerf,
    warmPerf,
    alertsVerified: { quizAlert, simAlert, riskProfileAlert, pdfAlert },
    responsiveSummary,
  }, null, 2));
  ws.close();
} finally {
  chromeProc.kill('SIGKILL');
  server.httpServer.close();
  await new Promise(r => setTimeout(r, 250));
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // Ignore transient Windows Chrome profile lock on cleanup.
  }
}
