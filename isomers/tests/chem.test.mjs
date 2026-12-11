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

test("IHD formula matches textbook organic molecules", () => {
  assert.equal(IK.ihd({ C: 4, H: 10 }), 0);              // butane
  assert.equal(IK.ihd({ C: 6, H: 6 }), 4);               // benzene
  assert.equal(IK.ihd({ C: 5, H: 5, N: 1 }), 4);         // pyridine
  assert.equal(IK.ihd({ C: 6, H: 9, X: 1 }), 2);         // C6H9BrO (O ignored)
  assert.equal(IK.ihd({ C: 4, H: 6 }), 2);               // butyne / butadiene
  assert.equal(IK.ihd({ C: 2, H: 6 }), 0);               // ethanol (C2H6O)
});

test("CIP ranking obeys atomic number, first point of difference, phantom atoms, and isotopes", () => {
  assert.ok(IK.compareCIP("I", "Br") < 0);
  assert.ok(IK.compareCIP("Br", "Cl") < 0);
  assert.ok(IK.compareCIP("Cl", "F") < 0);
  assert.ok(IK.compareCIP("OH", "NH2") < 0);
  assert.ok(IK.compareCIP("COOH", "CHO") < 0);           // C(O,O,O) > C(O,O,H)
  assert.ok(IK.compareCIP("CHO", "CH2OH") < 0);          // C(O,O,H) > C(O,H,H)
  assert.ok(IK.compareCIP("CH2OH", "CN") < 0);           // C(O,H,H) > C(N,N,N) because O(8) > N(7)!
  assert.ok(IK.compareCIP("vinyl", "iPr") < 0);          // phantom C beats H at shell 3
  assert.ok(IK.compareCIP("D", "H") < 0);                // isotope tie-break
  assert.deepEqual(IK.rankCIP(["Me", "Br", "H", "Cl"]), [3, 1, 4, 2]);
});

test("3D R/S assignment is right-handed, rotation-invariant, and inverts on reflection or swap", () => {
  const rMol = IK.tetraCentre(["Br", "Cl", "F", "H"]);
  assert.equal(rMol.config, "R");

  // Reflecting across x = 0 flips R -> S
  const sMol = IK.tetraCentre(["Br", "Cl", "F", "H"], { mirror: true });
  assert.equal(sMol.config, "S");

  // Swapping any two substituents flips R -> S
  const swapped = IK.tetraCentre(["Br", "F", "Cl", "H"]);
  assert.equal(swapped.config, "S");

  // Achiral molecule with two identical groups
  const achiral = IK.tetraCentre(["Br", "H", "H", "Cl"]);
  assert.equal(achiral.config, "achiral");

  // Proper 3D rotations (SO(3)) preserve R/S strictly
  const rot = IK.q.view(137, -53, 41);
  const rotatedPts = rMol.pts.map((p) => IK.q.apply(rot, p));
  assert.equal(IK.assignRS(rotatedPts[0], rotatedPts[1], rotatedPts[2], rotatedPts[3]), "R");

  // lookAlong puts #4 along -Z (pointing straight away from viewer) and #1 along +Y (12 o'clock)
  const lookQ = IK.q.lookAlong(rMol.pts[3], rMol.pts[0]);
  const p4View = IK.q.apply(lookQ, rMol.pts[3]);
  const p1View = IK.q.apply(lookQ, rMol.pts[0]);
  assert.ok(p4View[2] < -0.9, "group #4 should point into screen (-Z)");
  assert.ok(Math.abs(p4View[0]) < 1e-5 && Math.abs(p4View[1]) < 1e-5, "group #4 should sit on Z axis");
  assert.ok(p1View[1] > 0.5 && Math.abs(p1View[0]) < 1e-5, "group #1 should sit at 12 o'clock (+Y)");
});

test("Alkene E/Z geometry matches CIP rules including cis-but-E trap", () => {
  assert.equal(IK.alkene(["Cl", "H"], ["Cl", "H"]).ez, "Z");
  assert.equal(IK.alkene(["Cl", "H"], ["H", "Cl"]).ez, "E");
  // Classic trap: methyls cis (both on bottom), yet Br outranks Me on C1 -> (E)!
  assert.equal(IK.alkene(["Br", "Me"], ["H", "Me"]).ez, "E");
  // Identical groups on one carbon -> no E/Z
  assert.equal(IK.alkene(["Me", "Me"], ["H", "Me"]).ez, "none");
});

test("Tartaric acid twoCentre produces all 4 stereochemical combinations consistently", () => {
  const orders = [["COOH", "OH", "H"], ["COOH", "H", "OH"]];
  const seen = new Set();
  for (const o2 of orders) {
    for (const o3 of orders) {
      const m0 = IK.twoCentre(o2, o3, 0);
      const m180 = IK.twoCentre(o2, o3, 180);
      // Single-bond rotation must NEVER change R/S configuration!
      assert.equal(m0.cfg2, m180.cfg2);
      assert.equal(m0.cfg3, m180.cfg3);
      seen.add(m0.cfg2 + m0.cfg3);
    }
  }
  assert.deepEqual([...seen].sort(), ["RR", "RS", "SR", "SS"]);
});

test("All 8 chapter HTML files exist, include almanac-back.js, favicon, and valid internal links", async () => {
  const PAGES = [
    "index.html", "structural.html", "geometric.html", "chirality.html",
    "diastereomers.html", "beyond.html", "real-world.html", "review.html",
  ];
  for (const page of PAGES) {
    const html = await readFile(join(DIR, page), "utf8");
    assert.ok(html.includes('<script defer src="/almanac-back.js"></script>'), `${page} missing almanac-back.js`);
    assert.ok(html.includes('href="favicon.png"'), `${page} missing favicon link`);
    assert.ok(html.includes('href="style.css"'), `${page} missing style.css`);
    assert.ok(html.includes('src="kit.js"'), `${page} missing kit.js`);
    assert.ok(html.includes('aria-current="page"'), `${page} missing active nav marker`);
    // Every local href to another .html in isomers/ must exist in PAGES
    const hrefs = [...html.matchAll(/href="([a-z0-9-]+\.html)(?:#[^"]*)?"/g)].map((m) => m[1]);
    for (const h of hrefs) {
      assert.ok(PAGES.includes(h), `${page} links to missing page ${h}`);
    }
  }
});
