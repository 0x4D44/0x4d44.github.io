import * as THREE from "three";
import { Track } from "./track.js";
import { Kart, KART_CONFIGS } from "./kart.js";
import { PickupManager } from "./pickups.js";
import { ParticleSystem } from "./particles.js";
import { SoundEngine } from "./audio.js";
import { computeAIInput } from "./ai.js";
import { GameUI } from "./ui.js";

class KartRacerGame {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.5, 1300);

    this.sound = new SoundEngine();
    this.track = new Track(this.scene);
    this.particles = new ParticleSystem(this.scene);
    this.pickups = new PickupManager(this.track, this.scene);

    // Create 6 karts (Player + 5 AI rivals)
    this.karts = KART_CONFIGS.map((cfg, idx) => new Kart(idx, cfg, this.track, this.scene));
    this.player = this.karts[0];

    this.phase = "menu"; // "menu" | "countdown" | "racing" | "finished"
    this.autopilotEnabled = false;
    this.countdownTimer = 0;
    this.countdownStep = 3;
    this.raceTime = 0;
    this.totalTime = 0;
    this.goBannerTimer = 0;

    // Camera smoothing state
    this.camPos = new THREE.Vector3(0, 12, 32);
    this.camLook = new THREE.Vector3(0, 3, -10);

    // Input state
    this.keys = new Set();
    this.firePressed = false;

    this.ui = new GameUI(this.track, {
      onStart: () => this.startRace(),
      onRestart: () => this.startRace(),
      onToggleMute: () => this.sound.toggleMute()
    });

    this._resetGrid();
    this.ui.setPhase("menu");

    this._bindEvents();
    this._lastNow = performance.now();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _bindEvents() {
    window.addEventListener("resize", () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    window.addEventListener("keydown", (e) => {
      this.sound.unlock();
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);

      if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyE") {
        this.firePressed = true;
      }
      if (e.code === "KeyM") {
        const muted = this.sound.toggleMute();
        this.ui.setMuted(muted);
      }
      if (e.code === "KeyR" && (this.phase === "racing" || this.phase === "finished")) {
        this.startRace();
      }
      if ((e.code === "Enter" || e.code === "Space") && this.phase === "menu") {
        this.startRace();
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener("pointerdown", () => {
      this.sound.unlock();
    }, { once: true });
  }

  _resetGrid() {
    // Player starts P6 at back of grid or P5 for exciting overtakes!
    const gridOrder = [5, 0, 1, 2, 3, 4]; // Player (idx 0) starts slot 5 (back right)
    this.karts.forEach((k, idx) => k.placeOnGrid(gridOrder[idx]));
    this.pickups.reset();
    this.track.setStartLightState("off");
    this.raceTime = 0;
    this.goBannerTimer = 0;
    this._updatePositions();

    const p = this.player;
    const fx = -Math.sin(p.yaw);
    const fz = -Math.cos(p.yaw);
    this.camPos.set(p.x - fx * 11, p.y + 5.2, p.z - fz * 11);
    this.camLook.set(p.x + fx * 10, p.y + 1.5, p.z + fz * 10);
  }

  startRace() {
    this.sound.unlock();
    this._resetGrid();
    this.phase = "countdown";
    this.countdownTimer = 1.8; // 3 x 0.6s
    this.countdownStep = 3;
    this.track.setStartLightState("red");
    this.ui.setPhase("countdown");
    this.ui.setCountdown("3", "#ff4d6d");
    this.sound.playCountdown(3);
  }

  setAutopilot(on) {
    this.autopilotEnabled = Boolean(on);
    this.ui.setAutopilot(this.autopilotEnabled);
  }

  getState() {
    return {
      phase: this.phase,
      lap: Math.max(1, Math.min(3, this.player.lap)),
      position: this.player.position,
      speed: Number((Math.abs(this.player.speed) * 3.1).toFixed(1)),
      finished: Boolean(this.player.finished)
    };
  }

  _readPlayerInput() {
    const up = this.keys.has("ArrowUp") || this.keys.has("KeyW");
    const down = this.keys.has("ArrowDown") || this.keys.has("KeyS");
    const left = this.keys.has("ArrowLeft") || this.keys.has("KeyA");
    const right = this.keys.has("ArrowRight") || this.keys.has("KeyD");
    const driftHeld = this.keys.has("Space");

    return {
      throttle: (up ? 1 : 0) - (down ? 1 : 0),
      steer: (right ? 1 : 0) - (left ? 1 : 0),
      driftHeld
    };
  }

  _resolveKartCollisions() {
    const minSep = 2.15;
    for (let i = 0; i < this.karts.length; i++) {
      const a = this.karts[i];
      for (let j = i + 1; j < this.karts.length; j++) {
        const b = this.karts[j];
        if (Math.abs(a.y - b.y) > 2.2) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const d2 = dx * dx + dz * dz;
        if (d2 > 0.0001 && d2 < minSep * minSep) {
          const d = Math.sqrt(d2);
          const nx = dx / d;
          const nz = dz / d;
          const push = (minSep - d) * 0.5;
          a.x -= nx * push;
          a.z -= nz * push;
          b.x += nx * push;
          b.z += nz * push;

          const relVx = b.vx - a.vx;
          const relVz = b.vz - a.vz;
          const vn = relVx * nx + relVz * nz;
          if (vn < 0) {
            const impulse = -vn * 0.65;
            a.vx -= nx * impulse;
            a.vz -= nz * impulse;
            b.vx += nx * impulse;
            b.vz += nz * impulse;
            if ((a.isPlayer || b.isPlayer) && Math.abs(vn) > 5) {
              this.sound.playBump();
            }
          }
        }
      }
    }
  }

  _updatePositions() {
    const ranked = [...this.karts].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalProgress - a.totalProgress;
    });
    ranked.forEach((k, idx) => {
      k.position = idx + 1;
    });
  }

  _updateCamera(dt) {
    if (this.phase === "menu") {
      const angle = this.totalTime * 0.22;
      const center = this.track.samples[0].pos;
      this.camera.position.set(
        center.x + Math.sin(angle) * 34,
        center.y + 15 + Math.sin(this.totalTime * 0.4) * 2,
        center.z + 12 + Math.cos(angle) * 34
      );
      this.camera.lookAt(center.x, center.y + 2, center.z + 4);
      return;
    }

    const p = this.player;
    const fx = -Math.sin(p.yaw);
    const fz = -Math.cos(p.yaw);

    if (this.phase === "finished") {
      const orbit = this.totalTime * 0.7;
      this.camera.position.set(
        p.x + Math.sin(orbit) * 11,
        p.y + 4.5,
        p.z + Math.cos(orbit) * 11
      );
      this.camera.lookAt(p.x, p.y + 1.2, p.z);
      return;
    }

    const boostExtra = p.boostTimer > 0 ? 1.8 : 0;
    const desiredDist = 9.2 + boostExtra;
    const desiredHeight = 4.35 + (p.airborne ? 1.0 : 0);

    const targetCamPos = new THREE.Vector3(
      p.x - fx * desiredDist,
      p.y + desiredHeight,
      p.z - fz * desiredDist
    );
    const targetLook = new THREE.Vector3(
      p.x + fx * 11,
      p.y + 1.45,
      p.z + fz * 11
    );

    const posLerp = Math.min(1, dt * 8.5);
    const lookLerp = Math.min(1, dt * 12.0);
    this.camPos.lerp(targetCamPos, posLerp);
    this.camLook.lerp(targetLook, lookLerp);

    // Dynamic FOV punch when boosting
    const targetFov = p.boostTimer > 0 ? 74 : 64 + Math.min(6, Math.abs(p.speed) * 0.1);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  _loop(now) {
    requestAnimationFrame(this._loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastNow) / 1000));
    this._lastNow = now;
    this.totalTime += dt;

    this.track.updateVisuals(this.totalTime, dt);
    this.particles.update(dt);

    if (this.phase === "countdown") {
      this.countdownTimer -= dt;
      const step = Math.ceil(this.countdownTimer / 0.6);
      if (step !== this.countdownStep && step > 0) {
        this.countdownStep = step;
        this.ui.setCountdown(String(step), step === 1 ? "#ffd43b" : "#ff4d6d");
        this.track.setStartLightState(step === 1 ? "yellow" : "red");
        this.sound.playCountdown(step);
      }
      if (this.countdownTimer <= 0) {
        this.phase = "racing";
        this.track.setStartLightState("green");
        this.sound.playCountdown(0);
        this.ui.setPhase("racing");
        this.ui.showToast("GO!");
        this.goBannerTimer = 2.0;
      }
      // Subtle idle rev sound
      this.sound.updateEngine(0.15, false, 0, 0, false);
    } else if (this.phase === "racing") {
      this.raceTime += dt;
      if (this.goBannerTimer > 0) {
        this.goBannerTimer -= dt;
        if (this.goBannerTimer <= 0) {
          this.track.setStartLightState("off");
        }
      }

      const callbacks = {
        onToast: (msg) => this.ui.showToast(msg),
        onFinish: (kart) => {
          if (kart.isPlayer) {
            this.phase = "finished";
            this.sound.stopContinuous();
            this.sound.playFinish(kart.position === 1);
            this.ui.setPhase("finished");
            this.ui.showFinishResults(this.karts, this.player);
          }
        }
      };

      for (let i = 0; i < this.karts.length; i++) {
        const kart = this.karts[i];
        let input;
        if (kart.isPlayer && !this.autopilotEnabled) {
          input = this._readPlayerInput();
        } else {
          input = computeAIInput(kart, this.track, this.karts, this.pickups, dt, kart.isPlayer);
        }
        kart.update(dt, input, this.raceTime, this.particles, this.sound, callbacks);
      }

      this._resolveKartCollisions();
      this.pickups.update(dt, this.totalTime, this.karts, this.particles, this.sound, this.firePressed, callbacks);
      this.firePressed = false;
      this._updatePositions();

      this.sound.updateEngine(
        Math.abs(this.player.speed) / 48,
        this.player.driftDir !== 0,
        this.player.driftTier,
        this.player.boostTimer,
        this.player.airborne
      );

      this.ui.updateHUD(dt, this.player, this.karts, this.raceTime);
    } else if (this.phase === "finished") {
      // Let remaining karts coast/finish gracefully in background
      for (let i = 0; i < this.karts.length; i++) {
        const kart = this.karts[i];
        const input = computeAIInput(kart, this.track, this.karts, this.pickups, dt, false);
        kart.update(dt, input, this.raceTime, this.particles, null, {});
      }
      this.sound.stopContinuous();
    } else {
      this.sound.stopContinuous();
    }

    this.track.updateShadowTarget(this.player.x, this.player.y, this.player.z);
    this._updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  }
}

const game = new KartRacerGame();

// Bind real window.bench synchronously during module evaluation (before window.onload)
window.bench = {
  start() {
    game.startRace();
  },
  autopilot(on) {
    game.setAutopilot(on);
  },
  state() {
    return game.getState();
  }
};

if (window.__benchPending) {
  if (window.__benchPending.autopilot !== null) {
    window.bench.autopilot(window.__benchPending.autopilot);
  }
  if (window.__benchPending.start) {
    window.bench.start();
  }
}
