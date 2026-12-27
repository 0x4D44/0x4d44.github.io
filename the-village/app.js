(() => {
  "use strict";

  // ── 1. Film scene seek buttons ──────────────────────────────
  const film = document.getElementById("film-player");
  document.querySelectorAll("[data-seek]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sec = Number(btn.getAttribute("data-seek"));
      if (!film || Number.isNaN(sec)) return;
      const go = () => {
        film.currentTime = sec;
        film.play().catch(() => {});
      };
      if (film.readyState >= 1) go();
      else {
        film.addEventListener("loadedmetadata", go, { once: true });
        film.load();
      }
      film.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  // ── 2. Embroidered cloth flip toggle ────────────────────────
  const flip = document.getElementById("flip");
  if (flip) {
    flip.addEventListener("click", () => {
      const reverse = flip.getAttribute("aria-pressed") === "false";
      flip.setAttribute("aria-pressed", String(reverse));
      const label = flip.querySelector("span");
      if (label) label.textContent = reverse ? "Turn back ↻" : "Turn cloth over ↻";
    });
  }

  // ── 3. Gallery lightbox ─────────────────────────────────────
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbTitle = document.getElementById("lb-title");
  const lbCap = document.getElementById("lb-cap");
  const lbClose = document.getElementById("lb-close");
  let lastFocus = null;

  function openLightbox(src, title, caption) {
    if (!lb) return;
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = title;
    lbTitle.textContent = title;
    lbCap.textContent = caption || "";
    lb.hidden = false;
    lbClose.focus();
  }
  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    lbImg.removeAttribute("src");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }
  if (lb) {
    lbClose.addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }
  document.querySelectorAll("[data-lightbox]").forEach((el) => {
    el.addEventListener("click", () => {
      openLightbox(
        el.getAttribute("data-lightbox"),
        el.getAttribute("data-title") || "",
        el.getAttribute("data-caption") || ""
      );
    });
  });

  // ── 4. Reading path descriptions ────────────────────────────
  const PATH_DESC = {
    "Two seats": "The core thread adapted into On Seven — from the missed ferry in rotation 7 to the simultaneous endings in month 3 and the post-office pins in month 12.",
    "Thursday": "H asks D a question on Month 1 Day 1; a kitchen calendar and a three-letter telegram (URS) bring them back to it in month 12.",
    "The front door": "Follow A’s imaginary pie shelf, the queue, and the woman with a key from post O01-A to the end of month six.",
    "Through the door": "J threads red wool through the four holes the pie shelf left behind in M7D01.1-J, and discovers what the stitches look like from the other side.",
    "The paving stone": "J asks for a photograph from behind to catch a glimpse of Mum, returning to the loose paving stone eleven months later.",
    "The oboe": "Listen for the creaking floorboards in M1D11.1-E and hear them played back in the opposite order in month six.",
    "Two voices at the door": "A finally comes home carrying a pie in month two, only to find the shelf gone.",
    "The woman from Inverness": "A queue waits for a story; D offers a third sentence in M4D04.1-D, setting off three months of competing drafts and insertions.",
    "The ring": "Three parallel versions of the same moment on M5D21.1, and how a set of handkerchiefs turns into a proposal.",
    "The bridge": "Follow A’s missing pie shelf from a doorstep into the route of a wedding procession.",
    "Miss Bell": "The first half of a detective story turns up under an armchair — including G and O’s simultaneous matching scraps on M8D23.1.",
    "The bandstand": "N requests a waltz for the man who sat through six hours of dancing without any music; E’s father wants to arrive in time for the tuning.",
    "The washing line": "K hangs wet books out to dry; a girl in yellow wellingtons asks for a rhyme, and all 17 speakers add 22 quatrains.",
    "The spare machine": "The chipped blue cup from D’s first post (R01-D) stays paused until a museum visitor learns why the tape cannot be unpaused.",
    "On the wall": "How the villagers hang, measure and respond to the pictures generated in months nine and ten.",
    "Under the cloth": "I and M request the underside of the embroidered village tablecloth — and the paws reaching for a dangling green thread.",
    "Half past five": "Two cats by an amber cottage lamp, a wet winter lane, and the distance F got before starting to run.",
    "A long picnic": "K and M’s year-long thread, ending behind the door in month twelve.",
  };

  // ── 5. Full-year searchable board ───────────────────────────
  const monthSel = document.getElementById("month-sel");
  const daySel = document.getElementById("day-sel");
  const speakerSel = document.getElementById("speaker-sel");
  const pathSel = document.getElementById("path-sel");
  const findInput = document.getElementById("find-input");
  const resetBtn = document.getElementById("reset-btn");
  const feedEl = document.getElementById("board-feed");
  const statusEl = document.getElementById("board-status");
  const pathDescEl = document.getElementById("path-desc");
  const moreWrap = document.getElementById("load-more-wrap");
  const moreBtn = document.getElementById("load-more-btn");

  const PAGE_SIZE = 60;
  let DATA = null;
  let postIndex = new Map();
  let filtered = [];
  let shownCount = PAGE_SIZE;

  function roundHeading(p) {
    // [id, stage, month, day, round, speaker, text]
    const stage = p[1], m = p[2], d = p[3], r = p[4];
    if (m === 0) {
      if (stage === "opening") return `Opening · ${r}`;
      return `Rotation · ${r}`;
    }
    const suffix = (d === 7 || d === 14 || d === 21 || d === 28)
      ? (r === 2 ? " · II" : " · I")
      : "";
    return `Month ${m} · Day ${d}${suffix}`;
  }

  function roundKey(p) {
    return `${p[1]}:${p[2]}:${p[3]}:${p[4]}`;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatParagraphs(text) {
    return text
      .split(/\n\s*\n/)
      .map((para) => `<p>${escapeHtml(para).replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  function renderWork(id) {
    const w = DATA.gallery[id];
    if (!w) return "";
    if (w.type === "audio") {
      return `<div class="post-work">
        <audio controls preload="none" src="${w.src}"></audio>
        <small><strong>${escapeHtml(w.title)}</strong> — ${escapeHtml(w.caption)}</small>
      </div>`;
    }
    return `<div class="post-work">
      <img loading="lazy" src="${w.src}" alt="${escapeHtml(w.caption)}"
           data-lb-src="${w.src}" data-lb-title="${escapeHtml(w.title)}" data-lb-cap="${escapeHtml(w.caption)}">
      <small><strong>${escapeHtml(w.title)}</strong> — ${escapeHtml(w.caption)}</small>
    </div>`;
  }

  function renderSlice() {
    if (!DATA) return;
    const slice = filtered.slice(0, shownCount);
    if (slice.length === 0) {
      feedEl.innerHTML = `<div class="round-group"><p style="margin:0;color:var(--muted)">No entries match those filters.</p></div>`;
      moreWrap.hidden = true;
      return;
    }

    const groups = [];
    let currentKey = null;
    let currentGroup = null;
    for (const p of slice) {
      const k = roundKey(p);
      if (k !== currentKey) {
        currentKey = k;
        currentGroup = { title: roundHeading(p), items: [] };
        groups.push(currentGroup);
      }
      currentGroup.items.push(p);
    }

    feedEl.innerHTML = groups.map((g) => {
      const itemsHtml = g.items.map((p) => {
        const id = p[0], sp = p[5], txt = p[6];
        const cls = sp === "Host" ? "post-who host" : "post-who";
        return `<article class="post-item" id="post-${id}" data-pid="${id}">
          <div class="${cls}">${escapeHtml(sp)}</div>
          <div class="post-body">
            ${formatParagraphs(txt)}
            ${renderWork(id)}
            <div class="post-id-line"><a href="#${id}">${id}</a></div>
          </div>
        </article>`;
      }).join("");
      return `<div class="round-group"><h3>${escapeHtml(g.title)}</h3>${itemsHtml}</div>`;
    }).join("");

    // Wire lightbox on inline archive thumbnails
    feedEl.querySelectorAll("[data-lb-src]").forEach((img) => {
      img.addEventListener("click", () => {
        openLightbox(
          img.getAttribute("data-lb-src"),
          img.getAttribute("data-lb-title"),
          img.getAttribute("data-lb-cap")
        );
      });
    });

    if (filtered.length > slice.length) {
      moreWrap.hidden = false;
      const rem = filtered.length - slice.length;
      moreBtn.textContent = `Show ${Math.min(PAGE_SIZE, rem)} more (${rem} remaining)`;
    } else {
      moreWrap.hidden = true;
    }
  }

  function applyFilters(resetLimit = true) {
    if (!DATA) return;
    const mVal = monthSel.value;
    const dVal = daySel.value;
    const spVal = speakerSel.value;
    const pathVal = pathSel.value;
    const q = findInput.value.trim().toLowerCase();

    if (mVal === "0") {
      daySel.value = "";
      daySel.disabled = true;
    } else {
      daySel.disabled = false;
    }

    const pathSet = pathVal ? new Set(DATA.paths[pathVal] || []) : null;
    pathDescEl.textContent = pathVal ? (PATH_DESC[pathVal] || `${pathSet.size} entries in this reading path.`) : "";

    filtered = DATA.posts.filter((p) => {
      if (pathSet && !pathSet.has(p[0])) return false;
      if (mVal !== "" && String(p[2]) !== mVal) return false;
      if (dVal !== "" && String(p[3]) !== dVal) return false;
      if (spVal !== "" && p[5] !== spVal) return false;
      if (q) {
        const hay = `${p[0]} ${p[5]} ${p[6]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (resetLimit) shownCount = pathVal ? Math.max(PAGE_SIZE, filtered.length) : PAGE_SIZE;

    const total = DATA.posts.length;
    statusEl.textContent = `Showing ${Math.min(shownCount, filtered.length)} of ${filtered.length} matching entries (${total} total on the board)`;
    renderSlice();
  }

  function jumpToPost(id) {
    if (!DATA || !postIndex.has(id)) return false;
    const post = postIndex.get(id);
    // Show that post's month so the surrounding context is visible
    pathSel.value = "";
    speakerSel.value = "";
    findInput.value = "";
    monthSel.value = String(post[2]);
    daySel.value = post[2] === 0 ? "" : "";
    applyFilters(true);
    // Ensure post is within shownCount
    const idx = filtered.findIndex((p) => p[0] === id);
    if (idx >= shownCount) {
      shownCount = idx + 20;
      renderSlice();
    }
    const el = document.getElementById(`post-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
      return true;
    }
    return false;
  }

  function openReadingPath(name) {
    if (!DATA || !DATA.paths[name]) return;
    monthSel.value = "";
    daySel.value = "";
    speakerSel.value = "";
    findInput.value = "";
    pathSel.value = name;
    applyFilters(true);
    document.getElementById("archive").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Wire all [data-path] buttons and [data-pid-link] anchors
  document.querySelectorAll("[data-path]").forEach((btn) => {
    btn.addEventListener("click", () => openReadingPath(btn.getAttribute("data-path")));
  });
  document.querySelectorAll("a[href^='#']").forEach((a) => {
    const targetId = a.getAttribute("href").slice(1);
    if (/^(O\d+|R\d+|M\d+D\d+)/.test(targetId)) {
      a.addEventListener("click", (e) => {
        if (DATA && postIndex.has(targetId)) {
          e.preventDefault();
          history.replaceState(null, "", `#${targetId}`);
          jumpToPost(targetId);
        }
      });
    }
  });

  if (moreBtn) {
    moreBtn.addEventListener("click", () => {
      shownCount += PAGE_SIZE;
      statusEl.textContent = `Showing ${Math.min(shownCount, filtered.length)} of ${filtered.length} matching entries (${DATA.posts.length} total on the board)`;
      renderSlice();
    });
  }

  if (monthSel) {
    monthSel.addEventListener("change", () => { pathSel.value = ""; applyFilters(true); });
    daySel.addEventListener("change", () => { pathSel.value = ""; applyFilters(true); });
    speakerSel.addEventListener("change", () => { pathSel.value = ""; applyFilters(true); });
    pathSel.addEventListener("change", () => {
      if (pathSel.value) { monthSel.value = ""; daySel.value = ""; speakerSel.value = ""; findInput.value = ""; }
      applyFilters(true);
    });
    findInput.addEventListener("input", () => {
      if (findInput.value.trim()) { monthSel.value = ""; daySel.value = ""; }
      applyFilters(true);
    });
    resetBtn.addEventListener("click", () => {
      monthSel.value = "0";
      daySel.value = "";
      speakerSel.value = "";
      pathSel.value = "";
      findInput.value = "";
      applyFilters(true);
    });
  }

  // Load board.json
  fetch("board.json")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((json) => {
      DATA = json;
      for (const p of DATA.posts) postIndex.set(p[0], p);

      // Populate dropdowns
      for (let i = 1; i <= 12; i++) monthSel.add(new Option(`Month ${i}`, String(i)));
      for (let i = 1; i <= 30; i++) daySel.add(new Option(`Day ${i}`, String(i)));
      for (const sp of [..."ABCDEFGHIJKLMNOPQ", "Host"]) speakerSel.add(new Option(sp, sp));
      for (const name of Object.keys(DATA.paths)) {
        pathSel.add(new Option(`${name} (${DATA.paths[name].length})`, name));
      }

      const hash = location.hash.slice(1);
      if (hash && postIndex.has(hash)) {
        jumpToPost(hash);
      } else {
        // Default to "Before" (Opening & Rotations) so initial page stays nimble
        monthSel.value = "0";
        applyFilters(true);
      }
    })
    .catch((err) => {
      if (feedEl) {
        feedEl.innerHTML = `<div class="round-group"><p style="margin:0;color:var(--thread)">Could not load board archive (${escapeHtml(String(err))}).</p></div>`;
      }
    });

  window.addEventListener("hashchange", () => {
    const hash = location.hash.slice(1);
    if (hash && postIndex.has(hash)) jumpToPost(hash);
  });
})();
