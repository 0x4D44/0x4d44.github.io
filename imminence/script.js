const canvas = document.getElementById("scene");
const context = canvas.getContext("2d");
const intro = document.getElementById("intro");
const gameUi = document.getElementById("game-ui");
const ending = document.getElementById("ending");
const beginButton = document.getElementById("begin");
const againButton = document.getElementById("again");
const discovery = document.getElementById("discovery");
const discoveryCopy = document.getElementById("discovery-copy");
const statusTitle = document.getElementById("status-title");
const progressCount = document.getElementById("progress-count");
const progressFill = document.getElementById("progress-fill");
const clock = document.getElementById("clock");
const soundToggle = document.getElementById("sound-toggle");
const hotspots = [...document.querySelectorAll(".hotspot")];

const observations = {
  porch: {
    copy: "The porch light comes on. It illuminates the things that were already there.",
    title: "The houses are ready.",
    phase: 1,
  },
  swing: {
    copy: "The swing moves once, with the patience of a clock that has forgotten the hour.",
    title: "The air has weight now.",
    phase: 2,
  },
  mailbox: {
    copy: "There is no mail. There is a small, warm sound inside the metal.",
    title: "Something has crossed the distance.",
    phase: 3,
  },
  puddle: {
    copy: "The puddle reflects a sky that is wider than the one above you.",
    title: "The street is remembering.",
    phase: 4,
  },
  sky: {
    copy: "Look up. The shape is not coming closer. You are learning its scale.",
    title: "There is plenty of time.",
    phase: 5,
  },
};

let width = 0;
let height = 0;
let ratio = Math.min(window.devicePixelRatio || 1, 2);
let started = false;
let completed = false;
let found = new Set();
let phase = 0;
let startTime = performance.now();
let audioContext = null;

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function roundRect(x, y, w, h, radius) {
  const r = Math.min(radius, w / 2, h / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

function drawSky(time) {
  const horizon = height * .66;
  const sunset = context.createLinearGradient(0, 0, 0, horizon);
  sunset.addColorStop(0, "#080f25");
  sunset.addColorStop(.44, "#172b4d");
  sunset.addColorStop(.78, phase > 2 ? "#315b70" : "#28516b");
  sunset.addColorStop(1, phase > 3 ? "#b5a4aa" : "#c09e9a");
  context.fillStyle = sunset;
  context.fillRect(0, 0, width, horizon + 2);

  const glow = context.createRadialGradient(width * .52, horizon * .93, 5, width * .52, horizon * .93, width * .56);
  glow.addColorStop(0, phase > 3 ? "rgba(233, 218, 169, .58)" : "rgba(247, 194, 143, .34)");
  glow.addColorStop(1, "rgba(233, 177, 149, 0)");
  context.fillStyle = glow;
  context.fillRect(0, height * .22, width, height * .64);

  const starCount = Math.floor(26 + phase * 11);
  for (let i = 0; i < starCount; i += 1) {
    const x = ((i * 157.3) % (width + 20)) - 10;
    const y = 40 + ((i * 71.7) % (horizon * .55));
    const twinkle = .28 + .22 * Math.sin(time / 850 + i * 2.4);
    context.fillStyle = `rgba(221, 233, 227, ${Math.max(.04, twinkle + phase * .035)})`;
    context.beginPath();
    context.arc(x, y, i % 7 === 0 ? 1.15 : .65, 0, Math.PI * 2);
    context.fill();
  }
}

function drawPresence(time) {
  const horizon = height * .66;
  const drift = Math.sin(time / 10000) * 8;
  const rise = Math.max(0, phase - 1) * 20;
  const cx = width * .73 + drift;
  const cy = horizon * .72 - rise;
  const scale = Math.min(width, height) / 780;
  context.save();
  context.translate(cx, cy);
  context.rotate(-.08 + Math.sin(time / 13000) * .012);
  context.scale(scale, scale);

  context.globalCompositeOperation = "screen";
  const halo = context.createRadialGradient(0, -42, 30, 0, -42, 320);
  halo.addColorStop(0, `rgba(178, 213, 216, ${.16 + phase * .018})`);
  halo.addColorStop(.45, "rgba(137, 185, 195, .08)");
  halo.addColorStop(1, "rgba(100, 144, 171, 0)");
  context.fillStyle = halo;
  context.beginPath();
  context.arc(0, -42, 320, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = `rgba(207, 221, 209, ${.34 + phase * .075})`;
  context.lineWidth = 1.3;
  context.shadowBlur = 20;
  context.shadowColor = "rgba(192, 225, 216, .65)";
  context.beginPath();
  context.ellipse(0, -30, 240 + phase * 10, 97 + phase * 4, -.22, Math.PI, Math.PI * 2);
  context.stroke();
  context.shadowBlur = 0;
  context.strokeStyle = `rgba(178, 183, 233, ${.2 + phase * .06})`;
  context.lineWidth = 14;
  context.beginPath();
  context.ellipse(0, -30, 252 + phase * 10, 103 + phase * 4, -.22, Math.PI * 1.01, Math.PI * 1.97);
  context.stroke();
  context.strokeStyle = `rgba(229, 211, 164, ${phase > 2 ? .16 : .06})`;
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(-8, -25, 205 + phase * 9, 75 + phase * 4, -.22, Math.PI * 1.02, Math.PI * 1.96);
  context.stroke();

  if (phase >= 4) {
    context.strokeStyle = "rgba(218, 236, 224, .16)";
    context.lineWidth = 1;
    for (let i = 0; i < 8; i += 1) {
      const offset = -110 + i * 30;
      context.beginPath();
      context.moveTo(offset, -52);
      context.quadraticCurveTo(offset * .7, 78, offset * .36, 150);
      context.stroke();
    }
  }
  context.restore();
}

function drawGround(time) {
  const horizon = height * .66;
  const ground = context.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, phase > 3 ? "#263848" : "#1e3444");
  ground.addColorStop(1, "#080f1c");
  context.fillStyle = ground;
  context.fillRect(0, horizon, width, height - horizon);

  context.fillStyle = "rgba(70, 111, 109, .30)";
  context.beginPath();
  context.moveTo(0, height * .73);
  context.bezierCurveTo(width * .18, height * .69, width * .32, height * .75, width * .5, height * .70);
  context.bezierCurveTo(width * .7, height * .66, width * .86, height * .73, width, height * .68);
  context.lineTo(width, height); context.lineTo(0, height); context.closePath(); context.fill();

  context.fillStyle = "rgba(6, 13, 24, .82)";
  context.beginPath();
  context.moveTo(0, height * .78);
  context.quadraticCurveTo(width * .47, height * .71, width, height * .75);
  context.lineTo(width, height); context.lineTo(0, height); context.closePath(); context.fill();

  context.strokeStyle = "rgba(183, 198, 186, .13)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(-30, height * .94);
  context.bezierCurveTo(width * .27, height * .84, width * .62, height * .84, width + 30, height * .9);
  context.stroke();

  const stars = 12 + phase * 4;
  context.fillStyle = "rgba(209, 224, 208, .18)";
  for (let i = 0; i < stars; i += 1) {
    const x = (i * 203) % width;
    const y = height * .77 + ((i * 31) % (height * .18));
    context.fillRect(x, y, i % 3 ? 1 : 2, 1);
  }
}

function drawHouse(x, y, scale, lit, flip = false) {
  context.save();
  context.translate(x, y);
  context.scale((flip ? -1 : 1) * scale, scale);
  context.fillStyle = "#101e2b";
  context.beginPath();
  context.moveTo(-112, 0); context.lineTo(-89, -83); context.lineTo(2, -118); context.lineTo(111, -73); context.lineTo(125, 0); context.closePath(); context.fill();
  context.fillStyle = "#152735";
  context.fillRect(-89, -71, 185, 91);
  context.fillStyle = "#0b1825";
  context.beginPath(); context.moveTo(-102, -72); context.lineTo(3, -131); context.lineTo(118, -72); context.closePath(); context.fill();
  context.fillStyle = "#11202e";
  context.fillRect(-12, -34, 35, 54);
  context.fillStyle = lit ? "rgba(241, 201, 126, .86)" : "rgba(128, 165, 162, .22)";
  context.fillRect(-71, -42, 33, 26); context.fillRect(55, -42, 27, 25);
  if (lit) { context.shadowBlur = 20; context.shadowColor = "rgba(243, 202, 123, .52)"; context.fillRect(-66, -38, 23, 18); context.shadowBlur = 0; }
  context.fillStyle = "#0b1621";
  context.fillRect(19, -14, 15, 34);
  context.fillStyle = "rgba(219, 225, 191, .36)";
  context.fillRect(-126, 1, 252, 6);
  context.restore();
}

function drawStreet(time) {
  const houseScale = Math.max(.56, Math.min(1, width / 1100));
  drawHouse(width * .19, height * .75, houseScale * .92, found.has("porch"));
  drawHouse(width * .86, height * .74, houseScale * .76, phase > 1, true);

  // Street tree, a simple quiet silhouette.
  context.save();
  context.fillStyle = "#0a1924";
  context.fillRect(width * .09, height * .42, Math.max(6, width * .009), height * .37);
  context.beginPath();
  context.arc(width * .09, height * .39, width * .075, 0, Math.PI * 2);
  context.arc(width * .145, height * .43, width * .06, 0, Math.PI * 2);
  context.arc(width * .03, height * .45, width * .055, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Swing set.
  const swingX = width * .6;
  const swingY = height * .68;
  context.strokeStyle = "rgba(11, 25, 34, .95)";
  context.lineWidth = Math.max(2, width * .003);
  context.beginPath();
  context.moveTo(swingX - 32, swingY + 39); context.lineTo(swingX - 12, swingY - 34); context.lineTo(swingX + 34, swingY + 39);
  context.moveTo(swingX - 12, swingY - 34); context.lineTo(swingX + 11, swingY + 39);
  context.moveTo(swingX + 18, swingY - 34); context.lineTo(swingX + 34, swingY + 39);
  context.moveTo(swingX - 12, swingY - 34); context.lineTo(swingX + 18, swingY - 34);
  context.stroke();
  const sway = found.has("swing") ? Math.sin(time / 900) * 4 : 0;
  context.strokeStyle = "rgba(176, 201, 194, .55)";
  context.lineWidth = 1;
  context.beginPath(); context.moveTo(swingX - 3, swingY - 31); context.lineTo(swingX - 3 + sway, swingY + 14); context.moveTo(swingX + 10, swingY - 31); context.lineTo(swingX + 10 + sway, swingY + 14); context.stroke();
  context.fillStyle = "rgba(191, 199, 175, .64)";
  context.fillRect(swingX - 8 + sway, swingY + 13, 22, 3);

  // Mailbox.
  const mailboxX = width * .74;
  const mailboxY = height * .71;
  context.fillStyle = "#091923";
  context.fillRect(mailboxX, mailboxY - 2, 4, 48);
  context.beginPath(); context.arc(mailboxX + 17, mailboxY - 4, 17, Math.PI, 0); context.lineTo(mailboxX + 34, mailboxY + 13); context.lineTo(mailboxX, mailboxY + 13); context.closePath(); context.fill();
  context.fillStyle = found.has("mailbox") ? "rgba(243, 202, 123, .8)" : "rgba(139, 176, 171, .45)";
  context.fillRect(mailboxX + 7, mailboxY + 1, 17, 2);

  // Reflective puddle.
  const puddleX = width * .45;
  const puddleY = height * .84;
  const puddle = context.createRadialGradient(puddleX, puddleY, 3, puddleX, puddleY, width * .12);
  puddle.addColorStop(0, found.has("puddle") ? "rgba(184, 208, 208, .5)" : "rgba(126, 173, 173, .19)");
  puddle.addColorStop(1, "rgba(90, 139, 157, 0)");
  context.fillStyle = puddle;
  context.beginPath(); context.ellipse(puddleX, puddleY, width * .12, height * .018, -.04, 0, Math.PI * 2); context.fill();
  context.strokeStyle = "rgba(182, 214, 203, .25)";
  context.beginPath(); context.ellipse(puddleX, puddleY, width * .08, height * .008, -.04, 0, Math.PI * 2); context.stroke();
}

function render(time) {
  context.clearRect(0, 0, width, height);
  drawSky(time);
  drawPresence(time);
  drawGround(time);
  drawStreet(time);
  requestAnimationFrame(render);
}

function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  clock.textContent = `${hours}:${minutes}:${seconds}`;
}

function begin() {
  started = true;
  startTime = performance.now();
  intro.classList.add("is-hidden");
  gameUi.classList.add("is-visible");
  setTimeout(() => hotspots[0].focus(), 800);
}

function discover(spot) {
  if (!started || completed || found.has(spot)) return;
  const note = observations[spot];
  found.add(spot);
  phase = Math.max(phase, note.phase);
  const button = document.querySelector(`[data-spot="${spot}"]`);
  button.classList.add("is-found");
  button.setAttribute("aria-label", `${button.getAttribute("aria-label")} — noticed`);
  progressCount.textContent = found.size;
  progressFill.style.width = `${found.size * 20}%`;
  statusTitle.textContent = note.title;
  discoveryCopy.textContent = note.copy;
  discovery.classList.remove("flash");
  void discovery.offsetWidth;
  discovery.classList.add("flash");
  if (soundToggle.getAttribute("aria-pressed") === "true") playTone(note.phase);
  if (found.size === hotspots.length) finish();
}

function finish() {
  completed = true;
  setTimeout(() => {
    gameUi.classList.remove("is-visible");
    ending.classList.add("is-visible");
    againButton.focus();
  }, 1300);
}

function reset() {
  found = new Set();
  phase = 0;
  completed = false;
  started = true;
  hotspots.forEach((button) => {
    button.classList.remove("is-found");
    button.setAttribute("aria-label", button.dataset.originalLabel || button.getAttribute("aria-label").replace(" — noticed", ""));
  });
  progressCount.textContent = "0";
  progressFill.style.width = "0";
  statusTitle.textContent = "The evening has begun.";
  discoveryCopy.textContent = "The light is changing, though nobody has touched the switch.";
  ending.classList.remove("is-visible");
  gameUi.classList.add("is-visible");
  setTimeout(() => hotspots[0].focus(), 600);
}

function playTone(step) {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 190 + step * 38;
  gain.gain.setValueAtTime(.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(.035, audioContext.currentTime + .02);
  gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + 1.3);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 1.35);
}

hotspots.forEach((button) => {
  button.dataset.originalLabel = button.getAttribute("aria-label");
  button.addEventListener("click", () => discover(button.dataset.spot));
});
beginButton.addEventListener("click", begin);
againButton.addEventListener("click", reset);
soundToggle.addEventListener("click", () => {
  const enabled = soundToggle.getAttribute("aria-pressed") !== "true";
  soundToggle.setAttribute("aria-pressed", String(enabled));
  soundToggle.innerHTML = `<span class="sound-icon" aria-hidden="true">${enabled ? "◒" : "◒"}</span> ambient ${enabled ? "on" : "off"}`;
  if (enabled) playTone(1);
});
window.addEventListener("resize", resize);
resize();
updateClock();
setInterval(updateClock, 1000);
requestAnimationFrame(render);
