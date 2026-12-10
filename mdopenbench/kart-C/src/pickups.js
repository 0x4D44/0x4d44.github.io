import * as THREE from "three";

const PICKUP_STYLES = {
  turbo: { color: 0x00e5ff, emissive: 0x0284c7, label: "NITRO TURBO!" },
  shield: { color: 0x2ee59d, emissive: 0x059669, label: "PLASMA SHIELD!" },
  rocket: { color: 0xff4d6d, emissive: 0xe11d48, label: "HOMING ROCKET!" },
  nova: { color: 0xffd43b, emissive: 0xd97706, label: "SONIC NOVA!" }
};

export class PickupManager {
  constructor(track, scene) {
    this.track = track;
    this.scene = scene;
    this.items = [];
    this.rockets = [];
    this.novas = [];

    const crystalGeo = new THREE.OctahedronGeometry(0.95, 0);
    const ringGeo = new THREE.RingGeometry(0.95, 1.32, 18);
    ringGeo.rotateX(-Math.PI / 2);

    track.pickupSpawns.forEach((spawn, idx) => {
      const style = PICKUP_STYLES[spawn.kind];
      const group = new THREE.Group();
      group.position.copy(spawn.pos);

      const crystal = new THREE.Mesh(
        crystalGeo,
        new THREE.MeshStandardMaterial({
          color: style.color,
          emissive: style.emissive,
          emissiveIntensity: 0.75,
          roughness: 0.2,
          metalness: 0.35
        })
      );
      group.add(crystal);

      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({
          color: style.color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.65
        })
      );
      ring.position.y = -0.95;
      group.add(ring);

      scene.add(group);
      this.items.push({
        kind: spawn.kind,
        pos: spawn.pos,
        s: spawn.s,
        lateral: spawn.lateral,
        group,
        crystal,
        cooldown: 0,
        phase: idx * 0.7
      });
    });

    this.rocketGeo = new THREE.ConeGeometry(0.38, 1.4, 8);
    this.rocketGeo.rotateX(-Math.PI / 2);
    this.rocketMat = new THREE.MeshStandardMaterial({
      color: 0xff4d6d,
      emissive: 0xff1e42,
      emissiveIntensity: 0.9
    });

    this.novaGeo = new THREE.RingGeometry(0.8, 1.4, 28);
    this.novaGeo.rotateX(-Math.PI / 2);
  }

  reset() {
    this.items.forEach((it) => {
      it.cooldown = 0;
      it.group.visible = true;
      it.group.scale.setScalar(1);
    });
    this.rockets.forEach((r) => this.scene.remove(r.mesh));
    this.rockets.length = 0;
    this.novas.forEach((n) => this.scene.remove(n.mesh));
    this.novas.length = 0;
  }

  _spawnRocket(owner, karts, sound) {
    // Pick nearest rival ahead along the track
    const L = this.track.totalLength;
    let bestTarget = null;
    let bestDelta = Infinity;
    for (let i = 0; i < karts.length; i++) {
      const k = karts[i];
      if (k === owner || k.finished) continue;
      const ahead = ((k.s - owner.s) + L) % L;
      if (ahead > 4 && ahead < bestDelta) {
        bestDelta = ahead;
        bestTarget = k;
      }
    }

    const mesh = new THREE.Mesh(this.rocketGeo, this.rocketMat);
    mesh.position.set(owner.x, owner.y + 1.0, owner.z);
    this.scene.add(mesh);

    this.rockets.push({
      owner,
      target: bestTarget,
      s: (owner.s + 3) % L,
      lateral: owner.lateral,
      x: owner.x,
      y: owner.y + 1.0,
      z: owner.z,
      speed: 86,
      life: 4.5,
      mesh
    });
    if (owner.isPlayer && sound) sound.playRocketFire();
  }

  _spawnNova(owner, karts, particles, sound) {
    const mesh = new THREE.Mesh(
      this.novaGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffd43b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      })
    );
    mesh.position.set(owner.x, owner.y + 0.35, owner.z);
    this.scene.add(mesh);

    this.novas.push({
      owner,
      radius: 1,
      maxRadius: 14,
      mesh,
      hitSet: new Set()
    });

    owner.grantBoost(1.0, 13);
    if (particles) {
      particles.burst(owner.x, owner.y + 0.8, owner.z, 18, 0xffd43b, 14, 1.1, 0.45);
    }
    if (owner.isPlayer && sound) sound.playBoost(1);
  }

  update(dt, time, karts, particles, sound, firePressed, callbacks = {}) {
    // 1. Animate & check pickup crystals
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.cooldown > 0) {
        it.cooldown -= dt;
        if (it.cooldown <= 0) {
          it.group.visible = true;
          it.group.scale.setScalar(1);
        }
        continue;
      }

      it.crystal.rotation.y = time * 2.4 + it.phase;
      it.crystal.position.y = Math.sin(time * 3.2 + it.phase) * 0.25;

      for (let kIdx = 0; kIdx < karts.length; kIdx++) {
        const kart = karts[kIdx];
        if (kart.finished) continue;
        const dx = kart.x - it.pos.x;
        const dy = kart.y + 0.8 - it.pos.y;
        const dz = kart.z - it.pos.z;
        if (dx * dx + dy * dy + dz * dz < 6.8) {
          it.cooldown = 4.2;
          it.group.visible = false;

          const style = PICKUP_STYLES[it.kind];
          if (particles) {
            particles.burst(it.pos.x, it.pos.y, it.pos.z, 14, style.color, 10, 0.9, 0.4);
          }

          if (it.kind === "turbo") {
            kart.grantBoost(2.2, 22);
            if (kart.isPlayer && sound) sound.playPickup("turbo");
          } else if (it.kind === "shield") {
            kart.grantShield(7.0);
            if (kart.isPlayer && sound) sound.playPickup("shield");
          } else if (it.kind === "rocket") {
            kart.heldRocketTimer = 0.85;
            if (kart.isPlayer && sound) sound.playPickup("rocket");
          } else if (it.kind === "nova") {
            this._spawnNova(kart, karts, particles, sound);
            if (kart.isPlayer && sound) sound.playPickup("nova");
          }

          if (kart.isPlayer && callbacks.onToast) {
            callbacks.onToast(style.label);
          }
          break;
        }
      }
    }

    // 2. Armed Homing Rockets (auto-fire after 0.85s lock-on or immediately on Shift/E)
    for (let i = 0; i < karts.length; i++) {
      const kart = karts[i];
      if (kart.heldRocketTimer > 0) {
        kart.heldRocketTimer -= dt;
        if (kart.heldRocketTimer <= 0 || (kart.isPlayer && firePressed)) {
          kart.heldRocketTimer = 0;
          this._spawnRocket(kart, karts, sound);
        }
      }
    }

    // 3. Update active Homing Rockets along the track spline
    const L = this.track.totalLength;
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.life -= dt;
      r.s = (r.s + r.speed * dt) % L;

      if (r.target && !r.target.finished) {
        r.lateral += (r.target.lateral - r.lateral) * Math.min(1, dt * 6);
      }
      const samp = this.track.getSampleAtS(r.s);
      const baseY = samp.isGap ? samp.safetyY + 2.5 : samp.pos.y;
      r.x = samp.pos.x + samp.right.x * r.lateral;
      r.y = baseY + 1.05;
      r.z = samp.pos.z + samp.right.z * r.lateral;

      r.mesh.position.set(r.x, r.y, r.z);
      r.mesh.rotation.y = Math.atan2(-samp.tangent.x, -samp.tangent.z);

      if (particles && Math.random() < 0.75) {
        particles.emit(r.x, r.y, r.z, 0, 1.5, 0, 0xff7a1a, 0.75, 0.05, 0.22, 0);
      }

      let exploded = r.life <= 0;
      for (let kIdx = 0; kIdx < karts.length; kIdx++) {
        const k = karts[kIdx];
        if (k === r.owner || k.finished) continue;
        const dx = k.x - r.x;
        const dy = k.y + 0.8 - r.y;
        const dz = k.z - r.z;
        if (dx * dx + dy * dy + dz * dz < 6.2) {
          const hit = k.hitByHazard(sound);
          if (particles) {
            particles.burst(r.x, r.y, r.z, 22, hit ? 0xff4d6d : 0x2ee59d, 15, 1.2, 0.5);
          }
          if (r.owner.isPlayer && callbacks.onToast) {
            callbacks.onToast(hit ? `HIT ${k.name.toUpperCase()}!` : "SHIELD BLOCKED!");
          }
          exploded = true;
          break;
        }
      }

      if (exploded) {
        this.scene.remove(r.mesh);
        this.rockets.splice(i, 1);
      }
    }

    // 4. Update expanding Sonic Novas
    for (let i = this.novas.length - 1; i >= 0; i--) {
      const n = this.novas[i];
      n.radius += 28 * dt;
      n.mesh.position.set(n.owner.x, n.owner.y + 0.35, n.owner.z);
      n.mesh.scale.setScalar(n.radius);
      n.mesh.material.opacity = Math.max(0, 1 - n.radius / n.maxRadius);

      for (let kIdx = 0; kIdx < karts.length; kIdx++) {
        const k = karts[kIdx];
        if (k === n.owner || k.finished || n.hitSet.has(k)) continue;
        const dist = Math.hypot(k.x - n.owner.x, k.z - n.owner.z);
        if (dist <= n.radius + 1.2) {
          n.hitSet.add(k);
          const hit = k.hitByHazard(sound);
          if (particles) {
            particles.burst(k.x, k.y + 1, k.z, 12, 0xffd43b, 10, 0.9, 0.4);
          }
          if (n.owner.isPlayer && hit && callbacks.onToast) {
            callbacks.onToast(`ZAPPED ${k.name.toUpperCase()}!`);
          }
        }
      }

      if (n.radius >= n.maxRadius) {
        this.scene.remove(n.mesh);
        n.mesh.material.dispose();
        this.novas.splice(i, 1);
      }
    }
  }
}
