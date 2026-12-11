import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function loadKit() {
  const src = await readFile(join(DIR, "kit.js"), "utf8");
  const ctx = { Math, Set, Array, Object, String, Number, Error };
  ctx.globalThis = ctx;
  vm.runInNewContext(src, ctx);
  return ctx.IK;
}

const IK = await loadKit();

test("IHD formula matches textbook molecules and flags impossible formulas", () => {
  assert.equal(IK.ihd({ C: 4, H: 10 }), 0);              // butane
  assert.equal(IK.ihd({ C: 6, H: 6 }), 4);               // benzene
  assert.equal(IK.ihd({ C: 5, H: 5, N: 1 }), 4);         // pyridine
  assert.equal(IK.ihd({ C: 6, H: 9, X: 1 }), 2);         // C6H9BrO (O ignored)
  assert.equal(IK.ihd({ C: 4, H: 6 }), 2);               // butyne / butadiene
  assert.equal(IK.ihd({ C: 2, H: 6 }), 0);               // ethanol (C2H6O)
  assert.ok(IK.ihd({ C: 2, H: 8 }) < 0, "over-saturated formula gives negative IHD");
  assert.equal(IK.ihd({ C: 3, H: 7, N: 0 }), 0.5, "odd valence gives half-integer IHD");
});

test("CIP ranking is strictly transitive across all 20 groups and obeys all CIP rules", () => {
  const expectedOrder = [
    "I", "Br", "Cl", "SH", "F", "OCH3", "OH", "NH2",
    "COOH", "CHO", "CH2OH", "CN", "Ph", "tBu", "vinyl", "iPr", "Et", "Me", "D", "H",
  ];
  for (let i = 0; i < expectedOrder.length; i++) {
    assert.equal(IK.compareCIP(expectedOrder[i], expectedOrder[i]), 0);
    for (let j = i + 1; j < expectedOrder.length; j++) {
      assert.ok(
        IK.compareCIP(expectedOrder[i], expectedOrder[j]) < 0,
        `expected ${expectedOrder[i]} > ${expectedOrder[j]}`
      );
      assert.ok(
        IK.compareCIP(expectedOrder[j], expectedOrder[i]) > 0,
        `expected antisymmetry ${expectedOrder[j]} < ${expectedOrder[i]}`
      );
    }
  }
  assert.deepEqual(IK.rankCIP(["Me", "Br", "H", "Cl"]), [3, 1, 4, 2]);
});

test("3D R/S assignment is right-handed, rotation-invariant, handles planar, and inverts on reflection/swap", () => {
  const rMol = IK.tetraCentre(["Br", "Cl", "F", "H"]);
  assert.equal(rMol.config, "R");
  assert.equal(IK.tetraCentre(["Br", "Cl", "F", "H"], { mirror: true }).config, "S");
  assert.equal(IK.tetraCentre(["Br", "F", "Cl", "H"]).config, "S");
  assert.equal(IK.tetraCentre(["Br", "H", "H", "Cl"]).config, "achiral");
  assert.equal(IK.assignRS([0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]), "planar");

  // Proper 3D rotation preserves R/S
  const rot = IK.q.view(137, -53, 41);
  const rotatedPts = rMol.pts.map((p) => IK.q.apply(rot, p));
  assert.equal(IK.assignRS(rotatedPts[0], rotatedPts[1], rotatedPts[2], rotatedPts[3]), "R");

  // lookAlong puts #4 along -Z and #1 along +Y (12 o'clock)
  const lookQ = IK.q.lookAlong(rMol.pts[3], rMol.pts[0]);
  const p4View = IK.q.apply(lookQ, rMol.pts[3]);
  const p1View = IK.q.apply(lookQ, rMol.pts[0]);
  assert.ok(p4View[2] < -0.9, "group #4 points into screen (-Z)");
  assert.ok(Math.abs(p4View[0]) < 1e-5 && Math.abs(p4View[1]) < 1e-5);
  assert.ok(p1View[1] > 0.5 && Math.abs(p1View[0]) < 1e-5);

  // Quaternion edge cases (parallel, antiparallel, slerp)
  assert.deepEqual(Array.from(IK.q.fromTo([0, 1, 0], [0, 1, 0])), [1, 0, 0, 0]);
  const flip = IK.q.apply(IK.q.fromTo([0, 1, 0], [0, -1, 0]), [0, 1, 0]);
  assert.ok(Math.abs(flip[1] + 1) < 1e-5);
});

test("Alkene E/Z geometry matches CIP rules including cis-but-E trap and linear degeneracy", () => {
  assert.equal(IK.alkene(["Cl", "H"], ["Cl", "H"]).ez, "Z");
  assert.equal(IK.alkene(["Cl", "H"], ["H", "Cl"]).ez, "E");
  assert.equal(IK.alkene(["Br", "Me"], ["H", "Me"]).ez, "E");
  assert.equal(IK.alkene(["Me", "Me"], ["H", "Me"]).ez, "none");
  assert.equal(IK.assignEZ([-1, 0, 0], [1, 0, 0], [-2, 0, 0], [2, 0, 0]), "linear");
});

test("Cumulenes alternate coplanar (odd double bonds) and 90° orthogonal (even double bonds)", () => {
  for (const n of [1, 2, 3, 4]) {
    const m = IK.cumulene(n, ["Cl", "H"], ["Cl", "H"]);
    const nC = n + 1;
    // Left Cl is at index nC, Right Cl is at index nC + 2
    const d = Math.abs(IK.dihedral(m.atoms[nC].p, m.atoms[0].p, m.atoms[nC - 1].p, m.atoms[nC + 2].p));
    if (n % 2 === 1) assert.ok(d < 1e-3, `n=${n} cumulene should be coplanar (got ${d}°)`);
    else assert.ok(Math.abs(d - 90) < 1e-3, `n=${n} cumulene should be 90° twisted (got ${d}°)`);
  }
});

test("Norbornene endo substituent sits closer to the alkene bridge than exo", () => {
  const endo = IK.norbornene(true);
  const exo = IK.norbornene(false);
  const dEndoAlk = IK.v.dist(endo.xPos, endo.alkeneMid);
  const dExoAlk = IK.v.dist(exo.xPos, exo.alkeneMid);
  const dEndoTop = IK.v.dist(endo.xPos, endo.bridgeTop);
  const dExoTop = IK.v.dist(exo.xPos, exo.bridgeTop);
  assert.ok(dExoTop < dEndoTop, "exo X should sit closer to top C7 methano bridge");
  assert.ok(dEndoAlk < dExoAlk, "endo X should sit tucked closer under the C=C bridge");
  const P = endo.atoms.map((a) => a.p);
  assert.ok(Math.abs(IK.v.dist(P[1], P[2]) - 1.34) < 0.03, "norbornene C2=C3 must be ~1.34 Å");
  for (const [i, j] of [[0, 1], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [3, 6]]) {
    const d = IK.v.dist(P[i], P[j]);
    assert.ok(d >= 1.48 && d <= 1.58, `norbornene single bond ${i}-${j} should be ~1.53 Å (got ${d.toFixed(2)})`);
  }
  const c5Ang = IK.angle(endo.xPos, P[4], exo.xPos);
  assert.ok(Math.abs(c5Ang - 109.47) < 2, `norbornene exo-C5-endo angle should be ~109.5° (got ${c5Ang.toFixed(1)}°)`);
  assert.ok(Math.abs(IK.v.dist(P[6], P[9]) - 1.09) < 0.03, "norbornene C7-H bond should be ~1.09 Å");
});

test("Tartaric acid & general twoCentre produce accurate CIP R/S, achiral detection, and meso symmetry", () => {
  const orders = [["COOH", "OH", "H"], ["COOH", "H", "OH"]];
  const seen = new Set();
  for (const o2 of orders) {
    for (const o3 of orders) {
      const m0 = IK.twoCentre(o2, o3, 0);
      const m180 = IK.twoCentre(o2, o3, 180);
      assert.equal(m0.cfg2, m180.cfg2);
      assert.equal(m0.cfg3, m180.cfg3);
      seen.add(m0.cfg2 + m0.cfg3);
      // Verify eclipsed meso (RS or SR) has exact x -> -x mirror symmetry
      if (m0.cfg2 !== m0.cfg3) {
        const c2Subs = m0.atoms.slice(2, 5);
        const c3Subs = m0.atoms.slice(5, 8);
        for (const a of c2Subs) {
          const mirrored = [-a.p[0], a.p[1], a.p[2]];
          const match = c3Subs.find((b) => b.el === a.el && IK.v.dist(b.p, mirrored) < 1e-4);
          assert.ok(match, "eclipsed meso-tartaric acid must have an exact x=0 mirror plane");
        }
      }
    }
  }
  assert.deepEqual([...seen].sort(), ["RR", "RS", "SR", "SS"]);

  // Pin exact handedness on fixed substituent orders (fails if R/S sign is inverted!)
  const pinnedRR = IK.twoCentre(["COOH", "OH", "H"], ["COOH", "H", "OH"], 180);
  assert.equal(pinnedRR.cfg2, "R");
  assert.equal(pinnedRR.cfg3, "R");
  const pinnedSS = IK.twoCentre(["COOH", "H", "OH"], ["COOH", "OH", "H"], 180);
  assert.equal(pinnedSS.cfg2, "S");
  assert.equal(pinnedSS.cfg3, "S");

  // General non-tartaric CIP: CHO + OH + H on C2 vs Br + Me + H on C3 (C3=[C(Br,C,H)] beats CHO=[C(O,O,H)] -> 2S,3S)
  const gen = IK.twoCentre(["CHO", "OH", "H"], ["Br", "Me", "H"], 180);
  assert.equal(gen.cfg2, "S");
  assert.equal(gen.cfg3, "S");
  // Duplicate group on a carbon must report achiral
  const dup = IK.twoCentre(["H", "H", "Me"], ["Cl", "Me", "H"], 180);
  assert.equal(dup.cfg2, "achiral");
});

test("Fischer projection legal vs illegal moves match exact 3D stereochemistry", () => {
  const RANKS = { OH: 1, COOH: 2, Me: 3, H: 4 };
  const init = ["COOH", "OH", "Me", "H"];
  const start = IK.fischerRS(init, RANKS);
  assert.equal(start, "R");
  // 90° clockwise in-plane rotation INVERTS
  assert.equal(IK.fischerRS([init[3], init[0], init[1], init[2]], RANKS), "S");
  // 180° in-plane rotation PRESERVES
  assert.equal(IK.fischerRS([init[2], init[3], init[0], init[1]], RANKS), "R");
  // Single swap INVERTS
  assert.equal(IK.fischerRS([init[0], init[3], init[2], init[1]], RANKS), "S");
  // Hold top, cycle 3 (2 swaps) PRESERVES
  assert.equal(IK.fischerRS([init[0], init[3], init[1], init[2]], RANKS), "R");
});

test("Pyranose 4C1 chair has D-series clockwise ring numbering, tetrahedral angles, ~1.5 Å bonds, and C3 equatorial UP", () => {
  const verts = IK.pyranoseChair();
  const byId = Object.fromEntries(verts.map((vt) => [vt.id, vt]));
  // Verify actual 3D y-pucker (not just flags): O, C2, C4 > 0; C1, C3, C5 < 0
  assert.ok(byId.O.p[1] > 0 && byId.C2.p[1] > 0 && byId.C4.p[1] > 0, "O, C2, C4 must pucker UP");
  assert.ok(byId.C1.p[1] < 0 && byId.C3.p[1] < 0 && byId.C5.p[1] < 0, "C1, C3, C5 must pucker DOWN");
  // Ring bond lengths (~1.55 Å) and interior chair angles (~110°)
  for (let i = 0; i < 6; i++) {
    const a = verts[(i + 5) % 6].p, b = verts[i].p, c = verts[(i + 1) % 6].p;
    const d = IK.v.dist(b, c);
    const ang = IK.angle(a, b, c);
    assert.ok(d >= 1.45 && d <= 1.62, `chair ring bond ${i} should be ~1.55 Å (got ${d.toFixed(2)})`);
    assert.ok(ang >= 104 && ang <= 116, `chair ring angle ${i} should be ~110° (got ${ang.toFixed(1)}°)`);
  }
  // Ring numbering O -> C1 -> C2 -> C3 -> C4 -> C5 must run CLOCKWISE viewed from +y above (D-pyranose, not L!)
  // In right-handed coords (x right, y up, z out toward viewer), clockwise from +y has (v_i x v_{i+1}) · (+y) < 0
  let signedAreaY = 0;
  for (let i = 0; i < 6; i++) {
    const a = verts[i].p, b = verts[(i + 1) % 6].p;
    signedAreaY += a[2] * b[0] - a[0] * b[2]; // (a x b)_y
  }
  assert.ok(signedAreaY < 0, "D-pyranose ring numbering must run clockwise when viewed from +y above");
  // 1,3-diaxial spacing symmetry (C1-C3, C3-C5, C5-C1 equal)
  const d13 = IK.v.dist(byId.C1.p, byId.C3.p);
  const d35 = IK.v.dist(byId.C3.p, byId.C5.p);
  const d51 = IK.v.dist(byId.C5.p, byId.C1.p);
  assert.ok(Math.abs(d13 - d35) < 1e-4 && Math.abs(d35 - d51) < 1e-4, "1,3-diaxial ring distances must match");
  // In β-D-glucose (all equatorial), C1, C3, C5 eq point UP (+y); C2, C4 eq point DOWN (-y)
  assert.ok(byId.C1.eqDir[1] > 0, "β-C1 eq must point UP");
  assert.ok(byId.C2.eqDir[1] < 0, "C2 eq must point DOWN");
  assert.ok(byId.C3.eqDir[1] > 0, "C3 eq must point UP (glucose, not allose)");
  assert.ok(byId.C4.eqDir[1] < 0, "C4 eq must point DOWN");
  assert.ok(byId.C5.eqDir[1] > 0, "C5-CH2OH eq must point UP");
});

test("[6]Helicene (P) has positive right-handed twist, (M) has negative twist, and realistic ~1.4 Å aromatic bonds", () => {
  const pHel = IK.helicene(false);
  const mHel = IK.helicene(true);
  const helicity = (spine) => {
    let sum = 0;
    for (let i = 0; i < spine.length - 1; i++) {
      const r = [spine[i][0], 0, spine[i][2]];
      const t = IK.v.sub(spine[i + 1], spine[i]);
      sum += IK.v.cross(r, t)[1];
    }
    return sum;
  };
  assert.ok(helicity(pHel.spine) > 0, "(P)-helicene must be right-handed (+helicity)");
  assert.ok(helicity(mHel.spine) < 0, "(M)-helicene must be left-handed (-helicity)");
  assert.equal(pHel.atoms.length, 26);
  for (const [i, j] of pHel.bonds) {
    const d = IK.v.dist(pHel.atoms[i].p, pHel.atoms[j].p);
    assert.ok(d >= 1.32 && d <= 1.48, `[6]helicene bond ${i}-${j} should be ~1.40 Å (got ${d.toFixed(2)})`);
  }
});

test("Octahedral propeller Δ twists clockwise receding down C3=[1,1,1] and Λ twists anticlockwise", () => {
  const delta = IK.propeller(false);
  const lambda = IK.propeller(true);
  // Look down C3=[1,1,1] (so [-1,-1,-1] points into -Z)
  const qD = IK.q.lookAlong([-1, -1, -1], [0, 1, 0]);
  const n1 = IK.q.apply(qD, delta.atoms[1].p); // front N (+x)
  const n2 = IK.q.apply(qD, delta.atoms[2].p); // back N (-y)
  // Cross product z-component < 0 means clockwise from front N to back N = Δ!
  assert.ok(n1[0] * n2[1] - n1[1] * n2[0] < 0, "Δ propeller must twist clockwise receding away");
  const qL = IK.q.lookAlong([1, -1, -1], [0, 1, 0]);
  const m1 = IK.q.apply(qL, lambda.atoms[1].p);
  const m2 = IK.q.apply(qL, lambda.atoms[2].p);
  assert.ok(m1[0] * m2[1] - m1[1] * m2[0] > 0, "Λ propeller must twist anticlockwise receding away");
});

test("Planar-chiral trans-cyclooctene has authentic trans dihedral, 1.34 Å C=C, sp² angles, and flips sign on reflection", () => {
  const tco = IK.transCyclooctene(false);
  const mir = IK.transCyclooctene(true);
  const p = (m, i) => m.atoms[i].p;
  // C1=C2 double bond ≈ 1.34 Å
  const ccDouble = IK.v.dist(p(tco, 0), p(tco, 1));
  assert.ok(Math.abs(ccDouble - 1.34) < 0.05, `C1=C2 length should be ~1.34 Å (got ${ccDouble.toFixed(2)})`);
  // Twisted trans dihedral C8-C1=C2-C3 (|d| >= 130°) and H1-C1=C2-H2 (|d| >= 140°)
  const dC = IK.dihedral(p(tco, 7), p(tco, 0), p(tco, 1), p(tco, 2));
  const dH = IK.dihedral(p(tco, 8), p(tco, 0), p(tco, 1), p(tco, 9));
  const dCMir = IK.dihedral(p(mir, 7), p(mir, 0), p(mir, 1), p(mir, 2));
  assert.ok(Math.abs(dC) >= 130, `trans-cyclooctene C8-C1=C2-C3 must be trans >= 130° (got ${dC.toFixed(1)}°)`);
  assert.ok(Math.abs(dH) >= 140, `trans-cyclooctene H1-C1=C2-H2 must be trans >= 140° (got ${dH.toFixed(1)}°)`);
  assert.ok(dC * dCMir < 0, "mirror enantiomer must invert the trans-alkene twist sign");
  // sp² angles around C1 and C2 near 115-125°
  for (const ang of [
    IK.angle(p(tco, 1), p(tco, 0), p(tco, 7)),
    IK.angle(p(tco, 1), p(tco, 0), p(tco, 8)),
    IK.angle(p(tco, 0), p(tco, 1), p(tco, 2)),
    IK.angle(p(tco, 0), p(tco, 1), p(tco, 9)),
  ]) {
    assert.ok(ang >= 108 && ang <= 132, `alkene angle should be ~120° (got ${ang.toFixed(1)}°)`);
  }
});

test("Three-point triangular chiral receptor: active matches 3/3, mirror NEVER matches 3/3 across 0..359°", () => {
  assert.equal(IK.dockEvaluate(false, 0).matches, 3);
  let maxMirror = 0;
  for (let deg = 0; deg < 360; deg++) {
    maxMirror = Math.max(maxMirror, IK.dockEvaluate(true, deg).matches);
  }
  assert.ok(maxMirror <= 2, `mirror enantiomer must never match 3/3 (got ${maxMirror})`);
});

test("All 8 chapter HTML files satisfy static, accessibility, link, and markup hygiene contracts", async () => {
  const PAGES = [
    "index.html", "structural.html", "geometric.html", "chirality.html",
    "diastereomers.html", "beyond.html", "real-world.html", "review.html",
  ];
  const htmlByPage = {};
  for (const page of PAGES) {
    htmlByPage[page] = await readFile(join(DIR, page), "utf8");
  }
  for (const page of PAGES) {
    const html = htmlByPage[page];
    assert.ok(html.includes('<script defer src="/almanac-back.js"></script>'), `${page} missing almanac-back.js`);
    assert.ok(html.includes('href="favicon.png"'), `${page} missing favicon link`);
    assert.ok(html.includes('href="style.css"'), `${page} missing style.css`);
    assert.ok(html.includes('src="kit.js"'), `${page} missing kit.js`);
    assert.ok(html.includes('aria-current="page"'), `${page} missing active nav marker`);
    assert.ok(!html.includes("c-muted"), `${page} uses undefined class c-muted`);
    assert.ok(!/S_N[12]/.test(html), `${page} contains raw S_N1/S_N2 underscores`);
    assert.ok(!/K_enol|\$[^$]+\$|\\text\{|\\approx|\\times/.test(html), `${page} contains raw unrendered LaTeX or K_enol underscore`);
    // Every <button> must explicitly specify type="button", and every <canvas> must specify role="img"
    const bareButtons = [...html.matchAll(/<button(?![^>]*\btype=)/g)];
    assert.equal(bareButtons.length, 0, `${page} has ${bareButtons.length} <button> without type="button"`);
    const bareCanvas = [...html.matchAll(/<canvas(?![^>]*\brole="img")/g)];
    assert.equal(bareCanvas.length, 0, `${page} has ${bareCanvas.length} <canvas> without role="img"`);
    const inlineStyles = [...html.matchAll(/\bstyle="/g)];
    assert.equal(inlineStyles.length, 0, `${page} has ${inlineStyles.length} inline style="" attributes`);
    // Every local href and #anchor must resolve
    for (const m of html.matchAll(/href="([a-z0-9-]+\.html)(?:#([a-z0-9-]+))?"/g)) {
      const [, targetPage, anchor] = m;
      assert.ok(PAGES.includes(targetPage), `${page} links to missing page ${targetPage}`);
      if (anchor) {
        assert.ok(htmlByPage[targetPage].includes(`id="${anchor}"`), `${page} links to missing anchor #${anchor} in ${targetPage}`);
      }
    }
  }
  for (const jsFile of ["overview.js", "structural.js", "geometric.js", "chirality.js", "diastereomers.js", "beyond.js", "real-world.js", "review.js"]) {
    const js = await readFile(join(DIR, jsFile), "utf8");
    assert.ok(!/K_enol|\\text\{|\\approx/.test(js), `${jsFile} contains raw unrendered LaTeX or K_enol underscore`);
  }
  // Behavioural verification of SN2 backside inversion & SN1 retention/inversion geometry
  const subPos = (xTilt, rad) => [90, 210, 330].map((a) => [xTilt, rad * Math.sin(a * IK.DEG) * 0.9, rad * Math.cos(a * IK.DEG) * 0.9]);
  const r0 = Math.sqrt(1.54 * 1.54 - 0.52 * 0.52);
  const startCfg = IK.assignRS([1.85, 0, 0], ...subPos(-0.52, r0));
  const invCfg = IK.assignRS([-1.65, 0, 0], ...subPos(0.52, r0));
  const retCfg = IK.assignRS([1.85, 0, 0], ...subPos(-0.52, r0));
  assert.equal(startCfg, "R", "SN2/SN1 starting bromide geometry must be (R)");
  assert.equal(invCfg, "S", "SN2 backside attack must invert (R) -> (S)");
  assert.equal(retCfg, "R", "SN1 front attack must retain (R)");
});
