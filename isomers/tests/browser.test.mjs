import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import os, { tmpdir } from "node:os";

try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* best effort */ }

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SNAP_DIR = process.env.ISOMERS_SNAP_DIR ? resolve(ROOT, process.env.ISOMERS_SNAP_DIR) : null;

const CHROME_CANDIDATES = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  process.env.CHROME_PATH,
].filter(Boolean);

const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".ico": "image/x-icon", ".json": "application/json",
};

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

let chromeBin = null;
for (const c of CHROME_CANDIDATES) {
  try { await readFile(c); chromeBin = c; break; } catch { /* next */ }
}
if (!chromeBin) {
  console.log("Isomers browser test: no Chrome found; skipping.");
  process.exit(0);
}

const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://local").pathname);
  const path = resolve(ROOT, (p.endsWith("/") ? `${p}index.html` : p).replace(/^[/\\]+/, ""));
  if (!path.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  let body;
  try { body = await readFile(path); } catch { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": MIME[extname(path)] ?? "application/octet-stream" }).end(body);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const probe = createServer();
await new Promise((r) => probe.listen(0, "127.0.0.1", r));
const port = probe.address().port;
await new Promise((r) => probe.close(r));

const profile = await mkdtemp(join(tmpdir(), "isomers-browser-"));
const chrome = spawn(chromeBin, [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  "--no-sandbox", "--no-first-run", "--no-default-browser-check", "--mute-audio",
  "--disable-background-networking", "--force-prefers-reduced-motion", "about:blank",
], { detached: process.platform !== "win32", stdio: "ignore", windowsHide: true });

let quitBrowser = null;
const cleanup = async () => {
  const exited = chrome.exitCode !== null || chrome.signalCode !== null ? Promise.resolve() : new Promise((r) => chrome.once("exit", r));
  quitBrowser?.().catch(() => {});
  const clean = quitBrowser && await Promise.race([exited.then(() => true), delay(5000).then(() => false)]);
  if (!clean && process.platform === "win32") spawnSync("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
  else if (!clean) try { process.kill(-chrome.pid, "SIGKILL"); } catch { /* gone */ }
  server.close();
  await rm(profile, { recursive: true, force: true }).catch(() => {});
};

let wsUrl;
for (let i = 0; i < 200; i++) {
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; break; }
  catch { await delay(100); }
}
if (!wsUrl) { await cleanup(); throw new Error("Chrome did not expose a debugging endpoint"); }

const sock = new WebSocket(wsUrl);
await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; });
let msgId = 0;
const pending = new Map();
const pageErrors = [];
sock.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown") {
    pageErrors.push(m.params?.exceptionDetails?.text || "exception");
  }
  if (m.method === "Runtime.consoleAPICalled" && m.params?.type === "error") {
    pageErrors.push((m.params.args || []).map((a) => a.value ?? a.description ?? "").join(" "));
  }
  if (!m.id || !pending.has(m.id)) return;
  const { res, rej } = pending.get(m.id);
  pending.delete(m.id);
  m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
};
const send = (method, params = {}, sessionId) =>
  new Promise((res, rej) => {
    const id = ++msgId;
    pending.set(id, { res, rej });
    sock.send(JSON.stringify({ id, method, params, sessionId }));
  });

quitBrowser = () => send("Browser.close");

const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (method, params) => send(method, params, sessionId);
await S("Page.enable");
await S("Runtime.enable");

const evaluate = async (expression) => {
  const r = await S("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || "eval error");
  return r.result.value;
};

const UNDER_PILL = `(() => {
  const de = document.documentElement;
  de.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  const host = [...de.querySelectorAll("*")].find(e => e.shadowRoot && e.shadowRoot.querySelector("a"));
  if (!host) return [];
  const b = host.getBoundingClientRect();
  if (!(b.width > 10 && b.width < 220)) return [];
  const out = [];
  for (const el of document.querySelectorAll("a, button, input, select, textarea, [role=button]")) {
    if (host.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const ow = Math.min(r.right, b.right) - Math.max(r.left, b.left);
    const oh = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
    if (ow < 6 || oh < 6) continue;
    out.push({ tag: el.tagName.toLowerCase(), text: (el.textContent || "").trim().slice(0, 40) });
  }
  return out;
})()`;

const PAGES = [
  "isomers/",
  "isomers/structural.html",
  "isomers/geometric.html",
  "isomers/chirality.html",
  "isomers/diastereomers.html",
  "isomers/beyond.html",
  "isomers/real-world.html",
  "isomers/review.html",
];

const VIEWPORTS = [
  { label: "phone", width: 390, height: 844, mobile: true },
  { label: "tablet", width: 768, height: 1024, mobile: false },
  { label: "desktop", width: 1280, height: 860, mobile: false },
];

if (SNAP_DIR) await mkdir(SNAP_DIR, { recursive: true });

const failures = [];

// 1. Check root almanac catalog includes isomers without errors
await S("Emulation.setDeviceMetricsOverride", { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });
await S("Page.navigate", { url: `${base}/` });
for (let i = 0; i < 60; i++) {
  if (await evaluate('document.readyState === "complete"')) break;
  await delay(100);
}
await delay(300);
const catCheck = await evaluate(`(() => {
  const entry = (window.ESSAYS || []).find(e => e.slug === "isomers");
  const onEd = (window.COLLECTIONS || []).some(c => c.id === "education" && c.slugs.includes("isomers"));
  const onSci = (window.COLLECTIONS || []).some(c => c.id === "science" && c.slugs.includes("isomers"));
  const sym = !!document.getElementById("ill-isomers");
  return { hasEntry: !!entry, onEd, onSci, sym };
})()`);
if (!catCheck.hasEntry || !catCheck.onEd || !catCheck.onSci || !catCheck.sym) {
  failures.push(`Root catalog check failed: ${JSON.stringify(catCheck)}`);
}

// 2. Check all 8 isomers chapters across phone, tablet, desktop
for (const page of PAGES) {
  for (const vp of VIEWPORTS) {
    pageErrors.length = 0;
    await S("Emulation.setDeviceMetricsOverride", {
      width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile,
    });
    await S("Page.navigate", { url: `${base}/${page}` });
    for (let i = 0; i < 80; i++) {
      if (await evaluate('document.readyState === "complete"')) break;
      await delay(100);
    }
    await delay(350);

    const over = await evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth");
    if (over > 1) failures.push(`${page} @ ${vp.label} (${vp.width}px): horizontal overflow ${over}px`);

    const buried = await evaluate(UNDER_PILL);
    if (buried.length) {
      failures.push(`${page} @ ${vp.label}: control under Almanac pill: ${JSON.stringify(buried)}`);
    }

    const media = await evaluate(`(() => {
      const canvases = [...document.querySelectorAll("canvas")].map(c => ({ id: c.id, w: c.width, h: c.height }));
      const emptyCanvas = canvases.filter(c => c.w <= 0 || c.h <= 0);
      const svgs = [...document.querySelectorAll("svg.plot")].map(s => ({ id: s.id, n: s.childNodes.length }));
      const emptySvg = svgs.filter(s => s.n === 0);
      return { canvases: canvases.length, emptyCanvas, svgs: svgs.length, emptySvg };
    })()`);
    if (media.emptyCanvas.length) failures.push(`${page} @ ${vp.label}: empty canvas ${JSON.stringify(media.emptyCanvas)}`);
    if (media.emptySvg.length) failures.push(`${page} @ ${vp.label}: empty svg.plot ${JSON.stringify(media.emptySvg)}`);

    // Interactive smoke test on desktop: click first quiz correct answer & verify .done
    if (vp.label === "desktop") {
      const quizOk = await evaluate(`(() => {
        const qz = document.querySelector(".quiz");
        if (!qz) return true;
        const okBtn = qz.querySelector("button[data-ok]");
        okBtn.click();
        return qz.classList.contains("done");
      })()`);
      if (!quizOk) failures.push(`${page}: quiz click did not mark .done`);

      if (SNAP_DIR) {
        const slug = page.replace("isomers/", "").replace(".html", "") || "index";
        const shot = await S("Page.captureScreenshot", { format: "png" });
        await writeFile(join(SNAP_DIR, `${slug}-desktop.png`), Buffer.from(shot.data, "base64"));
      }
    }
    if (vp.label === "phone" && SNAP_DIR && (page === "isomers/" || page === "isomers/chirality.html")) {
      const slug = page.replace("isomers/", "").replace(".html", "") || "index";
      const shot = await S("Page.captureScreenshot", { format: "png" });
      await writeFile(join(SNAP_DIR, `${slug}-phone.png`), Buffer.from(shot.data, "base64"));
    }

    if (pageErrors.length) {
      failures.push(`${page} @ ${vp.label}: JS errors: ${pageErrors.join(" | ")}`);
    }
  }
}

await cleanup();

if (failures.length) {
  console.error(`\nIsomers browser test: ${failures.length} failure(s):\n` + failures.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
console.log(`Isomers browser test: all ${PAGES.length} chapters + root catalog passed at 390px, 768px and 1280px (0 overflow, 0 buried controls, 0 JS errors).`);
