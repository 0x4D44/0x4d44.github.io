/* Chapter 3 — Geometric isomers: cis/trans hero, interactive CIP E/Z alkene
   builder, 3D norbornene endo/exo viewer, and 3D cumulene explorer. */
(function () {
  "use strict";
  const { Viewer, alkene, cumulene, norbornene, CIP_GROUPS, compareCIP, q } = IK;

  // ---------- hero cis/trans 1,2-dichloroethene ----------
  (function () {
    const tag = document.getElementById("heroGeoTag");
    const view = new Viewer(document.getElementById("heroGeo"), { orient: q.view(-12, 16), autoSpin: 0.35, extent: 3.1 });
    function set(g) {
      const m = g === "cis"
        ? alkene(["Cl", "H"], ["Cl", "H"], { highlightHigh: true })
        : alkene(["Cl", "H"], ["H", "Cl"], { highlightHigh: true });
      view.setModel(m.atoms, m.bonds);
      tag.textContent = g === "cis" ? "cis-1,2-dichloroethene (Z) · bp 60 °C" : "trans-1,2-dichloroethene (E) · bp 48 °C";
    }
    const seg = document.getElementById("heroGeoPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        set(b.dataset.g);
      })
    );
    set("cis");
  })();

  // ---------- interactive CIP E/Z alkene builder ----------
  (function () {
    const KEYS = ["Br", "Cl", "F", "OH", "NH2", "COOH", "CHO", "CH2OH", "CN", "Ph", "vinyl", "iPr", "Et", "Me", "H"];
    const sel = {
      L0: document.getElementById("gL0"),
      L1: document.getElementById("gL1"),
      R0: document.getElementById("gR0"),
      R1: document.getElementById("gR1"),
    };
    const defaults = { L0: "Br", L1: "Me", R0: "COOH", R1: "CH2OH" };
    Object.entries(sel).forEach(([id, s]) => {
      KEYS.forEach((k) => {
        const o = document.createElement("option");
        o.value = k;
        o.textContent = CIP_GROUPS[k].label;
        if (k === defaults[id]) o.selected = true;
        s.appendChild(o);
      });
    });

    const view = new Viewer(document.getElementById("ez3d"), { orient: q.view(-8, 12), extent: 3.3 });
    const tag = document.getElementById("ezTag");
    const res = document.getElementById("ezRes");
    const w1 = document.getElementById("ezW1");
    const w2 = document.getElementById("ezW2");
    const why = document.getElementById("ezWhy");

    function update() {
      const L = [sel.L0.value, sel.L1.value];
      const R = [sel.R0.value, sel.R1.value];
      const m = alkene(L, R, { highlightHigh: true, cLabels: true });
      view.setModel(m.atoms, m.bonds);

      const lTie = compareCIP(L[0], L[1]) === 0;
      const rTie = compareCIP(R[0], R[1]) === 0;
      if (m.ez === "none") {
        const who = lTie && rTie ? "both C1 and C2" : lTie ? "C1" : "C2";
        res.textContent = "No E/Z";
        res.style.color = "#93a7c4";
        tag.textContent = `identical groups on ${who} — no geometric isomers`;
        w1.textContent = lTie ? "tie!" : CIP_GROUPS[L[m.lHi]].label;
        w2.textContent = rTie ? "tie!" : CIP_GROUPS[R[m.rHi]].label;
        why.innerHTML =
          `<h4>Why there is no E/Z isomerism</h4>` +
          `<p>Two identical substituents sit on ${who}. Swapping them produces the exact same molecule.</p>`;
        return;
      }

      const lWin = L[m.lHi], lLose = L[1 - m.lHi];
      const rWin = R[m.rHi], rLose = R[1 - m.rHi];
      res.textContent = m.ez === "Z" ? "Z (zusammen)" : "E (entgegen)";
      res.style.color = m.ez === "Z" ? "#f4b942" : "#44d1b6";
      tag.textContent = m.ez === "Z" ? "Z — high-priority groups on same side" : "E — high-priority groups on opposite sides";
      w1.textContent = CIP_GROUPS[lWin].label;
      w2.textContent = CIP_GROUPS[rWin].label;
      why.innerHTML =
        `<h4>CIP priority breakdown</h4>` +
        `<p><b>On C1:</b> ${CIP_GROUPS[lWin].label} (${CIP_GROUPS[lWin].why}) beats ${CIP_GROUPS[lLose].label} (${CIP_GROUPS[lLose].why}).</p>` +
        `<p><b>On C2:</b> ${CIP_GROUPS[rWin].label} (${CIP_GROUPS[rWin].why}) beats ${CIP_GROUPS[rLose].label} (${CIP_GROUPS[rLose].why}).</p>` +
        `<p>The two winners sit on <b>${m.ez === "Z" ? "the same side" : "opposite sides"}</b> of the C=C axis → <strong>(${m.ez})</strong>.</p>`;
    }

    Object.values(sel).forEach((s) => s.addEventListener("change", update));
    document.getElementById("ezSwap").addEventListener("click", () => {
      const tmp = sel.R0.value;
      sel.R0.value = sel.R1.value;
      sel.R1.value = tmp;
      update();
    });
    const CHALLENGES = [
      ["Br", "Me", "H", "Me"],
      ["Cl", "F", "CN", "vinyl"],
      ["OH", "NH2", "CHO", "CH2OH"],
      ["Ph", "iPr", "Et", "Me"],
      ["COOH", "CN", "Cl", "OH"],
    ];
    let cIdx = 0;
    document.getElementById("ezRand").addEventListener("click", () => {
      const [a, b, c, d] = CHALLENGES[cIdx++ % CHALLENGES.length];
      sel.L0.value = a; sel.L1.value = b; sel.R0.value = c; sel.R1.value = d;
      update();
    });
    update();
  })();

  // ---------- 3D bicyclic endo / exo viewer (norbornene) ----------
  (function () {
    const view = new Viewer(document.getElementById("endo3d"), { orient: q.view(-32, 18), autoSpin: 0.25, extent: 3.1 });
    const tag = document.getElementById("endoTag");
    const posOut = document.getElementById("endoPos");
    const roleOut = document.getElementById("endoRole");
    const info = document.getElementById("endoInfo");

    function show(isEndo) {
      const m = norbornene(isEndo);
      view.setModel(m.atoms, m.bonds);
      tag.textContent = isEndo ? "endo isomer · X tucked under cage toward C=C" : "exo isomer · X pointing out toward gold C7 bridge";
      posOut.textContent = isEndo ? "endo (under cage)" : "exo (outside cage)";
      posOut.style.color = isEndo ? "#ff8fc7" : "#44d1b6";
      roleOut.textContent = isEndo ? "kinetic major (orbital overlap)" : "thermodynamic (less crowded)";
      info.innerHTML = isEndo
        ? `<h4>endo diastereomer</h4><p>Substituent <b>X</b> (pink) points <em>down and inward</em>, syn to the larger teal <code>C=C</code> two-carbon bridge and anti to the gold <code>C7</code> methano bridge. In Diels–Alder cycloadditions, secondary π-orbital overlap favours this tighter transition state.</p>`
        : `<h4>exo diastereomer</h4><p>Substituent <b>X</b> (pink) points <em>up and outward</em>, syn to the shorter gold <code>C7</code> bridge and away from the <code>C=C</code> bridge. It is sterically less congested than the endo diastereomer.</p>`;
    }

    const seg = document.getElementById("endoPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        show(b.dataset.e === "endo");
      })
    );
    show(true);
  })();

  // ---------- 3D cumulene explorer ----------
  (function () {
    const view = new Viewer(document.getElementById("cum3d"), { orient: q.view(-25, 18), autoSpin: 0.25, extent: 3.8 });
    const tag = document.getElementById("cumTag");
    const plOut = document.getElementById("cumPlanes");
    const tyOut = document.getElementById("cumType");
    const info = document.getElementById("cumInfo");

    const DATA = {
      1: {
        tag: "alkene (1 double bond) · C₂H₂Cl₂",
        planes: "coplanar (0°)",
        type: "E / Z geometric",
        title: "1 double bond — flat and coplanar",
        text: "Both terminal carbons are sp²-hybridised and use parallel p orbitals for the π bond, forcing all four substituents into one flat plane. Swapping the right-hand pair switches Z to E.",
      },
      2: {
        tag: "allene (2 consecutive double bonds) · C₃H₂Cl₂",
        planes: "perpendicular (90°)",
        type: "Axial chirality (no E/Z!)",
        title: "2 double bonds — twisted by 90°!",
        text: "The central sp carbon uses two orthogonal p orbitals (one vertical, one horizontal) to bond left and right. That forces the two end planes to sit at 90°. An unsymmetrical allene has NO mirror plane and is chiral — even with zero chiral carbons!",
      },
      3: {
        tag: "butatriene (3 consecutive double bonds) · C₄H₂Cl₂",
        planes: "coplanar (180° = 0°)",
        type: "E / Z geometric",
        title: "3 double bonds — twisted 90° twice, flat again",
        text: "Two 90° twists bring the terminal groups right back into the same plane. Just like an ordinary alkene, a substituted butatriene comes in cis (Z) and trans (E) diastereomers.",
      },
    };

    function show(n) {
      const m = cumulene(n, ["Cl", "H"], ["Cl", "H"]);
      view.setModel(m.atoms, m.bonds);
      const d = DATA[n];
      tag.textContent = d.tag;
      plOut.textContent = d.planes;
      tyOut.textContent = d.type;
      info.innerHTML = `<h4>${d.title}</h4><p>${d.text}</p>`;
    }

    const seg = document.getElementById("cumPick");
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        show(+b.dataset.n);
      })
    );
    show(1);
  })();
})();
