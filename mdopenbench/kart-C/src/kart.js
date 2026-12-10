import * as THREE from "three";
import { ROAD_HALF_WIDTH, WALL_HALF_WIDTH } from "./track.js";

export const KART_CONFIGS = [
  { name: "Turbo Cyan", color: 0x00d2ff, accent: 0xffffff, helmet: 0xffd43b, isPlayer: true },
  { name: "Crimson Comet", color: 0xef4444, accent: 0xfef08a, helmet: 0xffffff, isPlayer: false },
  { name: "Emerald Viper", color: 0x10b981, accent: 0xa7f3d0, helmet: 0x0f172a, isPlayer: false },
  { name: "Solar Flare", color: 0xf97316, accent: 0xfde047, helmet: 0x1e293b, isPlayer: false },
  { name: "Violet Phantom", color: 0xa855f7, accent: 0xf5d0fe, helmet: 0x38bdf8, isPlayer: false },
  { name: "Cobalt Bolt", color: 0x3b82f6, accent: 0x93c5fd, helmet: 0xfbbf24, isPlayer: false }
];

export class Kart {
  constructor(index, config, track, scene) {
    this.index = index;
    this.name = config.name;
    this.colorHex = config.color;
    this.isPlayer = config.isPlayer;
    this.track = track;

    this.root = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);

    this.wheels = [];
    this.frontSteerPivots = [];
    this.flames = [];
    this._buildMesh(config);
    scene.add(this.root);

    // State
    this.x = 0;
    this.y = 2;
    this.z = 0;
    this.vx = 0;
    this.vz = 0;
    this.vy = 0;
    this.yaw = 0;
    this.speed = 0;

    // Drift & Trick state
    this.driftDir = 0;       // -1 left, +1 right, 0 none
    this.driftCharge = 0;
    this.driftTier = 0;      // 0..3
    this.driftVisualAngle = 0;
    this.airborne = false;
    this.airTime = 0;
    this.airTrickDone = false;
    this.trickSpinAngle = 0;

    // Boost / Pickup state
    this.boostTimer = 0;
    this.boostPower = 0;
    this.shieldTimer = 0;
    this.spinoutTimer = 0;
    this.heldRocketTimer = 0;

    // Race progression
    this.trackIdx = 0;
    this.s = 0;
    this.lateral = 0;
    this.lap = 1;
    this.hasCrossedStart = false;
    this.passedMidpoint = false;
    this.totalProgress = 0;
    this.finished = false;
    this.finishTime = 0;
    this.lapStartTime = 0;
    this.bestLapTime = Infinity;
    this.position = index + 1;
    this.wasOnGap = false;
    this.prevDriftHeld = false;

    // AI tuning per opponent
    this.aiSkill = 0.94 + (index % 3) * 0.035;
    this.aiLaneTarget = ((index % 3) - 1) * 3.0;
    this.aiLaneTimer = 0;
  }

  _buildMesh(cfg) {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      roughness: 0.28,
      metalness: 0.25
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: cfg.accent,
      roughness: 0.35
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.75
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.88
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: cfg.accent,
      roughness: 0.3,
      metalness: 0.5
    });

    // Main chassis tub
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48, 2.75), bodyMat);
    chassis.position.set(0, 0.52, 0.05);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    this.bodyGroup.add(chassis);

    // Tapered front nose cone (-Z)
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 0.9), bodyMat);
    nose.position.set(0, 0.48, -1.55);
    nose.castShadow = true;
    this.bodyGroup.add(nose);

    // Front wing
    const wingF = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.42), accentMat);
    wingF.position.set(0, 0.34, -1.9);
    wingF.castShadow = true;
    this.bodyGroup.add(wingF);

    // Side pods
    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 1.5), accentMat);
      pod.position.set(side * 0.92, 0.48, 0.15);
      pod.castShadow = true;
      this.bodyGroup.add(pod);
    });

    // Rear spoiler
    const spoilerStrut = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.18), darkMat);
    spoilerStrut.position.set(0, 0.92, 1.28);
    this.bodyGroup.add(spoilerStrut);

    const spoilerBlade = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.14, 0.52), bodyMat);
    spoilerBlade.position.set(0, 1.18, 1.35);
    spoilerBlade.rotation.x = 0.15;
    spoilerBlade.castShadow = true;
    this.bodyGroup.add(spoilerBlade);

    // Twin Exhaust Pipes + Boost Flame Cones
    const pipeGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.5, 8);
    const flameGeo = new THREE.ConeGeometry(0.16, 0.85, 8);
    flameGeo.rotateX(Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    [-0.32, 0.32].forEach((px) => {
      const pipe = new THREE.Mesh(pipeGeo, darkMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(px, 0.58, 1.5);
      this.bodyGroup.add(pipe);

      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(px, 0.58, 2.05);
      flame.visible = false;
      this.bodyGroup.add(flame);
      this.flames.push(flame);
    });

    // Stylized Driver & Helmet
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.48), darkMat);
    torso.position.set(0, 0.98, 0.22);
    torso.castShadow = true;
    this.bodyGroup.add(torso);

    this.headMesh = new THREE.Group();
    this.headMesh.position.set(0, 1.44, 0.22);
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 10),
      new THREE.MeshStandardMaterial({ color: cfg.helmet, roughness: 0.25 })
    );
    helmet.castShadow = true;
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.16, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.6 })
    );
    visor.position.set(0, 0.02, -0.2);
    this.headMesh.add(helmet, visor);
    this.bodyGroup.add(this.headMesh);

    // 4 Chunky Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.34, 14);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.36, 10);
    rimGeo.rotateZ(Math.PI / 2);

    const wheelOffsets = [
      { x: -1.06, y: 0.38, z: -1.12, front: true },
      { x: 1.06, y: 0.38, z: -1.12, front: true },
      { x: -1.12, y: 0.42, z: 1.02, front: false },
      { x: 1.12, y: 0.42, z: 1.02, front: false }
    ];

    wheelOffsets.forEach((wo) => {
      const pivot = new THREE.Group();
      pivot.position.set(wo.x, wo.y, wo.z);
      const wheel = new THREE.Group();
      const tire = new THREE.Mesh(wheelGeo, tireMat);
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheel.add(tire, rim);
      if (!wo.front) wheel.scale.set(1.15, 1.1, 1.1);
      pivot.add(wheel);
      this.bodyGroup.add(pivot);
      this.wheels.push(wheel);
      if (wo.front) this.frontSteerPivots.push(pivot);
    });

    // Energy Shield Dome
    this.shieldMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 18, 14),
      new THREE.MeshBasicMaterial({
        color: 0x2ee59d,
        transparent: true,
        opacity: 0.28,
        wireframe: true
      })
    );
    this.shieldMesh.position.y = 0.9;
    this.shieldMesh.visible = false;
    this.bodyGroup.add(this.shieldMesh);

    // Roof Homing Rocket Visual (shown briefly while locking on)
    this.rocketRoofMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.95, 8),
      new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xff2e4c, emissiveIntensity: 0.7 })
    );
    this.rocketRoofMesh.rotation.x = -Math.PI / 2;
    this.rocketRoofMesh.position.set(0, 1.95, 0);
    this.rocketRoofMesh.visible = false;
    this.bodyGroup.add(this.rocketRoofMesh);
  }

  placeOnGrid(gridSlot) {
    // Place karts in 2x3 staggered formation just behind Start/Finish (s = 0)
    const row = Math.floor(gridSlot / 2);
    const col = gridSlot % 2;
    const backDist = 10 + row * 7.5;
    const lat = (col === 0 ? -3.4 : 3.4);

    const startS = this.track.totalLength - backDist;
    const sample = this.track.getSampleAtS(startS);

    this.x = sample.pos.x + sample.right.x * lat;
    this.z = sample.pos.z + sample.right.z * lat;
    this.y = sample.pos.y;
    this.vx = 0;
    this.vz = 0;
    this.vy = 0;
    this.speed = 0;
    this.yaw = Math.atan2(-sample.tangent.x, -sample.tangent.z);

    this.trackIdx = sample.index;
    this.s = startS;
    this.lateral = lat;
    this.lap = 1;
    this.hasCrossedStart = false;
    this.passedMidpoint = false;
    this.totalProgress = -backDist;
    this.finished = false;
    this.finishTime = 0;
    this.lapStartTime = 0;
    this.bestLapTime = Infinity;

    this.driftDir = 0;
    this.driftCharge = 0;
    this.driftTier = 0;
    this.driftVisualAngle = 0;
    this.airborne = false;
    this.airTime = 0;
    this.airTrickDone = false;
    this.trickSpinAngle = 0;
    this.boostTimer = 0;
    this.boostPower = 0;
    this.shieldTimer = 0;
    this.spinoutTimer = 0;
    this.heldRocketTimer = 0;
    this.wasOnGap = false;
    this.prevDriftHeld = false;

    this._syncVisual(0, 0);
  }

  grantBoost(duration, power = 16) {
    this.boostTimer = Math.max(this.boostTimer, duration);
    this.boostPower = Math.max(this.boostPower, power);
  }

  grantShield(duration = 7.0) {
    this.shieldTimer = Math.max(this.shieldTimer, duration);
  }

  hitByHazard(sound) {
    if (this.shieldTimer > 0) {
      this.shieldTimer = 0;
      if (this.isPlayer && sound) sound.playPickup("shield");
      return false; // Blocked!
    }
    this.spinoutTimer = 1.05;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.driftTier = 0;
    this.speed *= 0.45;
    this.vx *= 0.45;
    this.vz *= 0.45;
    if (this.isPlayer && sound) sound.playHit();
    return true;
  }

  update(dt, input, raceTime, particles, sound, callbacks = {}) {
    const { throttle, steer, driftHeld } = input;
    const driftJustPressed = driftHeld && !this.prevDriftHeld;
    const driftJustReleased = !driftHeld && this.prevDriftHeld;
    this.prevDriftHeld = driftHeld;

    // Timers
    if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);
    else this.boostPower = 0;
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.spinoutTimer > 0) this.spinoutTimer = Math.max(0, this.spinoutTimer - dt);

    const prevTrackInfo = this.track.queryTrack(this.x, this.z, this.trackIdx);
    const onShoulder = Math.abs(prevTrackInfo.lateral) > ROAD_HALF_WIDTH;

    // Base & Boost Top Speed
    const baseMax = this.isPlayer ? 49.0 : 48.0 * this.aiSkill;
    const shieldBonus = this.shieldTimer > 0 ? 4.5 : 0;
    const offroadFactor = (onShoulder && this.boostTimer <= 0 && this.shieldTimer <= 0 && !this.airborne) ? 0.78 : 1.0;
    const maxForward = (baseMax + shieldBonus + this.boostPower) * offroadFactor;
    const accelRate = (this.boostTimer > 0 ? 58 : 34) * (this.spinoutTimer > 0 ? 0.25 : 1.0);

    // Steering & Drifting
    if (this.spinoutTimer <= 0) {
      if (!this.airborne) {
        if (this.driftDir === 0) {
          // Initiate drift on Space press while turning at racing speed
          if (driftJustPressed && Math.abs(steer) > 0.18 && this.speed > 15) {
            this.driftDir = steer > 0 ? 1 : -1;
            this.driftCharge = 0;
            this.driftTier = 0;
            this.vy = 5.4;
            if (this.isPlayer && sound) sound.playHop();
          } else if (driftJustPressed && this.speed > 8) {
            // Small hop even if going straight
            this.vy = 4.6;
            if (this.isPlayer && sound) sound.playHop();
          }
        }

        if (this.driftDir !== 0) {
          // Active drift!
          if (!driftHeld || this.speed < 12) {
            // Release drift -> award mini/super/ultra turbo!
            if (this.driftTier > 0) {
              const durations = [0, 0.9, 1.5, 2.2];
              const powers = [0, 14, 18, 23];
              const labels = ["", "MINI TURBO!", "SUPER DRIFT!", "ULTRA TURBO!"];
              this.grantBoost(durations[this.driftTier], powers[this.driftTier]);
              if (this.isPlayer) {
                if (sound) sound.playBoost(this.driftTier);
                if (callbacks.onToast) callbacks.onToast(labels[this.driftTier]);
              }
            }
            this.driftDir = 0;
            this.driftCharge = 0;
            this.driftTier = 0;
          } else {
            // Turning while drifting: inward steer tightens turn & charges faster
            const steerFactor = 0.85 + 0.55 * (steer * this.driftDir); // 0.3 to 1.4
            const turnRate = 1.95 * Math.max(0.35, steerFactor);
            this.yaw -= this.driftDir * turnRate * dt;

            this.driftCharge += dt * (0.75 + 0.65 * Math.max(0, steer * this.driftDir));
            const newTier =
              this.driftCharge >= 2.25 ? 3 :
              this.driftCharge >= 1.35 ? 2 :
              this.driftCharge >= 0.6 ? 1 : 0;
            if (newTier > this.driftTier) {
              this.driftTier = newTier;
              if (this.isPlayer && sound) sound.playDriftTier(newTier);
            }
          }
        } else {
          // Normal steering
          const speedSteerScale = Math.min(1, Math.abs(this.speed) / 14);
          const dirSign = this.speed >= -0.5 ? 1 : -1;
          const turnRate = 2.05 * speedSteerScale * dirSign;
          this.yaw -= steer * turnRate * dt;
        }
      } else {
        // Gentle mid-air yaw control + Air Trick on Space!
        this.yaw -= steer * 0.55 * dt;
        if (driftJustPressed && !this.airTrickDone && this.airTime > 0.12) {
          this.airTrickDone = true;
          this.trickSpinAngle = 0.01;
          if (this.isPlayer && sound) sound.playDriftTier(2);
        }
      }
    }

    // Forward acceleration & velocity blending (arcade grip vs drift slip)
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);

    if (!this.airborne) {
      if (this.boostTimer > 0) {
        this.speed += (maxForward - this.speed) * Math.min(1, dt * 6.5);
      } else if (throttle > 0) {
        this.speed = Math.min(maxForward, this.speed + accelRate * throttle * dt);
      } else if (throttle < 0) {
        this.speed = Math.max(-16, this.speed + 36 * throttle * dt);
      } else {
        // Natural rolling drag
        this.speed *= Math.max(0, 1 - 1.35 * dt);
      }

      const targetVx = fx * this.speed;
      const targetVz = fz * this.speed;
      const grip = this.driftDir !== 0 ? 5.2 : 11.5;
      this.vx += (targetVx - this.vx) * Math.min(1, grip * dt);
      this.vz += (targetVz - this.vz) * Math.min(1, grip * dt);
    }

    // Integrate horizontal position
    this.x += this.vx * dt;
    this.z += this.vz * dt;

    // Vertical physics + Jump Launch detection
    const nextTrackInfo = this.track.queryTrack(this.x, this.z, prevTrackInfo.index);
    if (!this.wasOnGap && nextTrackInfo.isGap && !this.airborne && this.speed > 18) {
      // Launched off the Canyon Jump Lip!
      this.vy = Math.max(this.vy, Math.min(15.5, 6.2 + this.speed * 0.17));
      this.airborne = true;
      this.airTime = 0;
      this.airTrickDone = false;
      this.trickSpinAngle = 0;
      if (this.isPlayer && sound) sound.playHop();
    }
    this.wasOnGap = nextTrackInfo.isGap;

    this.vy -= 33.0 * dt;
    this.y += this.vy * dt;

    if (this.y <= nextTrackInfo.groundY) {
      if (this.airborne && this.airTime > 0.35) {
        // Landing impact!
        if (particles) {
          particles.burst(this.x, nextTrackInfo.groundY + 0.3, this.z, 10, 0xe2e8f0, 7, 1.0, 0.35);
        }
        if (this.airTrickDone) {
          this.grantBoost(1.35, 18);
          if (this.isPlayer) {
            if (sound) sound.playBoost(2);
            if (callbacks.onToast) callbacks.onToast("AIR TRICK BOOST!");
          }
        }
      }
      this.y = nextTrackInfo.groundY;
      this.vy = 0;
      this.airborne = false;
      this.airTime = 0;
      this.airTrickDone = false;
      this.trickSpinAngle = 0;
    } else if (this.y > nextTrackInfo.groundY + 0.45) {
      this.airborne = true;
      this.airTime += dt;
    }

    // Guardrail collision resolution
    const wallLimit = WALL_HALF_WIDTH - 1.15;
    if (Math.abs(nextTrackInfo.lateral) > wallLimit) {
      const sign = Math.sign(nextTrackInfo.lateral);
      const excess = Math.abs(nextTrackInfo.lateral) - wallLimit;
      const right = nextTrackInfo.sample.right;
      this.x -= right.x * sign * excess;
      this.z -= right.z * sign * excess;

      // Remove outward velocity component
      const vOut = this.vx * right.x + this.vz * right.z;
      if (vOut * sign > 0) {
        this.vx -= right.x * vOut * 1.25;
        this.vz -= right.z * vOut * 1.25;
        this.speed *= 0.88;
        if (this.isPlayer && Math.abs(vOut) > 6 && sound) sound.playBump();
      }
    }

    // Boost Pad detection
    if (!this.airborne) {
      for (let i = 0; i < this.track.boostPads.length; i++) {
        const pad = this.track.boostPads[i];
        const dx = this.x - pad.pos.x;
        const dz = this.z - pad.pos.z;
        if (dx * dx + dz * dz < pad.radius * pad.radius) {
          if (this.boostTimer < 0.7) {
            this.grantBoost(1.25, 19);
            if (this.isPlayer) {
              if (sound) sound.playBoost(2);
              if (callbacks.onToast) callbacks.onToast("BOOST PAD!");
            }
          }
        }
      }
    }

    // Update Track Progress & Lap Counting
    const prevS = this.s;
    this.trackIdx = nextTrackInfo.index;
    this.s = nextTrackInfo.s;
    this.lateral = nextTrackInfo.lateral;
    const L = this.track.totalLength;

    if (!this.hasCrossedStart) {
      // Starting grid is near L - 30..L; once s wraps from > 0.8*L to < 0.2*L we are officially on Lap 1 > 0
      if (prevS > L * 0.75 && this.s < L * 0.25) {
        this.hasCrossedStart = true;
        this.lapStartTime = raceTime;
      }
      this.totalProgress = this.s < L * 0.5 ? this.s : this.s - L;
    } else {
      if (this.s > L * 0.35 && this.s < L * 0.7) {
        this.passedMidpoint = true;
      }
      if (this.passedMidpoint && prevS > L * 0.75 && this.s < L * 0.25) {
        this.passedMidpoint = false;
        const lapDur = raceTime - this.lapStartTime;
        if (lapDur > 4 && lapDur < this.bestLapTime) {
          this.bestLapTime = lapDur;
        }
        this.lapStartTime = raceTime;

        if (this.lap < 3) {
          this.lap += 1;
          if (this.isPlayer) {
            if (sound) sound.playLap(this.lap === 3);
            if (callbacks.onToast) callbacks.onToast(this.lap === 3 ? "FINAL LAP!" : `LAP ${this.lap}!`);
          }
        } else if (!this.finished) {
          this.finished = true;
          this.finishTime = raceTime;
          if (callbacks.onFinish) callbacks.onFinish(this);
        }
      }
      this.totalProgress = this.finished
        ? 3 * L + this.s * 0.01
        : (this.lap - 1) * L + this.s;
    }

    // Emit Particles (drift sparks, boost flames, offroad dust)
    this._emitParticles(dt, particles, onShoulder);

    // Sync 3D Transform & Visual Animations
    this._syncVisual(dt, steer, nextTrackInfo);
  }

  _emitParticles(dt, particles, onShoulder) {
    if (!particles) return;
    const bx = this.x + Math.sin(this.yaw) * 1.35;
    const bz = this.z + Math.cos(this.yaw) * 1.35;

    if (this.driftDir !== 0 && !this.airborne && Math.random() < 0.85) {
      const sparkColors = [0x94a3b8, 0x38bdf8, 0xfb923c, 0xf472b6];
      const col = sparkColors[this.driftTier];
      const rx = Math.cos(this.yaw) * 0.9;
      const rz = -Math.sin(this.yaw) * 0.9;
      particles.emit(
        bx + rx * (Math.random() > 0.5 ? 1 : -1),
        this.y + 0.22,
        bz + rz * (Math.random() > 0.5 ? 1 : -1),
        (Math.random() - 0.5) * 6,
        2.5 + Math.random() * 3.5,
        (Math.random() - 0.5) * 6,
        col,
        0.75 + this.driftTier * 0.25,
        0.05,
        0.26,
        -16
      );
    }

    if (this.boostTimer > 0 && Math.random() < 0.8) {
      particles.emit(
        bx + (Math.random() - 0.5) * 0.7,
        this.y + 0.55,
        bz + (Math.random() - 0.5) * 0.7,
        Math.sin(this.yaw) * 6,
        1.0 + Math.random() * 1.5,
        Math.cos(this.yaw) * 6,
        Math.random() > 0.4 ? 0x00e5ff : 0xffd43b,
        1.1,
        0.1,
        0.22,
        0
      );
    } else if (onShoulder && !this.airborne && this.speed > 12 && Math.random() < 0.45) {
      particles.emit(
        bx, this.y + 0.2, bz,
        (Math.random() - 0.5) * 3, 2.0, (Math.random() - 0.5) * 3,
        0xd97706, 0.9, 0.2, 0.35, -6
      );
    }
  }

  _syncVisual(dt, steer, trackInfo) {
    this.root.position.set(this.x, this.y, this.z);
    this.root.rotation.y = this.yaw;

    // Smooth visual slip angle during drift + spinout + air trick
    const targetDriftAngle = this.driftDir !== 0 ? -this.driftDir * 0.36 : 0;
    this.driftVisualAngle += (targetDriftAngle - this.driftVisualAngle) * Math.min(1, dt * 10);

    let extraSpin = 0;
    if (this.spinoutTimer > 0) {
      extraSpin = (1.05 - this.spinoutTimer) * Math.PI * 4;
    } else if (this.airTrickDone && this.trickSpinAngle > 0 && this.trickSpinAngle < Math.PI * 2) {
      this.trickSpinAngle = Math.min(Math.PI * 2, this.trickSpinAngle + dt * 11.5);
      extraSpin = this.trickSpinAngle;
    }

    this.bodyGroup.rotation.y = this.driftVisualAngle + extraSpin;

    // Subtle pitch & roll to hug track slope/banking
    let targetPitch = 0;
    let targetRoll = -steer * 0.08;
    if (trackInfo && !this.airborne) {
      targetPitch = Math.asin(THREE.MathUtils.clamp(trackInfo.sample.tangent.y, -0.5, 0.5));
      targetRoll += trackInfo.sample.bankAngle * 0.9;
    } else if (this.airborne) {
      targetPitch = THREE.MathUtils.clamp(this.vy * 0.025, -0.35, 0.35);
    }
    this.bodyGroup.rotation.x += (targetPitch - this.bodyGroup.rotation.x) * Math.min(1, dt * 10);
    this.bodyGroup.rotation.z += (targetRoll - this.bodyGroup.rotation.z) * Math.min(1, dt * 10);

    // Wheel rotation & front wheel steering
    const wheelSpin = this.speed * dt * 2.4;
    for (let i = 0; i < this.wheels.length; i++) {
      this.wheels[i].rotation.x -= wheelSpin;
    }
    for (let i = 0; i < this.frontSteerPivots.length; i++) {
      this.frontSteerPivots[i].rotation.y = -steer * 0.38;
    }

    if (this.headMesh) {
      this.headMesh.rotation.z = -steer * 0.16;
    }

    // Exhaust flames visibility
    const showFlames = this.boostTimer > 0;
    for (let i = 0; i < this.flames.length; i++) {
      const f = this.flames[i];
      f.visible = showFlames;
      if (showFlames) {
        const pulse = 0.85 + Math.random() * 0.45;
        f.scale.set(1, 1, pulse);
      }
    }

    // Shield dome & Rocket roof indicator
    this.shieldMesh.visible = this.shieldTimer > 0;
    if (this.shieldMesh.visible) {
      this.shieldMesh.rotation.y += dt * 2.2;
    }
    this.rocketRoofMesh.visible = this.heldRocketTimer > 0;
  }
}
