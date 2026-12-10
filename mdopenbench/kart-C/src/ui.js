function ordinalSuffix(n) {
  if (n === 1) return "st";
  if (n === 2) return "nd";
  if (n === 3) return "rd";
  return "th";
}

export function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "--:--.-";
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${mins}:${whole.toString().padStart(2, "0")}.${tenths}`;
}

export class GameUI {
  constructor(track, callbacks) {
    this.track = track;
    this.callbacks = callbacks;

    this.hud = document.getElementById("hud");
    this.menuOverlay = document.getElementById("menu-overlay");
    this.finishOverlay = document.getElementById("finish-overlay");
    this.countdownOverlay = document.getElementById("countdown-overlay");
    this.countdownText = document.getElementById("countdown-text");

    this.posNum = document.getElementById("pos-num");
    this.posSuf = document.getElementById("pos-suf");
    this.posTotal = document.getElementById("pos-total");
    this.lapVal = document.getElementById("lap-val");
    this.raceTimeEl = document.getElementById("race-time");
    this.bestLapEl = document.getElementById("best-lap");

    this.speedVal = document.getElementById("speed-val");
    this.driftBar = document.getElementById("drift-bar");
    this.driftLabel = document.getElementById("drift-tier-label");
    this.boostBar = document.getElementById("boost-bar");
    this.boostLabel = document.getElementById("boost-label");

    this.toastEl = document.getElementById("hud-toast");
    this.toastTimer = 0;

    this.shieldPill = document.getElementById("pill-shield");
    this.shieldTimerEl = document.getElementById("shield-timer");
    this.rocketPill = document.getElementById("pill-rocket");

    this.autopilotBadge = document.getElementById("autopilot-badge");
    this.btnMute = document.getElementById("btn-mute");
    this.btnRestart = document.getElementById("btn-restart");
    this.btnStart = document.getElementById("btn-start");
    this.btnPlayAgain = document.getElementById("btn-play-again");

    this.finishHeadline = document.getElementById("finish-headline");
    this.finishSub = document.getElementById("finish-sub");
    this.finishTbody = document.getElementById("finish-tbody");

    this.minimapCanvas = document.getElementById("minimap");
    this.minimapCtx = this.minimapCanvas.getContext("2d");
    this._computeMinimapBounds();

    this.btnStart.addEventListener("click", () => callbacks.onStart());
    this.btnPlayAgain.addEventListener("click", () => callbacks.onStart());
    this.btnRestart.addEventListener("click", () => callbacks.onRestart());
    this.btnMute.addEventListener("click", () => {
      const muted = callbacks.onToggleMute();
      this.setMuted(muted);
    });
  }

  _computeMinimapBounds() {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < this.track.samples.length; i += 4) {
      const p = this.track.samples[i].pos;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    const pad = 26;
    const span = Math.max(maxX - minX, maxZ - minZ) + pad * 2;
    this.mapScale = 170 / span;
    this.mapCenterX = (minX + maxX) / 2;
    this.mapCenterZ = (minZ + maxZ) / 2;
  }

  _toMap(x, z) {
    return [
      95 + (x - this.mapCenterX) * this.mapScale,
      95 + (z - this.mapCenterZ) * this.mapScale
    ];
  }

  setMuted(muted) {
    this.btnMute.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
  }

  setAutopilot(on) {
    this.autopilotBadge.classList.toggle("active", Boolean(on));
  }

  showToast(text) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add("show");
    this.toastTimer = 1.35;
  }

  setPhase(phase) {
    this.menuOverlay.classList.toggle("visible", phase === "menu");
    this.finishOverlay.classList.toggle("visible", phase === "finished");
    this.countdownOverlay.classList.toggle("visible", phase === "countdown");
    this.hud.classList.toggle("visible", phase === "countdown" || phase === "racing");
  }

  setCountdown(label, color = "#ffd43b") {
    this.countdownText.textContent = label;
    this.countdownText.style.color = color;
    this.countdownText.style.transform = "scale(1.12)";
    requestAnimationFrame(() => {
      this.countdownText.style.transform = "scale(1)";
    });
  }

  showFinishResults(karts, playerKart) {
    const sorted = [...karts].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalProgress - a.totalProgress;
    });

    const rank = sorted.indexOf(playerKart) + 1;
    this.finishHeadline.textContent = `${rank}${ordinalSuffix(rank).toUpperCase()} PLACE!`;
    const bestStr = Number.isFinite(playerKart.bestLapTime) ? formatTime(playerKart.bestLapTime) : "--:--.-";
    this.finishSub.textContent = `Total Time ${formatTime(playerKart.finishTime)} • Best Lap ${bestStr}`;

    this.finishTbody.innerHTML = "";
    sorted.forEach((k, idx) => {
      const tr = document.createElement("tr");
      if (k.isPlayer) tr.classList.add("is-player");
      const timeStr = k.finished
        ? formatTime(k.finishTime)
        : `Lap ${k.lap}/3`;
      tr.innerHTML = `
        <td><span class="rank-pill">${idx + 1}</span></td>
        <td>${k.name}${k.isPlayer ? " (YOU)" : ""}</td>
        <td>${timeStr}</td>
      `;
      this.finishTbody.appendChild(tr);
    });
  }

  updateHUD(dt, player, karts, raceTime) {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastEl.classList.remove("show");
      }
    }

    this.posNum.textContent = String(player.position);
    this.posSuf.textContent = ordinalSuffix(player.position);
    this.posTotal.textContent = `/ ${karts.length}`;
    this.lapVal.textContent = `${Math.min(3, player.lap)} / 3`;
    this.raceTimeEl.textContent = formatTime(raceTime);
    this.bestLapEl.textContent = formatTime(player.bestLapTime);

    const kmh = Math.max(0, Math.round(Math.abs(player.speed) * 3.1));
    this.speedVal.textContent = String(kmh);

    const driftPct = player.driftDir !== 0 ? Math.min(100, (player.driftCharge / 2.25) * 100) : 0;
    this.driftBar.style.width = `${driftPct.toFixed(1)}%`;
    const tierNames = ["READY", "MINI TURBO", "SUPER DRIFT", "ULTRA TURBO!"];
    this.driftLabel.textContent = player.driftDir !== 0 ? tierNames[player.driftTier] : "READY";

    const boostPct = Math.min(100, (player.boostTimer / 2.2) * 100);
    this.boostBar.style.width = `${boostPct.toFixed(1)}%`;
    this.boostLabel.textContent = player.boostTimer > 0 ? `${player.boostTimer.toFixed(1)}s` : "0%";

    this.shieldPill.classList.toggle("active", player.shieldTimer > 0);
    if (player.shieldTimer > 0) {
      this.shieldTimerEl.textContent = `${player.shieldTimer.toFixed(1)}s`;
    }
    this.rocketPill.classList.toggle("active", player.heldRocketTimer > 0);

    this._drawMinimap(karts, player);
  }

  _drawMinimap(karts, player) {
    const ctx = this.minimapCtx;
    ctx.clearRect(0, 0, 190, 190);

    // Track loop path
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.beginPath();
    for (let i = 0; i < this.track.samples.length; i += 6) {
      const s = this.track.samples[i];
      const [mx, my] = this._toMap(s.pos.x, s.pos.z);
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.strokeStyle = "#94a3b8";
    ctx.stroke();

    // Start/Finish marker
    const s0 = this.track.samples[0];
    const [sx, sy] = this._toMap(s0.pos.x, s0.pos.z);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sx - 5, sy - 2, 10, 4);

    // Rival dots
    for (let i = 0; i < karts.length; i++) {
      const k = karts[i];
      if (k === player) continue;
      const [kx, ky] = this._toMap(k.x, k.z);
      ctx.fillStyle = `#${k.colorHex.toString(16).padStart(6, "0")}`;
      ctx.beginPath();
      ctx.arc(kx, ky, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Player highlighted marker
    const [px, py] = this._toMap(player.x, player.z);
    ctx.fillStyle = "#00e5ff";
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
