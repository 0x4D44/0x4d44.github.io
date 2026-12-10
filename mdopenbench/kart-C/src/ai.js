import { ROAD_HALF_WIDTH } from "./track.js";

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function computeAIInput(kart, track, allKarts, pickups, dt, isAutopilot = false) {
  const L = track.totalLength;
  const lookAhead = 14 + Math.max(0, kart.speed) * 0.34;
  const targetS = (kart.s + lookAhead) % L;
  const targetSample = track.getSampleAtS(targetS);

  // Update desired lane periodically
  kart.aiLaneTimer -= dt;
  if (kart.aiLaneTimer <= 0) {
    kart.aiLaneTimer = 1.1 + Math.random() * 1.4;
    kart.aiLaneTarget = ((kart.index % 3) - 1) * 2.4 + (Math.random() - 0.5) * 2.2;
  }

  let desiredLat = kart.aiLaneTarget;

  // Apex bias on curves
  if (Math.abs(targetSample.curvature) > 0.12) {
    desiredLat = -Math.sign(targetSample.curvature) * 3.8;
  }

  // Overtake check: avoid kart directly ahead
  for (let i = 0; i < allKarts.length; i++) {
    const other = allKarts[i];
    if (other === kart || other.finished) continue;
    const ds = ((other.s - kart.s) + L) % L;
    if (ds > 1.5 && ds < 14 && Math.abs(other.lateral - kart.lateral) < 2.8) {
      desiredLat = other.lateral > 0 ? -4.2 : 4.2;
      break;
    }
  }

  // Aim for nearby boost pads ahead
  for (let i = 0; i < track.boostPads.length; i++) {
    const pad = track.boostPads[i];
    const ds = ((pad.s - kart.s) + L) % L;
    if (ds > 2 && ds < 42) {
      desiredLat = pad.lateral;
      break;
    }
  }

  // Aim for nearby pickups if autopilot or opportunistic
  if (pickups && (isAutopilot || Math.random() < 0.65)) {
    let bestDs = 34;
    for (let i = 0; i < pickups.items.length; i++) {
      const it = pickups.items[i];
      if (it.cooldown > 0) continue;
      const ds = ((it.s - kart.s) + L) % L;
      if (ds > 3 && ds < bestDs && Math.abs(it.lateral - kart.lateral) < 5.5) {
        bestDs = ds;
        desiredLat = it.lateral;
      }
    }
  }

  // Center up cleanly before and across the Canyon Jump!
  const jumpSampleS = track.samples[track.gapStartIdx].s;
  const distToJump = ((jumpSampleS - kart.s) + L) % L;
  if (distToJump < 42 || targetSample.isGap) {
    desiredLat = 0;
  }

  desiredLat = Math.max(-(ROAD_HALF_WIDTH - 2.2), Math.min(ROAD_HALF_WIDTH - 2.2, desiredLat));

  const tx = targetSample.pos.x + targetSample.right.x * desiredLat;
  const tz = targetSample.pos.z + targetSample.right.z * desiredLat;

  const dx = tx - kart.x;
  const dz = tz - kart.z;
  const desiredYaw = Math.atan2(-dx, -dz);
  const angleDiff = wrapAngle(desiredYaw - kart.yaw);

  // Remember: steer < 0 turns LEFT (increases yaw); steer > 0 turns RIGHT (decreases yaw)
  const steer = Math.max(-1, Math.min(1, -angleDiff * 2.4));

  // Smart drift & air trick
  let driftHeld = false;
  if (!kart.airborne) {
    if (kart.driftDir !== 0) {
      // Hold drift until curve straightens out or Tier 2+ ready on straight exit
      driftHeld = Math.abs(angleDiff) > 0.16 && kart.speed > 18;
    } else if (Math.abs(angleDiff) > 0.36 && kart.speed > 28) {
      driftHeld = true;
    }
  } else if (kart.airTime > 0.22 && !kart.airTrickDone) {
    driftHeld = true; // Trigger mid-air trick!
  }

  const throttle = Math.abs(angleDiff) > 0.9 ? 0.72 : 1.0;

  return { throttle, steer, driftHeld };
}
