// WHAT HAPPENS NEXT, interactive edition: the film's own shaders, drawn live, with the pointer wired in.
// URL options: ?t=seconds (start there)  &lab=2b (open that shot's simulation as a lab)  &video=1 (play the recording instead)
//   &scale=0.5 (render smaller, for slow graphics cards; 1 for full size on a touch screen)  &auto=1 (start silently, no click: for testing)
import { createEngine } from "./engine.js";

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
const canvas = $("c"), veil = $("veil"), begin = $("begin");
const never = () => new Promise(() => {});   // nothing after an await of this can run
const fail = (msg) => {   // says why, and offers the recording
  veil.querySelector("div").innerHTML = '<h1>WHAT HAPPENS NEXT</h1><p class="err">' + msg + '</p><p class="how"><a href="?video=1">Watch the recording instead</a></p>';
  return never();
};
if (q.has("video")) {     // the film as a recording (film.mp4, 720p): for a browser that cannot draw it live, or a viewer who prefers it
  document.body.className = "video";
  $("stage").innerHTML = '<video controls autoplay playsinline crossorigin="anonymous" src="https://0x4d44.github.io/media/what-happens-next/film.mp4"><track kind="captions" srclang="en" label="English" src="film.vtt"></video>';
  await never();
}
const unpack = async (buf) => {   // text.bin.gz, unless the server has already unpacked it
  const u = new Uint8Array(buf);
  return u[0] === 0x1f && u[1] === 0x8b ? new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()) : u;
};
const mmss = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");

if (!navigator.gpu) await fail("This page draws the film live with WebGPU, which this browser does not offer. Open it in a current Chrome or Edge.");
const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
if (!adapter) await fail("This page draws the film live with WebGPU, and no graphics adapter is available to it on this machine.");
const device = await adapter.requestDevice({ requiredFeatures: adapter.features.has("float32-filterable") ? ["float32-filterable"] : [] });
device.addEventListener("uncapturederror", (e) => console.error("GPU error:", e.error.message));

const [tl, shaders, text] = await Promise.all([
  fetch("timeline.json").then((r) => r.json()), fetch("shaders.json").then((r) => r.json()),
  fetch("text.bin.gz").then((r) => r.arrayBuffer()).then(unpack),
]);
const scale = Number(q.get("scale") ?? (matchMedia("(pointer: coarse)").matches ? 0.5 : 1));   // phones and tablets draw at half size
const format = navigator.gpu.getPreferredCanvasFormat();
const eng = await createEngine(device, tl, { common: shaders.common, loadScene: async (n) => shaders.scenes[n], text, finalFormat: format, scale });
canvas.width = eng.W; canvas.height = eng.H;
const ctx = canvas.getContext("webgpu");
ctx.configure({ device, format, alphaMode: "opaque" });

// ---- the clock: the soundtrack when it plays, the wall clock otherwise ----
const audio = new Audio("https://0x4d44.github.io/media/what-happens-next/mix.mp3");
audio.preload = "auto";
let started = false, playing = false, t = Math.min(Number(q.get("t") ?? 0), tl.total - 0.1), wall = performance.now(), drift = 0, silent = q.has("auto"), soundWait = 0, askAt = 0, asked = 0;
let lab = null, labClock = 0;   // a simulation opened as a lab; seconds spent in it
audio.addEventListener("error", () => { silent = true; });   // no soundtrack: the film runs on the wall clock
const wholeSound = async () => {   // a stream cannot seek on a server without range requests: fetch the soundtrack whole, once, and seek in the copy
  audio.src = URL.createObjectURL(await (await fetch("https://0x4d44.github.io/media/what-happens-next/mix.mp3")).blob());
  audio.currentTime = t;
  if (playing && !stalled) audio.play().catch(() => { silent = true; });
};
const setPlaying = (on) => {
  if (on) leaveLab();
  playing = on;
  if (!silent) { if (on) { audio.currentTime = t; audio.play().catch(() => { silent = true; }); } else audio.pause(); }
  $("play").textContent = on ? "Pause" : "Play";
  hint();
};
const hint = () => {
  const msg = stalled ? "Preparing this scene" : broken ? "This scene could not be drawn on this graphics card" : lab ? "" : soundWait > 1 ? "Loading the sound" : !started || playing ? ""
    : LABS.some((L) => L.shot === eng.at(t).a.id) ? "Paused  ·  this scene is a real simulation: open Labs to act on it" : "Paused  ·  the picture is still live: move the pointer over it";
  if (msg) $("hint").textContent = msg;
  $("hint").classList.toggle("show", !!msg);
};

// ---- scenes compile one at a time while the film plays: the one on screen first, then the rest in film order ----
// (a browser can take seconds to compile each scene the first time; it caches them for the next visit)
const order = [...new Set(tl.shots.map((s) => s.scene))], failed = new Set();
const drawable = (s) => !s || eng.has(s.scene);
let stalled = false, broken = false;
(async () => {
  for (;;) {
    const i = Math.max(0, tl.shots.findIndex((s) => s.id === eng.at(t).a.id));
    const want = [...tl.shots.slice(i).map((s) => s.scene), ...order].find((n) => !eng.has(n) && !failed.has(n));
    if (!want) break;
    for (const f of await eng.prepare([want])) { failed.add(f.name); console.error(f.error); }
    document.documentElement.dataset.scenes = order.filter((n) => eng.has(n)).length + "/" + order.length;   // progress, for anyone curious
    const { a, b } = eng.at(t);
    if (!started && drawable(a) && drawable(b)) { begin.disabled = false; begin.textContent = "Begin"; begin.onclick = start; begin.focus(); if (q.has("auto")) start(); }
  }
})();
const seek = (to) => { leaveLab(); t = Math.max(0, Math.min(tl.total - 0.05, to)); if (!silent) audio.currentTime = t; hint(); };

// ---- labs: the seven real simulations, opened for the viewer to act on ----
// The film stops at one moment of the shot (at: seconds into it) and the simulation runs on from there. The order of a
// lab's tools is the number its scene's sim() reads (TOOL, USE in common.wgsl).
const LABS = [
  { shot: "1a", at: 19, name: "Bacteria and a smell", say: "Sixty cells. Each can only compare now with a moment ago.", tools: [["Food", "Press anywhere to put the food there."], ["Repellent", "Press to put something they avoid there."]] },
  { shot: "2b", at: 25, name: "Slime mould", say: "One rule: tubes that carry more flow grow thicker.", tools: [["Food", "Press on the land to drop an oat flake. The mould spreads out to find it, then keeps only the tubes it needs."], ["Wall", "Drag a wall across the tubes. The flow finds another way."]] },
  { shot: "2c", at: 17, speed: 0.25, name: "Turing's patterns", say: "Two chemicals, reacting and spreading.", tools: [["Wound", "Drag to cut the pattern away. It grows back."], ["Seed", "Drag to drip activator where there is none."]] },
  { shot: "4a", at: 24.3, name: "Neurons", say: "An excitable membrane: all or nothing.", tools: [["Spark", "Press on a cell or one of its branches to set off a spike."], ["Numb", "Drag across a fibre. Spikes die there until it wears off."]] },
  { shot: "5b", at: 15, name: "Flock and ants", say: "Each bird watches seven neighbours. Each ant follows scent.", tools: [["Falcon", "You are the falcon. Fly through the flock."], ["Call", "Hold to draw the flock to you."], ["Scent", "Paint scent along the long bridge. The ants follow it while it lasts. Then the short way wins again."]] },
  { shot: "8c", at: 5.5, speed: 0.3, name: "A memory that dreams", say: "One network holding three pictures.", tools: [["Smudge", "Drag to scramble part of the picture. The network fills it back in."], ["Track", "Hold to remind it of the track."], ["Face", "Hold to remind it of the face."], ["Hills", "Hold to remind it of the hills."], ["Fever", "Hold to heat the network until the memory melts. Let go, and see where it settles."]] },
  { shot: "9b", at: 22, name: "A network learning", say: "337 numbers, nudged to be less wrong.", tools: [["Gold", "Drag in the square to add gold points. The network redraws its boundary."], ["Blue", "Drag in the square to add blue points."], ["Rub out", "Drag to remove points."], ["Shake", "Hold to scramble the weights. It has to learn again."]] },
].filter((L) => tl.shots.some((s) => s.id === L.shot));
const showLab = () => {
  document.body.classList.toggle("lab", !!lab);
  if (lab) {
    $("labName").textContent = lab.name; $("labHow").textContent = lab.tools[lab.tool][1];
    $("labTools").innerHTML = lab.tools.map((x, i) => '<button class="btn' + (i === lab.tool ? " on" : "") + '" aria-pressed="' + (i === lab.tool) + '">' + esc(x[0]) + "</button>").join("");
    $("labTools").querySelectorAll("button").forEach((b, i) => (b.onclick = () => { lab.tool = i; showLab(); }));
  }
  hint();
};
function leaveLab() { if (lab) { lab = null; eng.resetSims(); showLab(); } }   // what the viewer did is undone: the film goes on as written
const enterLab = (L) => {
  const s = tl.shots.find((x) => x.id === L.shot);
  seek(s.start + L.at); setPlaying(false);
  lab = { ...L, tool: 0 }; labClock = 0; eng.resetSims();
  if (panel) openPanel(panel);
  showLab();
};
$("labAgain").onclick = () => { eng.resetSims(); labClock = 0; };
$("labBack").onclick = () => setPlaying(true);

// ---- pointer ----
const mouse = { x: 0, y: 0, on: 0, target: 0, down: 0, fx: 0, fy: 0 };   // fx, fy: where a drag was at the last frame
const toP = (e) => { const r = canvas.getBoundingClientRect(); mouse.x = ((e.clientX - r.left) / r.width * 2 - 1) * (tl.w / tl.h); mouse.y = 1 - (e.clientY - r.top) / r.height * 2; };
canvas.addEventListener("pointermove", (e) => { toP(e); mouse.target = 1; });
canvas.addEventListener("pointerdown", (e) => { toP(e); mouse.target = 1; mouse.down = 1; mouse.fx = mouse.x; mouse.fy = mouse.y; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointerup", () => { mouse.down = 0; });
canvas.addEventListener("pointerleave", () => { mouse.target = 0; mouse.down = 0; });

// ---- chrome ----
let idleAt = 0;
const wake = () => { document.body.classList.remove("idle"); idleAt = performance.now() + 3200; };
addEventListener("pointermove", wake); addEventListener("pointerdown", wake); addEventListener("keydown", wake);
const seekEl = $("seek"), fill = seekEl.querySelector(".fill"), knob = seekEl.querySelector(".knob");
for (const c of tl.chapters) { const k = document.createElement("div"); k.className = "tick"; k.style.left = (c.t / tl.total * 100) + "%"; seekEl.appendChild(k); }
const seekTo = (e) => { const r = seekEl.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * tl.total); };
seekEl.addEventListener("pointerdown", (e) => { seekTo(e); seekEl.setPointerCapture(e.pointerId); seekEl.onpointermove = seekTo; });
seekEl.addEventListener("pointerup", () => { seekEl.onpointermove = null; });
$("play").onclick = () => setPlaying(!playing);
$("bFull").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
let capsOn = false, panel = "";
$("bCaps").onclick = () => { capsOn = !capsOn; $("bCaps").classList.toggle("on", capsOn); $("bCaps").setAttribute("aria-pressed", capsOn); };
const openPanel = (which) => {
  panel = panel === which ? "" : which; shownShot = null;
  $("panel").classList.toggle("open", !!panel); $("panelTitle").textContent = { chap: "Chapters", lab: "Labs" }[panel] ?? "Sources";
  for (const [id, w] of [["bSrc", "src"], ["bChap", "chap"], ["bLab", "lab"]]) { $(id).classList.toggle("on", panel === w); $(id).setAttribute("aria-pressed", panel === w); }
};
$("bSrc").onclick = () => openPanel("src"); $("bChap").onclick = () => openPanel("chap"); $("bLab").onclick = () => openPanel("lab"); $("bClose").onclick = () => openPanel(panel);
const chapterAt = (time) => { let c = tl.chapters[0]; for (const x of tl.chapters) if (x.t <= time + 0.01) c = x; return c; };
const jumpChapter = (d) => { const i = tl.chapters.indexOf(chapterAt(t)); seek(tl.chapters[Math.max(0, Math.min(tl.chapters.length - 1, i + d))].t); };
addEventListener("keydown", (e) => {
  if (!started || e.target.closest?.("aside")) return;
  const k = e.key;
  if (k === " ") { setPlaying(!playing); e.preventDefault(); }
  else if (k === "ArrowRight") seek(t + 10); else if (k === "ArrowLeft") seek(t - 10);
  else if (k === "]") jumpChapter(1); else if (k === "[") jumpChapter(-1);
  else if (k === "c") $("bCaps").click(); else if (k === "s") openPanel("src"); else if (k === "m") openPanel("chap"); else if (k === "l") openPanel("lab"); else if (k === "f") $("bFull").click();
  else if (lab && k === "Escape") setPlaying(true); else if (lab && k === "r") $("labAgain").click();
  else if (lab && lab.tools[+k - 1]) { lab.tool = +k - 1; showLab(); }
});

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let shownShot = null, shownCount = -1;
function renderPanel(shot) {
  const body = $("panelBody");
  if (panel === "chap") {
    if (shownShot === "chap") { const now = chapterAt(t); body.querySelectorAll(".chap").forEach((b, i) => b.classList.toggle("now", tl.chapters[i] === now)); return; }
    shownShot = "chap";
    body.innerHTML = "<h3>Go to</h3>" + tl.chapters.map((c, i) => '<button class="chap" data-i="' + i + '"><span class="n">' + esc(c.numeral) + "</span><span>" + esc(c.title) + '</span><span class="t">' + mmss(c.t) + "</span></button>").join("");
    body.querySelectorAll(".chap").forEach((b) => (b.onclick = () => seek(tl.chapters[+b.dataset.i].t)));
    return;
  }
  if (panel === "lab") {
    if (shownShot === "lab") return;
    shownShot = "lab";
    body.innerHTML = '<p class="say">Seven scenes in this film are not animations. They are simulations, computed as you watch. Open one and act on it: the film waits.</p>' +
      LABS.map((L) => '<button class="chap lab"><span>' + esc(L.name) + "<small>" + esc(L.say) + '</small></span><span class="t">' + esc(L.tools.map((x) => x[0]).join("  ·  ")) + "</span></button>").join("");
    body.querySelectorAll(".chap").forEach((b, i) => (b.onclick = () => enterLab(LABS[i])));
    return;
  }
  const seen = shot.cited.filter((c) => c.t <= t).length;
  if (shownShot === shot.id && shownCount === seen) return;
  shownShot = shot.id; shownCount = seen;
  const refs = shot.cited.map((c) => c.refs.length ? c.refs.map((r) =>
    '<div class="ref ' + c.tier + (c.t > t ? " later" : "") + '"><div class="tier">' + esc(tl.tiers[c.tier]) + '</div><div class="title">' + (r.link ? '<a target="_blank" rel="noopener" href="' + esc(r.link) + '">' + esc(r.title) + "</a>" : esc(r.title)) + '</div><div class="where">' + esc(r.who) + "  ·  " + esc(r.where) + "</div></div>").join("")
    : '<div class="ref ' + c.tier + (c.t > t ? " later" : "") + '"><div class="tier">' + esc(tl.tiers[c.tier]) + '</div><div class="title">' + esc(c.text) + "</div></div>").join("");
  body.innerHTML = "<h3>Cited in this scene</h3>" + (refs || '<p class="where" style="color:var(--dim)">Nothing is cited in this scene.</p>') +
    '<h3>The marks</h3><div class="key"><b style="color:var(--E)">Established</b><span>replicated or textbook science</span><b style="color:var(--C)">Contested</b><span>a serious position that serious researchers dispute</span>' +
    '<b style="color:var(--S)">Speculative</b><span>an informed guess, a model or a forecast</span><b style="color:var(--R)">Reported</b><span>a recent incident or lab report, not yet peer reviewed</span></div>';
}

// ---- the loop ----
function tick(now) {
  const dt = Math.min(0.1, (now - wall) / 1000); wall = now;
  const { a, b, mix } = eng.at(t), shot = b && mix > 0.5 ? b : a, ch = chapterAt(t);
  const ok = drawable(a) && drawable(b), bad = [a, b].some((s) => s && failed.has(s.scene)), wait = !ok && !bad;
  if (wait !== stalled || bad !== broken) {           // the film waits for a scene that is still compiling
    stalled = wait; broken = bad;
    if (!silent && playing) { if (stalled) audio.pause(); else { audio.currentTime = t; audio.play().catch(() => { silent = true; }); } }
    hint();
  }
  if (playing && !stalled) {
    const waited = soundWait > 1;
    if (silent) t += dt;
    else if (Math.abs(audio.currentTime - t) < 0.75) {  // the sound is where the film is: follow it, and wait for it while it buffers
      audio.muted = false;
      if (!audio.paused && audio.readyState > 2) { t = audio.currentTime; soundWait = 0; } else soundWait += dt;
    } else {                                            // the sound could not jump here (a server without range requests, until the whole file has arrived):
      audio.muted = true; soundWait = 0; t += dt;       // the film goes on without it, and asks again every second
      if (now > askAt) { askAt = now + 1000; audio.currentTime = t; if (++asked === 3) wholeSound(); }
    }
    if (soundWait > 1 !== waited) hint();
    if (t >= tl.total - 0.06) { t = tl.total - 0.06; setPlaying(false); }
  } else if (!playing) drift += dt;                   // paused: ambient motion and simulations carry on
  if (lab) labClock += dt;
  mouse.on += (mouse.target - mouse.on) * Math.min(1, dt * 6);
  const on = eng.at(t);                               // the clock may just have stepped into a shot that is not ready: the next tick stalls for it
  if (drawable(on.a) && drawable(on.b)) {
    // a paused simulation runs on at the film's rate whatever the screen's (a lab may slow it, so that what it does can be followed)
    const ran = eng.frame(t, ctx.getCurrentTexture().createView(), { mouse: [mouse.x, mouse.y, mouse.on, mouse.down], from: mouse.down ? [mouse.fx, mouse.fy] : undefined, drift,
      hold: playing ? 0 : dt * tl.fps * (lab?.speed ?? 1), budget: 30, lab: lab && [1, lab.tool, labClock, 0], text: !lab });
    if (playing || ran) { mouse.fx = mouse.x; mouse.fy = mouse.y; }   // the simulation has seen the pointer's path up to here
  }
  fill.style.width = knob.style.left = (t / tl.total * 100) + "%";
  seekEl.setAttribute("aria-valuenow", Math.round(t / tl.total * 100)); seekEl.setAttribute("aria-valuetext", mmss(t) + ", " + ch.title);
  $("where").innerHTML = (ch.numeral ? esc(ch.numeral) + " &nbsp;" : "") + esc(ch.title) + "<small>" + mmss(t) + " / " + mmss(tl.total) + "</small>";
  $("caps").textContent = capsOn && !lab ? (shot.caps.find((c) => t >= c[0] && t <= c[1]) ?? [0, 0, ""])[2] : "";
  if (panel) renderPanel(shot);
  if (playing && now > idleAt && !panel) document.body.classList.add("idle");
  requestAnimationFrame(tick);
}
function start() {
  if (started) return;
  started = true; veil.classList.add("gone"); wake();
  const L = LABS.find((x) => x.shot === q.get("lab"));
  if (L) enterLab(L); else setPlaying(true);
}
requestAnimationFrame(tick);
