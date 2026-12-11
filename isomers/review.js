/* Chapter 8 — toolkit & practice:
   Live 3D visual stereochemistry drill bench (6 coordinate-verified R/S and E/Z
   challenges with alignment hint) + first-try score tracker & Reset button for
   the 12 written practice problems. */
(function () {
  "use strict";
  const { Viewer, tetraCentre, alkene, rankCIP, q } = IK;

  // ---------- Live 3D Visual Drill Bench ----------
  let resetDrills = () => {};
  (function () {
    const DRILLS = [
      {
        kind: "rs",
        title: "Assign (R), (S), or achiral to this bromochlorofluoromethane molecule:",
        keys: ["Br", "F", "Cl", "H"],
        orient: q.view(-30, 22),
        explain: (ans) => `CIP order: #1 –Br > #2 –Cl > #3 –F > #4 –H. With –H straight in back, 1 → 2 → 3 runs ${ans === "R" ? "clockwise → (R)" : "anticlockwise → (S)"}.`,
      },
      {
        kind: "ez",
        title: "Classic trap: assign (E), (Z), or neither to this alkene (check CIP priority, not just the methyls):",
        left: ["Br", "Me"], right: ["H", "Me"],
        orient: q.view(-8, 12),
        explain: (ans) => `On C1, –Br (Z=35) beats –CH₃ (Z=6). On C2, –CH₃ beats –H. The two winners sit on opposite sides → (${ans}) even though the two methyls are cis.`,
      },
      {
        kind: "rs",
        title: "Spin to put –H in the back and assign (R), (S), or achiral to this lactic acid enantiomer:",
        keys: ["OH", "H", "COOH", "Me"],
        orient: q.view(24, -18),
        explain: (ans) => `CIP order: #1 –OH > #2 –COOH > #3 –CH₃ > #4 –H. Looking down C–H, 1 → 2 → 3 is ${ans === "R" ? "clockwise → (R)" : "anticlockwise → (S)"}.`,
      },
      {
        kind: "ez",
        title: "Use CIP multiple-bond rules to assign (E), (Z), or neither to this substituted alkene:",
        left: ["COOH", "CHO"], right: ["CH2OH", "CN"],
        orient: q.view(-10, 10),
        explain: (ans) => `On C1, –COOH [C(O,O,O)] beats –CHO [C(O,O,H)]. On C2, –CH₂OH [C(O,H,H)] beats –C≡N [C(N,N,N)] because O (8) > N (7). Both winners sit on the same side → (${ans}).`,
      },
      {
        kind: "rs",
        title: "Assign (R), (S), or achiral to this 2-butanol stereocentre (Et = ethyl, CH₃ = methyl):",
        keys: ["OH", "Et", "Me", "H"],
        orient: q.view(145, 25),
        explain: (ans) => `CIP order: #1 –OH > #2 –CH₂CH₃ > #3 –CH₃ > #4 –H. With –H straight behind C, 1 → 2 → 3 sweeps ${ans === "R" ? "clockwise → (R)" : "anticlockwise → (S)"}.`,
      },
      {
        kind: "ez",
        title: "Final visual check — vinyl vs isopropyl. Assign (E), (Z), or neither:",
        left: ["Cl", "F"], right: ["iPr", "vinyl"],
        orient: q.view(-10, 12),
        explain: (ans) => `On C1, –Cl beats –F. On C2, –CH=CH₂ beats –CH(CH₃)₂ at the 3rd shell (duplicate C beats H). Winners sit on opposite sides → (${ans}).`,
      },
    ];

    const tag = document.getElementById("drillTag");
    const promptEl = document.getElementById("drillPrompt");
    const choicesEl = document.getElementById("drillChoices");
    const idxOut = document.getElementById("drillIdx");
    const scoreOut = document.getElementById("drillScore");
    const fb = document.getElementById("drillFeedback");
    const hintBtn = document.getElementById("drillHint");
    const nextBtn = document.getElementById("drillNext");

    const view = new Viewer(document.getElementById("drill3d"), { orient: DRILLS[0].orient, extent: 3.1 });
    let idx = 0, curModel = null, curAns = "";
    const results = new Map();

    function syncDrillScore() {
      let right = 0;
      for (const ok of results.values()) if (ok) right++;
      scoreOut.textContent = `${right} / ${results.size} (of ${DRILLS.length})`;
    }

    function loadDrill(i) {
      idx = i % DRILLS.length;
      const d = DRILLS[idx];
      if (d.kind === "rs") {
        curModel = tetraCentre(d.keys, { scaleBond: 0.9 });
        curAns = curModel.config;
        hintBtn.textContent = "Hint: put #4 in the back";
      } else {
        curModel = alkene(d.left, d.right, { highlightHigh: false, cLabels: true });
        curAns = curModel.ez;
        hintBtn.textContent = "Hint: highlight CIP winners";
      }
      view.setModel(curModel.atoms, curModel.bonds);
      view.turnTo(d.orient, 600);
      tag.textContent = `Drill ${idx + 1} / ${DRILLS.length} · ${d.kind === "rs" ? "R / S stereocentre" : "E / Z alkene"}`;
      idxOut.textContent = `${idx + 1} / ${DRILLS.length}`;
      promptEl.textContent = d.title;
      const already = results.has(idx);
      fb.innerHTML = already
        ? `<h4>Already answered</h4><p>${d.explain(curAns)}</p>`
        : `<h4>Your turn</h4><p>Inspect the 3D molecule (drag or use arrow keys) and choose its configuration.</p>`;

      choicesEl.innerHTML = "";
      const opts = d.kind === "rs"
        ? [["R", "(R) — clockwise"], ["S", "(S) — anticlockwise"], ["achiral", "Achiral (2 identical groups)"]]
        : [["E", "(E) — opposite"], ["Z", "(Z) — together"], ["none", "Neither (identical on one end)"]];
      opts.forEach(([val, label]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn";
        b.textContent = label;
        b.addEventListener("click", () => {
          if (results.has(idx)) return;
          const ok = val === curAns;
          results.set(idx, ok);
          b.setAttribute("aria-pressed", "true");
          b.style.borderColor = ok ? "#5bd6a2" : "#ff6f6f";
          syncDrillScore();
          fb.innerHTML = `<h4 style="color:${ok ? "#5bd6a2" : "#ff6f6f"}">${ok ? "✓ Correct" : `✗ Not quite — it is (${curAns})`}</h4><p>${d.explain(curAns)}</p>`;
        });
        choicesEl.appendChild(b);
      });
      syncDrillScore();
    }

    resetDrills = () => {
      results.clear();
      loadDrill(0);
    };

    hintBtn.addEventListener("click", () => {
      const d = DRILLS[idx];
      if (d.kind === "rs") {
        const rks = rankCIP(d.keys);
        const i4 = rks.indexOf(4), i1 = rks.indexOf(1);
        view.turnTo(q.lookAlong(curModel.pts[i4], curModel.pts[i1]), 900);
      } else {
        curModel = alkene(d.left, d.right, { highlightHigh: true, cLabels: true });
        view.setModel(curModel.atoms, curModel.bonds);
        view.turnTo(q.view(0, 0), 600);
      }
    });

    nextBtn.addEventListener("click", () => loadDrill(idx + 1));
    loadDrill(0);
  })();

  // ---------- Written practice first-try score & Reset ----------
  (function () {
    const quizzes = [...document.querySelectorAll(".quiz")];
    const scoreEl = document.getElementById("score");
    const resetBtn = document.getElementById("resetPractice");
    if (!scoreEl || !quizzes.length) return;

    let right = 0, answered = 0;
    const state = quizzes.map(() => ({ first: true }));

    function sync() {
      scoreEl.textContent = `${right} / ${answered} (of ${quizzes.length})`;
    }

    quizzes.forEach((qz, i) => {
      qz.querySelectorAll(".opts button").forEach((b) =>
        b.addEventListener("click", () => {
          if (!state[i].first) return;
          state[i].first = false;
          answered++;
          if (b.hasAttribute("data-ok")) right++;
          sync();
        })
      );
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        right = 0;
        answered = 0;
        quizzes.forEach((qz, i) => {
          state[i].first = true;
          qz.classList.remove("done");
          const st = qz.querySelector(".quiz-status");
          if (st) st.textContent = "";
          qz.querySelectorAll(".opts button").forEach((b) => {
            b.classList.remove("right", "wrong");
            b.removeAttribute("aria-disabled");
            b.disabled = false;
          });
        });
        resetDrills();
        sync();
      });
    }
    sync();
  })();
})();
