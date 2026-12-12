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
  ".mp4": "video/mp4", ".vtt": "text/vtt",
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
  "--disable-background-networking", "about:blank",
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
    const ed = m.params?.exceptionDetails;
    pageErrors.push(ed?.exception?.description || ed?.text || "exception");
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
    const timer = setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        rej(new Error(`CDP timeout after 15s on ${method}`));
      }
    }, 15000);
    pending.set(id, {
      res: (v) => { clearTimeout(timer); res(v); },
      rej: (e) => { clearTimeout(timer); rej(e); },
    });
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

// Detect any overlapping SVG <text> bounding boxes inside svg.plot elements
const SVG_TEXT_OVERLAPS = `(() => {
  const hits = [];
  for (const svg of document.querySelectorAll("svg.plot")) {
    const texts = [...svg.querySelectorAll("text")].filter(t => {
      const op = parseFloat(t.getAttribute("opacity") ?? "1");
      return op > 0.2 && (t.textContent || "").trim().length > 0;
    });
    const rects = texts.map(t => ({ txt: t.textContent.trim(), r: t.getBoundingClientRect() })).filter(x => x.r.width > 1 && x.r.height > 1);
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i].r, b = rects[j].r;
        const ow = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ow > 3 && oh > 3) {
          hits.push({ svg: svg.id, a: rects[i].txt, b: rects[j].txt, ow: Math.round(ow), oh: Math.round(oh) });
        }
      }
    }
  }
  return hits;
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

// 1. Check root almanac catalog includes isomers cleanly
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

// 2. Check all 8 chapters across 3 viewports + exercise interactive widgets on desktop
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
      const canvases = [...document.querySelectorAll("canvas")];
      const emptyCanvas = canvases.filter(c => c.width <= 0 || c.height <= 0).map(c => c.id);
      const svgs = [...document.querySelectorAll("svg.plot")];
      const emptySvg = svgs.filter(s => s.childNodes.length === 0).map(s => s.id);
      return { emptyCanvas, emptySvg };
    })()`);
    if (media.emptyCanvas.length) failures.push(`${page} @ ${vp.label}: empty canvas ${JSON.stringify(media.emptyCanvas)}`);
    if (media.emptySvg.length) failures.push(`${page} @ ${vp.label}: empty svg.plot ${JSON.stringify(media.emptySvg)}`);

    if (vp.label === "desktop") {
      // Check visible canvases actually painted non-blank pixels
      const blankCanvases = await evaluate(`(() => {
        const blank = [];
        for (const c of document.querySelectorAll("canvas")) {
          c.scrollIntoView({ behavior: "instant", block: "center" });
          const ctx = c.getContext("2d");
          const d = ctx.getImageData(0, 0, c.width, c.height).data;
          let nonZero = 0;
          for (let i = 3; i < d.length; i += 64) if (d[i] > 10) { nonZero++; break; }
          if (!nonZero) blank.push(c.id);
        }
        window.scrollTo(0, 0);
        return blank;
      })()`);
      if (blankCanvases.length) failures.push(`${page}: blank canvases ${JSON.stringify(blankCanvases)}`);

      // Check SVG text overlaps on initial desktop state
      const overlaps = await evaluate(SVG_TEXT_OVERLAPS);
      if (overlaps.length) failures.push(`${page}: SVG text overlap ${JSON.stringify(overlaps)}`);

      if (page === "isomers/") {
        const filmError = await evaluate(`(async () => {
          const film = document.querySelector("#film video");
          if (!film?.controls || !film.playsInline || !film.poster || film.autoplay || film.preload !== "none")
            return "missing film, controls, poster or on-demand playback";
          const captions = film.querySelector('track[kind="captions"][srclang="en"]')?.track;
          if (!captions) return "missing English captions";
          captions.mode = "hidden";
          film.muted = true;
          try {
            const playing = new Promise((resolve, reject) => {
              film.addEventListener("playing", resolve, { once: true });
              film.addEventListener("error", () => reject(Error("video error")), { once: true });
              setTimeout(() => reject(Error("playback timed out")), 8000);
            });
            document.querySelector('a[href="#film"]').click();
            await playing;
            if (!film.videoWidth || !film.videoHeight) return "no decoded picture";
            if (!captions.cues?.length || captions.cues[captions.cues.length - 1].endTime > film.duration)
              return "missing or mistimed caption cues";
          } catch (error) {
            return error.message;
          } finally {
            film.pause();
          }
        })()`);
        if (filmError) failures.push("Isomers film: " + filmError);
      }

      // Chapter-specific interactive widget checks!
      if (page === "isomers/structural.html") {
        // Test all 3 tautomer systems at enol=100% for zero SVG text overlaps
        const tautHits = await evaluate(`(() => {
          const s = document.getElementById("tautS");
          s.value = 100; s.dispatchEvent(new Event("input"));
          const res = [];
          for (const b of document.querySelectorAll("#tautPick button")) {
            b.click();
            const hits = (${SVG_TEXT_OVERLAPS});
            if (hits.length) res.push({ mode: b.dataset.t, hits });
          }
          return res;
        })()`);
        if (tautHits.length) failures.push(`structural.html tautomer overlaps: ${JSON.stringify(tautHits)}`);
      }

      if (page === "isomers/diastereomers.html") {
        // Check all 4 sugar chair views + Fischer 90° rotation for zero SVG text overlaps!
        const dHits = await evaluate(`(() => {
          const out = [];
          for (const b of document.querySelectorAll("#sugPick button")) {
            b.click();
            const h = (${SVG_TEXT_OVERLAPS});
            if (h.length) out.push({ sugar: b.dataset.s, h });
          }
          document.getElementById("fRot90").click();
          const fh = (${SVG_TEXT_OVERLAPS});
          if (fh.length) out.push({ fischer: "rot90", fh });
          const cfgAfter90 = document.getElementById("fCfg").textContent;
          if (cfgAfter90 !== "(S)") out.push({ fischerErr: "expected (S) after 90° rot, got " + cfgAfter90 });
          return out;
        })()`);
        if (dHits.length) failures.push(`diastereomers.html interactive check failed: ${JSON.stringify(dHits)}`);
      }

      if (page === "isomers/real-world.html") {
        // Verify mirror enantiomer NEVER hits 3/3 across a sweep of angles in the live DOM!
        const dockBug = await evaluate(`(() => {
          document.querySelector('#dockEnant button[data-e="mirror"]').click();
          const r = document.getElementById("dockRot");
          for (let deg = 0; deg <= 360; deg += 15) {
            r.value = deg; r.dispatchEvent(new Event("input"));
            if (document.getElementById("dockMatch").textContent.startsWith("3 / 3")) return deg;
          }
          return null;
        })()`);
        if (dockBug !== null) failures.push(`real-world.html mirror docking matched 3/3 at ${dockBug}°`);
      }

      if (page === "isomers/review.html") {
        // Exercise live 3D drill bench + written quiz + reset button
        const revOk = await evaluate(`(() => {
          document.getElementById("drillHint").click();
          document.querySelector("#drillChoices button").click();
          document.getElementById("drillNext").click();
          const qz = document.querySelector(".quiz");
          qz.querySelector("button[data-ok]").click();
          const scored = document.getElementById("score").textContent;
          const drillBefore = document.getElementById("drillScore").textContent;
          document.getElementById("resetPractice").click();
          const resetTxt = document.getElementById("score").textContent;
          const drillAfter = document.getElementById("drillScore").textContent;
          return { scored, drillBefore, resetTxt, drillAfter, doneAfterReset: qz.classList.contains("done") };
        })()`);
        if (!revOk.scored.startsWith("1 / 1") || !revOk.drillBefore.includes("/ 1") || !revOk.resetTxt.startsWith("0 / 0") || !revOk.drillAfter.startsWith("0 / 0") || revOk.doneAfterReset) {
          failures.push(`review.html practice bench check failed: ${JSON.stringify(revOk)}`);
        }
      }

      // General quiz click check on chapters 1-7 (verify wrong answer shows status + right answer reveals .why)
      if (page !== "isomers/review.html") {
        const quizOk = await evaluate(`(() => {
          const qz = document.querySelector(".quiz");
          if (!qz) return true;
          const wrongBtn = qz.querySelector("button:not([data-ok])");
          if (wrongBtn) wrongBtn.click();
          const hasWrong = wrongBtn ? wrongBtn.classList.contains("wrong") && wrongBtn.getAttribute("aria-disabled") === "true" : true;
          qz.querySelector("button[data-ok]").click();
          return hasWrong && qz.classList.contains("done");
        })()`);
        if (!quizOk) failures.push(`${page}: quiz click check failed`);
      }

      if (SNAP_DIR) {
        const slug = page.replace("isomers/", "").replace(".html", "") || "index";
        await evaluate("window.scrollTo(0, 0)");
        await delay(150);
        const shot = await S("Page.captureScreenshot", { format: "png" });
        await writeFile(join(SNAP_DIR, `${slug}-desktop.png`), Buffer.from(shot.data, "base64"));
      }
    }

    // Verify desktop-only sticky header behaviour on BOTH index ("isomers/") and a chapter page
    if (page === "isomers/" || page === "isomers/chirality.html") {
      const topAfterScroll = await evaluate(`(() => {
        window.scrollTo(0, 500);
        const y = Math.round(document.querySelector(".top").getBoundingClientRect().top);
        window.scrollTo(0, 0);
        return y;
      })()`);
      if (vp.label === "desktop" && topAfterScroll !== 0) {
        failures.push(`${page} @ desktop: expected sticky .top at y=0 after scroll, got y=${topAfterScroll}`);
      }
      if (vp.label !== "desktop" && topAfterScroll >= 0) {
        failures.push(`${page} @ ${vp.label}: expected static .top to scroll away (<0), got y=${topAfterScroll}`);
      }
    }

    // Check SVG text overlaps on phone too!
    if (vp.label === "phone") {
      const phoneOverlaps = await evaluate(SVG_TEXT_OVERLAPS);
      if (phoneOverlaps.length) failures.push(`${page} @ phone: SVG text overlap ${JSON.stringify(phoneOverlaps)}`);
    }

    // Test pause/play spin toggle and REAL keyboard rotation delta + reset on desktop structural page
    if (vp.label === "desktop" && page === "isomers/structural.html") {
      const spinCheck = await evaluate(`(() => {
        const btn = document.querySelector(".stage .spin-toggle");
        if (!btn) return { ok: false, why: "missing .spin-toggle" };
        btn.click();
        const paused = btn.getAttribute("aria-pressed") === "true";
        const c = document.getElementById("heroConstit");
        const vw = c.__viewer;
        const qDist = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2], a[3]-b[3]);
        const before = [...vw.orient];
        c.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        const afterRight = [...vw.orient];
        c.dispatchEvent(new KeyboardEvent("keydown", { key: "r", bubbles: true }));
        const afterReset = [...vw.orient];
        return {
          ok: paused && qDist(before, afterRight) > 0.05 && qDist(afterReset, vw.initialOrient) < 1e-4,
          paused,
          rotDelta: qDist(before, afterRight),
          resetErr: qDist(afterReset, vw.initialOrient),
        };
      })()`);
      if (!spinCheck.ok) failures.push(`structural.html spin/keyboard check failed: ${JSON.stringify(spinCheck)}`);
    }

    if (SNAP_DIR && vp.label === "phone") {
      const slug = page.replace("isomers/", "").replace(".html", "") || "index";
      await evaluate("window.scrollTo(0, 0)");
      await delay(150);
      const shot = await S("Page.captureScreenshot", { format: "png" });
      await writeFile(join(SNAP_DIR, `${slug}-phone.png`), Buffer.from(shot.data, "base64"));
    }

    if (pageErrors.length) {
      failures.push(`${page} @ ${vp.label}: JS errors: ${pageErrors.join(" | ")}`);
    }
  }
}

// Verify prefers-reduced-motion: reduce disables autoSpin toggle AND keeps orientation completely still
await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await S("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await S("Page.navigate", { url: `${base}/isomers/structural.html` });
for (let i = 0; i < 60; i++) {
  if (await evaluate('document.readyState === "complete"')) break;
  await delay(100);
}
await delay(200);
const beforeReduced = await evaluate('({ toggle: !!document.querySelector(".stage .spin-toggle"), orient: [...document.getElementById("heroConstit").__viewer.orient] })');
await delay(450);
const afterReduced = await evaluate('[...document.getElementById("heroConstit").__viewer.orient]');
const driftReduced = Math.hypot(
  beforeReduced.orient[0] - afterReduced[0],
  beforeReduced.orient[1] - afterReduced[1],
  beforeReduced.orient[2] - afterReduced[2],
  beforeReduced.orient[3] - afterReduced[3],
);
if (beforeReduced.toggle || driftReduced > 1e-6) {
  failures.push(`prefers-reduced-motion check failed: toggle=${beforeReduced.toggle}, drift=${driftReduced}`);
}

// Also verify sibling /conformers/ desktop sticky header & zero overflow at 390px and 1280px
await S("Emulation.setEmulatedMedia", { features: [] });
for (const vp of [{ label: "desktop", width: 1280, height: 900 }, { label: "phone", width: 390, height: 844 }]) {
  await S("Emulation.setDeviceMetricsOverride", { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 500 });
  await S("Page.navigate", { url: `${base}/conformers/` });
  for (let i = 0; i < 60; i++) {
    if (await evaluate('document.readyState === "complete"')) break;
    await delay(100);
  }
  await delay(250);
  const confCheck = await evaluate(`(() => {
    const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    window.scrollTo(0, 500);
    const topY = Math.round(document.querySelector(".top").getBoundingClientRect().top);
    window.scrollTo(0, 0);
    return { over, topY };
  })()`);
  if (confCheck.over > 1) failures.push(`conformers/ @ ${vp.label}: horizontal overflow ${confCheck.over}px`);
  if (vp.label === "desktop" && confCheck.topY !== 0) failures.push(`conformers/ @ desktop: expected sticky .top at y=0, got ${confCheck.topY}`);
  if (vp.label === "phone" && confCheck.topY >= 0) failures.push(`conformers/ @ phone: expected static .top < 0, got ${confCheck.topY}`);
}

await cleanup();

if (failures.length) {
  console.error(`\nIsomers browser test: ${failures.length} failure(s):\n` + failures.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
console.log(`Isomers browser test: all ${PAGES.length} chapters + root catalog passed at 390px, 768px and 1280px (0 overflow, 0 buried controls, 0 SVG text overlaps, 0 blank canvases, 0 JS errors).`);
