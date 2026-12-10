import * as THREE from 'three';
import { LIVERIES } from './track.js';

function createBogieMesh(darkSteelMat, wheelMat) {
  const bogie = new THREE.Group();
  const halfGauge = 0.60;

  // Cross axle beam (sits safely above rails at y = 0.22)
  const axle = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.09, 0.22), darkSteelMat);
  axle.position.y = 0.22;
  bogie.add(axle);

  // Vertical neck up to car floor at y = 0.38
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.18, 10), darkSteelMat);
  neck.position.y = 0.31;
  bogie.add(neck);

  const roadWheelGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.075, 14);
  roadWheelGeo.rotateZ(Math.PI * 0.5);
  const sideWheelGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.055, 12);
  const upstopWheelGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.06, 12);
  upstopWheelGeo.rotateZ(Math.PI * 0.5);

  for (const side of [-1, 1]) {
    const x = side * halfGauge;

    // Side bracket arm curving outside rail
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.22), darkSteelMat);
    bracket.position.set(x + side * 0.12, 0.08, 0);
    bogie.add(bracket);

    // Main road wheel riding on top of rail (rail top is +0.088)
    const rw = new THREE.Mesh(roadWheelGeo, wheelMat);
    rw.position.set(x, 0.175, 0);
    bogie.add(rw);

    // Up-stop wheel under rail
    const uw = new THREE.Mesh(upstopWheelGeo, wheelMat);
    uw.position.set(x, -0.15, 0);
    bogie.add(uw);

    // Side friction wheel hugging outer rail face
    const sw = new THREE.Mesh(sideWheelGeo, wheelMat);
    sw.position.set(x + side * 0.14, 0.0, 0);
    bogie.add(sw);
  }

  return bogie;
}

function createRiderMesh(shirtColor, skinColor, hairColor) {
  const rider = new THREE.Group();
  const torsoMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 4, 8), torsoMat);
  torso.position.y = 0.22;
  rider.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), skinMat);
  head.position.y = 0.49;
  rider.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 0.50, -0.01);
  rider.add(hair);

  // Left & Right articulated arms pivoted at shoulders
  const armGeo = new THREE.CapsuleGeometry(0.04, 0.26, 4, 6);
  armGeo.translate(0, 0.13, 0);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.16, 0.33, 0);
  leftArm.add(new THREE.Mesh(armGeo, torsoMat));

  const rightArm = new THREE.Group();
  rightArm.position.set(0.16, 0.33, 0);
  rightArm.add(new THREE.Mesh(armGeo, torsoMat));

  rider.add(leftArm, rightArm);
  rider.userData.leftArm = leftArm;
  rider.userData.rightArm = rightArm;
  return rider;
}

function createCarMesh(isLead, livery, includeRiders) {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: livery.carBody,
    metalness: 0.42,
    roughness: 0.24
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: livery.carTrim,
    metalness: 0.5,
    roughness: 0.28
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: livery.carAccent,
    metalness: 0.35,
    roughness: 0.55
  });
  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x1e2430,
    roughness: 0.85
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x89d6eb,
    metalness: 0.8,
    roughness: 0.12,
    transparent: true,
    opacity: 0.62
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff6d6,
    emissive: 0xffdf8e,
    emissiveIntensity: 2.0
  });

  // Base floor pan sits at y = 0.38..0.48 (clear above rails and crossties)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.10, 2.35), darkMat);
  floor.position.set(0, 0.43, 0);
  floor.castShadow = true;
  car.add(floor);

  // Side shells
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 2.30), bodyMat);
    sideWall.position.set(side * 0.54, 0.66, 0);
    sideWall.castShadow = true;
    car.add(sideWall);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 2.26), trimMat);
    stripe.position.set(side * 0.545, 0.72, 0);
    car.add(stripe);
  }

  // Rear bulkhead
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.48, 0.16), bodyMat);
  rearWall.position.set(0, 0.68, -1.09);
  rearWall.castShadow = true;
  car.add(rearWall);

  // Front nose / cowling (+Z is forward in car local space)
  if (isLead) {
    const noseMain = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 0.85), bodyMat);
    noseMain.position.set(0, 0.64, 1.35);
    noseMain.castShadow = true;
    car.add(noseMain);

    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.95, 16), bodyMat);
    noseCone.rotation.x = Math.PI * 0.5;
    noseCone.scale.set(1.0, 1.0, 0.62);
    noseCone.position.set(0, 0.58, 2.12);
    noseCone.castShadow = true;
    car.add(noseCone);

    const noseStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 1.2), trimMat);
    noseStripe.position.set(0, 0.85, 1.45);
    noseStripe.rotation.x = 0.18;
    car.add(noseStripe);

    // Tinted aero windscreen
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.34), glassMat);
    visor.position.set(0, 0.89, 1.04);
    visor.rotation.x = -0.85;
    car.add(visor);

    // Twin headlights
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), headlightMat);
      hl.position.set(side * 0.34, 0.64, 1.84);
      car.add(hl);
    }
  } else {
    const frontCowling = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.44, 0.24), bodyMat);
    frontCowling.position.set(0, 0.66, 1.06);
    frontCowling.castShadow = true;
    car.add(frontCowling);
  }

  // Two side-by-side sculpted seats + restraints
  const riderList = [];
  const shirtPalette = [0xff6b57, 0x38b6ff, 0xffd166, 0x52e0c4, 0xc77dff, 0xf4f1de];
  const skinPalette = [0xf2c6a0, 0xd99b6c, 0x8d5524, 0xf7d7c4];
  const hairPalette = [0x1c1b18, 0x5a3825, 0xc88a36, 0x2f2926];

  for (let idx = 0; idx < 2; idx++) {
    const sx = idx === 0 ? -0.26 : 0.26;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.10, 0.44), seatMat);
    cushion.position.set(sx, 0.52, -0.08);
    car.add(cushion);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.62, 0.12), seatMat);
    backrest.position.set(sx, 0.84, -0.32);
    backrest.rotation.x = -0.14;
    car.add(backrest);

    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.12), trimMat);
    headrest.position.set(sx, 1.18, -0.37);
    car.add(headrest);

    // Lap/shoulder safety bar
    const lapBar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 14, Math.PI), darkMat);
    lapBar.position.set(sx, 0.78, 0.05);
    lapBar.rotation.x = Math.PI * 0.35;
    car.add(lapBar);

    if (includeRiders) {
      const seed = Math.abs(Math.round((sx * 17) + (isLead ? 3 : 11)));
      const rider = createRiderMesh(
        shirtPalette[(seed + idx) % shirtPalette.length],
        skinPalette[(seed + idx * 2) % skinPalette.length],
        hairPalette[(seed + idx) % hairPalette.length]
      );
      rider.position.set(sx, 0.53, -0.12);
      car.add(rider);
      riderList.push(rider);
    }
  }

  return { car, riders: riderList };
}

export function createTrain(carCount = 5, liveryKey = 'crimson') {
  const livery = LIVERIES[liveryKey] || LIVERIES.crimson;
  const group = new THREE.Group();

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x262d38,
    metalness: 0.78,
    roughness: 0.35
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0xffa834,
    metalness: 0.25,
    roughness: 0.42
  });
  const couplerMat = new THREE.MeshStandardMaterial({
    color: 0x3b4452,
    metalness: 0.8,
    roughness: 0.3
  });

  const cars = [];
  const bogies = [];
  const couplers = [];
  const riders = [];

  for (let i = 0; i < carCount; i++) {
    const isLead = i === 0;
    // Leave front-left & front-right seats empty on lead car so front-seat camera has clean view of nose & track!
    const includeRiders = !isLead;
    const { car, riders: carRiders } = createCarMesh(isLead, livery, includeRiders);
    group.add(car);
    cars.push(car);
    riders.push(...carRiders);

    // Front and rear bogies per car
    const frontBogie = createBogieMesh(darkSteelMat, wheelMat);
    const rearBogie = createBogieMesh(darkSteelMat, wheelMat);
    group.add(frontBogie, rearBogie);
    bogies.push({ front: frontBogie, rear: rearBogie });

    if (i > 0) {
      const coupler = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8), couplerMat);
      coupler.rotation.x = Math.PI * 0.5;
      group.add(coupler);
      couplers.push(coupler);
    }
  }

  // Reusable scratch objects for 0-allocation per-frame updates
  const sampleF = {
    pos: new THREE.Vector3(), T: new THREE.Vector3(), N: new THREE.Vector3(), B: new THREE.Vector3(), kappaVec: new THREE.Vector3(), zone: '', s: 0
  };
  const sampleR = {
    pos: new THREE.Vector3(), T: new THREE.Vector3(), N: new THREE.Vector3(), B: new THREE.Vector3(), kappaVec: new THREE.Vector3(), zone: '', s: 0
  };
  const basis = new THREE.Matrix4();
  const carT = new THREE.Vector3();
  const carN = new THREE.Vector3();
  const carB = new THREE.Vector3();
  const carMid = new THREE.Vector3();
  const leadEyeWorld = new THREE.Vector3();
  const leadBasis = new THREE.Matrix4();
  const leadQuat = new THREE.Quaternion();

  let armsRaiseBlend = 0;

  function update(track, sLead, carSpacing, gVert, dt) {
    const bogieHalfSpan = 0.88;

    for (let i = 0; i < carCount; i++) {
      const sCenter = sLead - i * carSpacing;
      track.sampleAt(sCenter + bogieHalfSpan, sampleF);
      track.sampleAt(sCenter - bogieHalfSpan, sampleR);

      // Position & orient front and rear bogies directly onto the rails (local +Z = T, +Y = N, +X = -B)
      // Wait: if local +Z = forward (T), local +Y = N, then local +X = local Y x local Z = N x T = -B!
      const bF = bogies[i].front;
      bF.position.copy(sampleF.pos);
      basis.makeBasis(sampleF.B.clone().negate(), sampleF.N, sampleF.T);
      bF.quaternion.setFromRotationMatrix(basis);

      const bR = bogies[i].rear;
      bR.position.copy(sampleR.pos);
      basis.makeBasis(sampleR.B.clone().negate(), sampleR.N, sampleR.T);
      bR.quaternion.setFromRotationMatrix(basis);

      // Car body aligns smoothly to chord between front and rear bogies
      carT.subVectors(sampleF.pos, sampleR.pos).normalize();
      carN.addVectors(sampleF.N, sampleR.N).normalize();
      carN.addScaledVector(carT, -carN.dot(carT)).normalize();
      carB.crossVectors(carT, carN).normalize();

      carMid.addVectors(sampleF.pos, sampleR.pos).multiplyScalar(0.5);

      const carMesh = cars[i];
      carMesh.position.copy(carMid);
      basis.makeBasis(carB.clone().negate(), carN, carT);
      carMesh.quaternion.setFromRotationMatrix(basis);

      if (i === 0) {
        leadBasis.copy(basis);
        leadQuat.copy(carMesh.quaternion);
        // Rider eye position: slightly forward in front row, 1.38m above rail centerline
        leadEyeWorld
          .copy(carMid)
          .addScaledVector(carT, 0.25)
          .addScaledVector(carN, 1.38);
      }

      // Coupler bar connecting car i-1 rear to car i front
      if (i > 0) {
        const prevCenter = sLead - (i - 1) * carSpacing;
        track.sampleAt(prevCenter - 1.15, sampleF);
        track.sampleAt(sCenter + 1.15, sampleR);
        const cMesh = couplers[i - 1];
        cMesh.position.addVectors(sampleF.pos, sampleR.pos).multiplyScalar(0.5).addScaledVector(carN, 0.42);
        cMesh.lookAt(sampleF.pos.clone().addScaledVector(carN, 0.42));
      }
    }

    // Animate passenger arms raising enthusiastically during airtime or fast drops!
    const targetRaise = gVert < 0.75 ? 1.0 : 0.0;
    armsRaiseBlend += (targetRaise - armsRaiseBlend) * Math.min(1, dt * 6.0);
    const armAngle = 0.25 + armsRaiseBlend * 2.35;
    for (let r = 0; r < riders.length; r++) {
      const rd = riders[r];
      const wobble = Math.sin(sLead * 0.35 + r * 1.3) * 0.12 * armsRaiseBlend;
      rd.userData.leftArm.rotation.x = -(armAngle + wobble);
      rd.userData.leftArm.rotation.z = 0.22 * armsRaiseBlend;
      rd.userData.rightArm.rotation.x = -(armAngle - wobble);
      rd.userData.rightArm.rotation.z = -0.22 * armsRaiseBlend;
    }
  }

  return {
    group,
    cars,
    update,
    getLeadPose(outPos, outQuat, outCarMid) {
      outPos.copy(leadEyeWorld);
      outQuat.copy(leadQuat);
      if (outCarMid) outCarMid.copy(cars[0].position);
    }
  };
}
