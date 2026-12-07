// Screenshot taker: drives a headless Edge/Chrome over the DevTools protocol (Node 22's built-in
// WebSocket, nothing to install). Default mode opens every scene in shots.json and saves a JPEG
// under 250 KiB to screenshots/. With --play it plays the real game with mouse and keys instead,
// saving frames to out/play-*.jpg and printing the dialogue line after each step, so a change
// can be checked end to end.
//
//   node serve.ts --port 8111      (in another terminal)
//   node tools/capture.mjs [--port 8111] [--play] [--dir screenshots]
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const opt = (name, fallback) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : fallback);
const browserPath = opt('--browser', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');
const site = `http://127.0.0.1:${opt('--port', '8111')}/`;
const devtoolsPort = 9377;
const MAX_BYTES = 250 * 1024;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const profileDir = mkdtempSync(join(tmpdir(), 'saltmere-cap-'));
const browser = spawn(browserPath, ['--headless=new', `--remote-debugging-port=${devtoolsPort}`, `--user-data-dir=${profileDir}`, '--window-size=1280,720', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });

async function openSocket() {
  for (let tries = 0; tries < 80; tries += 1) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`)).json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return new WebSocket(page.webSocketDebuggerUrl);
    } catch {
      // Not listening yet.
    }
    await wait(250);
  }
  throw new Error('the browser never opened a page');
}

const socket = await openSocket();
await new Promise((r) => socket.addEventListener('open', r, { once: true }));
let seq = 0;
const replies = new Map();
const pageErrors = [];
socket.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && replies.has(msg.id)) {
    replies.get(msg.id)(msg);
    replies.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    pageErrors.push(d?.exception?.description ?? d?.text);
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    pageErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
  }
});
function cdp(method, params = {}) {
  return new Promise((resolve) => {
    seq += 1;
    replies.set(seq, resolve);
    socket.send(JSON.stringify({ id: seq, method, params }));
  });
}
async function evaluate(expression) {
  const res = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return res.result?.result?.value;
}

await cdp('Runtime.enable');
await cdp('Page.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

/** Save the page as a JPEG, lowering quality until it fits the cap. */
async function saveJpeg(file) {
  for (let quality = 92; quality >= 40; quality -= 4) {
    const shotRes = await cdp('Page.captureScreenshot', { format: 'jpeg', quality });
    const bytes = Buffer.from(shotRes.result.data, 'base64');
    if (bytes.length <= MAX_BYTES || quality <= 44) {
      writeFileSync(file, bytes);
      return `${file}  q${quality}  ${(bytes.length / 1024).toFixed(0)} KiB`;
    }
  }
  return null;
}

async function mouse(x, y, button = 'left', clickCount = 1) {
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button, clickCount, buttons: button === 'left' ? 1 : 2 });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button, clickCount });
}
async function move(x, y) {
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
}
async function press(code, key, vk) {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', code, key, windowsVirtualKeyCode: vk });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', code, key, windowsVirtualKeyCode: vk });
}
const line = () => evaluate('document.getElementById("status").textContent');

if (argv.includes('--play')) {
  // A real playthrough with mouse and keys: the whole night, start to end.
  mkdirSync('out', { recursive: true });
  await evaluate('localStorage.clear()');
  await cdp('Page.navigate', { url: site });
  await wait(1200);
  await evaluate('localStorage.clear()');
  await cdp('Page.navigate', { url: site });
  await wait(1200);
  console.log(await saveJpeg('out/play-00-title.jpg'));
  await mouse(640, 400);
  await wait(400);
  let n = 1;
  const step = async (label, fn, pause = 900) => {
    await fn();
    await wait(pause);
    const name = `out/play-${String(n).padStart(2, '0')}-${label}.jpg`;
    n += 1;
    await saveJpeg(name);
    console.log(`${label.padEnd(16)} | ${await line()}`);
  };
  const skip = async () => { await press('Enter', 'Enter', 13); await wait(80); await press('Enter', 'Enter', 13); await wait(80); await press('Enter', 'Enter', 13); };
  const slot = (i) => [186 + i * 84 + 37, 616 + 14 + 38];
  const useItem = async (item, x, y) => { const [sx, sy] = slot(item); await mouse(sx, sy); await wait(100); await mouse(x, y); };
  await step('talk-bram', async () => { await skip(); await mouse(784, 420); }, 1500);
  await step('take-pipe', async () => { await skip(); await mouse(704, 584); }, 1200);
  await step('take-hook', async () => { await skip(); await mouse(1060, 460); }, 1200);
  await step('take-can', async () => { await skip(); await mouse(600, 460); }, 1200);
  await step('lantern', async () => { await skip(); await press('Space', ' ', 32); await move(1124, 520); }, 1600);
  await step('hook-rope', async () => { await skip(); await useItem(1, 1220, 470); }, 1600);
  await step('pipe-bram', async () => { await skip(); await useItem(0, 784, 420); }, 1500);
  await step('talk-again', async () => { await skip(); await mouse(784, 420); }, 1500);
  await step('key-door', async () => { await skip(); await useItem(2, 238, 470); }, 2600);
  await step('in-study', async () => { await skip(); }, 600);
  await step('oil-barrel', async () => { await skip(); await useItem(1, 334, 450); }, 1500);
  await step('desk-early', async () => { await skip(); await mouse(850, 450); }, 1500);
  await step('calendar-echo', async () => { await skip(); await move(700, 400); }, 1800);
  await step('desk-open', async () => { await skip(); await mouse(850, 450); }, 1700);
  await step('stair', async () => { await skip(); await press('Space', ' ', 32); await mouse(1196, 300); }, 2400);
  const inv = await evaluate('JSON.stringify(window.__inv ?? null)');
  if (inv) console.log(inv);
  await step('reservoir', async () => { await skip(); await useItem(2, 468, 460); }, 1600);
  await step('lens', async () => { await skip(); await useItem(3, 640, 260); }, 1600);
  await step('wick', async () => { await skip(); await useItem(2, 640, 450); }, 1600);
  await step('light', async () => { await skip(); await useItem(1, 640, 450); }, 1800);
  await step('crank', async () => { await skip(); await mouse(840, 450); }, 2600);
  await step('ending', async () => { await skip(); }, 9000);
} else {
  const shots = JSON.parse(readFileSync(opt('--shots', 'shots.json'), 'utf8'));
  const dir = opt('--dir', 'screenshots');
  mkdirSync(dir, { recursive: true });
  for (const s of shots) {
    await cdp('Page.navigate', { url: site + s.query });
    for (let i = 0; i < 100 && !(await evaluate('window.__shotReady === true')); i += 1) await wait(100);
    await wait(150);
    console.log(await saveJpeg(join(dir, s.name)), '|', await line());
  }
}
console.log(pageErrors.length ? `PAGE ERRORS:\n${pageErrors.join('\n')}` : 'no page errors');
socket.close();
browser.kill();
process.exit(0);
