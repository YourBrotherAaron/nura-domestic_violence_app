#!/usr/bin/env node
/**
 * Demo walkthrough: opens the app in its own phone-sized window and wanders through Nura and
 * Bloom (the cover app) at random, with a dot where it taps.
 *
 *   npm run web                         start the app first
 *   npm run demo:walk                   walks until you close the window or press Ctrl+C
 *   npm run demo:walk -- --minutes=3    stops by itself after 3 minutes
 *   npm run demo:walk -- --pause=4      seconds on each screen (default 2.5)
 *   npm run demo:walk -- --url=http://localhost:8082
 *   npm run demo:walk -- --headless     no window, only the log (to test the script)
 *
 * It only taps what is listed in SCREENS below, so it never adds or saves anything, records, calls,
 * flips a switch, checks off a habit or opens Demo controls. A new screen or button is left alone
 * until it is added there.
 *
 * Needs Node 22 or newer and Chrome or Edge (or set CHROME_PATH). It uses an empty temporary
 * browser profile, so your own tabs and data are not touched.
 */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const option = (name, fallback) => {
  const arg = process.argv.find((a) => a.startsWith(`--${name}=`));
  return arg ? arg.slice(name.length + 3) : fallback;
};
const URL_BASE = option('url', 'http://localhost:8081').replace(/\/$/, '');
const PAUSE_MS = Number(option('pause', 2.5)) * 1000;
const MINUTES = Number(option('minutes', Infinity));
const HEADLESS = process.argv.includes('--headless');
const START = '/nura/home';
/** One address per screen, to load them all before the walk starts. */
const PRELOAD = ['/nura/case', '/nura/entry/1', '/nura/resources', '/nura/settings', '/nura/hidden-behind', '/nura/cover', '/nura/cover-settings', START];

// ---- what it may do on each screen -------------------------------------------
// `tap` is the start of the button's text, or its whole accessibility label.
const tab = (name) => ({ say: `${name} tab`, tap: name, role: 'tab' });
/** Nura's other tabs: all but the one that is open. */
const tabsFrom = (open) => ['Home', 'Saved', 'Resources', 'Settings'].filter((t) => t !== open).map(tab);
const HIDE = { say: 'Hide: leave Nura for Bloom', tap: 'Hide (quick exit)' };
const BACK = { say: 'Back', tap: 'Back' };
const SCROLL = { say: 'Scroll', scroll: true };
const ENTRIES = ['Voice note', 'Written note', 'Photo'].map((tap) => ({ say: `Open an entry: ${tap}`, tap }));
// The cards on Resources open in place. Only their rows are listed, not the Call / Open / Read buttons inside.
const PLACES = ['Veilig Thuis', 'NEST / Lumens', 'Police', 'Your rights'].map((tap) => ({
  say: `Open or close: ${tap}`,
  tap,
}));

const SCREENS = [
  { path: /^\/nura\/home$/, name: 'Nura · Home', can: [...tabsFrom('Home'), HIDE, ...ENTRIES] },
  { path: /^\/nura\/case$/, name: 'Nura · Saved', can: [...tabsFrom('Saved'), HIDE, SCROLL, ...ENTRIES] },
  {
    path: /^\/nura\/entry\//,
    name: 'Nura · An entry',
    can: [BACK, HIDE, { say: 'Open or close "How this entry is protected"', tap: 'How this entry is protected' }],
  },
  { path: /^\/nura\/resources$/, name: 'Nura · Resources', can: [...tabsFrom('Resources'), HIDE, SCROLL, ...PLACES] },
  {
    path: /^\/nura\/settings$/,
    name: 'Nura · Settings',
    can: [...tabsFrom('Settings'), HIDE, SCROLL, { say: 'Open "Hidden behind"', tap: 'Hidden behind' }],
  },
  { path: /^\/nura\/hidden-behind$/, name: 'Nura · Hidden behind', can: [BACK, HIDE] },
  {
    path: /^\/nura\/cover$/,
    name: 'Bloom · Home',
    // with the New habit panel open, Cancel is the only thing to do
    only: { say: 'Cancel the new habit', tap: 'Cancel' },
    can: [
      SCROLL,
      { say: 'Look at New habit', tap: 'New habit' },
      tab('Settings'),
      { say: 'Tap the ring 3 times: back into Nura', ring: true },
    ],
  },
  { path: /^\/nura\/cover-settings$/, name: 'Bloom · Settings', can: [BACK, tab('Home')] },
];

// ---- runs inside the page ------------------------------------------------------

/** Finds the buttons an action may tap: on screen now, or reachable by scrolling. */
function findTargets(action) {
  const roles = action.ring ? '[aria-label$="habits done"]' : action.role ? `[role="${action.role}"]` : '[role="button"], button';
  return [...document.querySelectorAll(roles)].filter((el) => {
    if (!el.checkVisibility({ visibilityProperty: true }) || el.closest('[aria-hidden="true"]')) return false;
    if (action.ring) return true;
    // (icons are characters of an icon font, so they are left out of the text)
    const text = el.innerText.replace(/[-\u{F0000}-\u{10FFFF}]/gu, '').trim();
    return el.getAttribute('aria-label') === action.tap || text.startsWith(action.tap);
  });
}

/** Scrolls a target into view and returns the point to tap, or null when something covers it. */
async function aim(action, pick) {
  const all = findTargets(action);
  const el = all[Math.floor(pick * all.length)];
  if (!el) return null;
  const middle = () => {
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  };
  const hit = ({ x, y }) => el.contains(document.elementFromPoint(x, y));
  if (!hit(middle())) {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    await new Promise((r) => setTimeout(r, 700));
  }
  const p = middle();
  return hit(p) ? p : null;
}

/** Scrolls the screen's list to the other end. Returns false when everything already fits. */
function scrollList() {
  const list = [...document.querySelectorAll('div')].filter(
    (d) => d.scrollHeight > d.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(d).overflowY) && d.checkVisibility({ visibilityProperty: true }),
  ).pop();
  if (!list) return false;
  const atEnd = list.scrollTop + list.clientHeight > list.scrollHeight - 20;
  list.scrollTo({ top: atEnd ? 0 : list.scrollHeight, behavior: 'smooth' });
  return true;
}

/** Covers the app while the screens load: in development the first visit to each one flashes black. */
function showCurtain() {
  const curtain = document.createElement('div');
  curtain.id = 'demo-curtain';
  curtain.textContent = 'Getting ready…';
  curtain.style.cssText = 'position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;background:#f5f1ea;color:#55676a;font:16px sans-serif';
  document.body.appendChild(curtain);
}

/** Goes to a screen inside the app, without reloading it, and waits until it has been there for a moment. */
async function preload(to) {
  window.history.pushState({}, '', to);
  window.dispatchEvent(new PopStateEvent('popstate', { state: {} }));
  for (let i = 0, quiet = 0; i < 100 && quiet < 4; i++) {
    await new Promise((r) => setTimeout(r, 250));
    quiet = document.body.innerText.includes('Bundling') ? 0 : quiet + 1;
  }
}

/** A dot that shows the audience where the tap is. It never catches the tap itself. */
function showTap({ x, y }) {
  const dot = document.createElement('div');
  dot.style.cssText = `position:fixed;left:${x - 22}px;top:${y - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(120,120,120,.45);border:2px solid rgba(255,255,255,.9);box-sizing:border-box;pointer-events:none;z-index:99999`;
  document.body.appendChild(dot);
  dot.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.4 }, { transform: 'scale(1.3)', opacity: 0 }], 650).onfinish = () => dot.remove();
}

// ---- the browser -----------------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findBrowser() {
  const programs = process.env.PROGRAMFILES;
  // eslint-disable-next-line expo/no-dynamic-env-var -- the name has brackets in it
  const x86 = process.env['PROGRAMFILES(X86)'];
  const found = [
    process.env.CHROME_PATH,
    ...[programs, x86, process.env.LOCALAPPDATA].filter(Boolean).map((d) => path.join(d, 'Google/Chrome/Application/chrome.exe')),
    ...[programs, x86].filter(Boolean).map((d) => path.join(d, 'Microsoft/Edge/Application/msedge.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((p) => p && fs.existsSync(p));
  if (!found) throw new Error('Chrome or Edge not found. Set CHROME_PATH to the browser to use.');
  return found;
}

/** Connects to the window's page over the Chrome DevTools Protocol. */
async function connect(profile) {
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    try {
      const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
      const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
      if (!page) continue;
      const ws = new WebSocket(page.webSocketDebuggerUrl);
      await new Promise((resolve, reject) => {
        ws.onopen = resolve;
        ws.onerror = reject;
      });
      return ws;
    } catch {
      // still starting
    }
  }
  throw new Error('The browser did not start.');
}

async function main() {
  if (typeof WebSocket === 'undefined') throw new Error('This script needs Node 22 or newer.');
  if (!(PAUSE_MS >= 0) || !(MINUTES > 0)) throw new Error('--pause and --minutes need a number.');
  await fetch(URL_BASE).catch(() => {
    throw new Error(`The app is not running at ${URL_BASE}. Start it first with: npm run web`);
  });

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nura-demo-'));
  const browser = spawn(
    findBrowser(),
    [
      `--app=${URL_BASE}${START}`,
      `--user-data-dir=${profile}`,
      '--remote-debugging-port=0',
      '--window-size=412,900',
      '--no-first-run',
      '--no-default-browser-check',
      ...(HEADLESS ? ['--headless=new'] : []),
    ],
    { stdio: 'ignore' },
  );
  const exited = new Promise((r) => browser.once('exit', r));

  let stopped = false;
  let ws;
  process.on('SIGINT', () => {
    stopped = true;
  });

  try {
    ws = await connect(profile);
    const waiting = new Map();
    let id = 0;
    ws.onmessage = (m) => {
      const { id: answered, result, error } = JSON.parse(m.data);
      const call = waiting.get(answered);
      if (!call) return;
      waiting.delete(answered);
      if (error) call.reject(new Error(error.message));
      else call.resolve(result);
    };
    // the window was closed: that ends the walk
    ws.onclose = () => {
      stopped = true;
      for (const call of waiting.values()) call.reject(new Error('closed'));
    };
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        if (ws.readyState !== WebSocket.OPEN) return reject(new Error('closed'));
        waiting.set(++id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    /** Runs one of the page functions above in the page. */
    const inPage = async (fn, ...args) => {
      const expression = `(() => { ${findTargets}; return (${fn})(${args.map((a) => JSON.stringify(a)).join(', ')}); })()`;
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    const tap = async (p) => {
      await inPage(showTap, p);
      await sleep(200);
      const at = { ...p, button: 'left', clickCount: 1 };
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...at });
      await sleep(60);
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at });
    };
    /** Waits for the app, then visits every screen once behind a curtain. */
    const ready = async () => {
      for (let i = 0; i < 240 && !stopped; i++) {
        if (await inPage(() => !!document.querySelector('[role="tablist"]')).catch(() => false)) {
          await inPage(showCurtain);
          for (const to of PRELOAD) await inPage(preload, to);
          await sleep(500);
          await inPage(() => document.getElementById('demo-curtain').remove());
          return;
        }
        await sleep(500);
      }
      if (!stopped) throw new Error('The app did not load.');
    };
    /** Waits, but stops waiting as soon as the walk is stopped. */
    const pause = async (ms) => {
      for (const end = Date.now() + ms; Date.now() < end && !stopped; ) await sleep(Math.min(100, end - Date.now()));
    };

    console.log('Opening the app. Close the window or press Ctrl+C to stop.\n');
    await ready();

    const until = Date.now() + MINUTES * 60_000;
    const used = new Map(); // how often each action was done, so it prefers what it has not shown yet
    let last = '';
    while (!stopped && Date.now() < until) {
      await pause(PAUSE_MS);
      if (stopped) break;
      const here = await inPage(() => window.location.pathname);
      const screen = SCREENS.find((s) => s.path.test(here));
      if (!screen) {
        // someone clicked along to a screen that is not part of the walk
        console.log(`${here} is not part of the walk: back to the start`);
        await send('Page.navigate', { url: URL_BASE + START });
        await sleep(1000);
        await ready();
        continue;
      }

      const key = (a) => `${screen.name}: ${a.say}`;
      const weight = (a) => (key(a) === last ? 0.05 : 1) / (1 + (used.get(key(a)) ?? 0)) ** 2;
      const onlyThis = screen.only && (await inPage((a) => findTargets(a).length > 0, screen.only));
      // weighted random order; the first one that is possible right now is done
      const order = (onlyThis ? [screen.only] : screen.can)
        .map((a) => ({ a, rank: Math.random() ** (1 / weight(a)) }))
        .sort((x, y) => y.rank - x.rank);
      for (const { a } of order) {
        if (a.scroll) {
          if (!(await inPage(scrollList))) continue;
        } else {
          const p = await inPage(aim, a, Math.random());
          if (!p) continue;
          for (let i = 0; i < (a.ring ? 3 : 1); i++) await tap(p);
        }
        console.log(`${screen.name.padEnd(22)} ${a.say}`);
        last = key(a);
        used.set(last, (used.get(last) ?? 0) + 1);
        break;
      }
    }
  } catch (e) {
    if (!stopped) throw e;
  } finally {
    ws?.close();
    browser.kill();
    await Promise.race([exited, sleep(5000)]);
    // the browser can hold on to its files for a moment
    try {
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
    } catch {
      console.log(`Could not remove the temporary folder ${profile}`);
    }
  }
  console.log('\nDone.');
}

main().catch((e) => {
  console.error(`\n${e.message}\n`);
  process.exitCode = 1;
});
