// WHAT HAPPENS NEXT render core. One implementation, two hosts: render.js (Deno, offline, frames to ffmpeg)
// and web/player.js (browser, live, pointer wired in). Scene shaders -> HDR -> text -> bloom -> tone map.
//
//   const eng = await createEngine(device, timeline, { common, loadScene, text, finalFormat, scale });
//   await eng.prepare();                      // compile every scene in the timeline; throws with file:line on errors
//   eng.frame(t, targetView, { seed, mouse: [x, y, on, down], from: [x, y], drift, hold, lab: [on, tool, seconds, 0], budget, text });
//
// A scene whose source starts with  //!sim W H [substeps]  owns a float state texture that its sim() advances at a
// fixed step, so a simulation gives the same picture at time t however the frames before it were visited.

export async function createEngine(device, tl, opts) {
  const LW = tl.w, LH = tl.h, FPS = tl.fps, scale = opts.scale ?? 1;
  const W = Math.round(LW * scale), H = Math.round(LH * scale);
  const HDR = "rgba16float";
  const STATE = device.features.has("float32-filterable") ? "rgba32float" : HDR;   // particle positions want the precision
  const VS = "@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return vec4f(p * 2.0 - 1.0, 0.0, 1.0); }\n";
  const lin = device.createSampler({ magFilter: "linear", minFilter: "linear", addressModeU: "clamp-to-edge", addressModeV: "clamp-to-edge" });
  const U = GPUTextureUsage, tex = (w, h, format = HDR) => device.createTexture({ size: [w, h], format, usage: U.RENDER_ATTACHMENT | U.TEXTURE_BINDING | U.COPY_SRC | U.COPY_DST });

  async function module(code, label, lineOffset = 0) {
    const m = device.createShaderModule({ code, label });
    const errs = (await m.getCompilationInfo()).messages.filter((x) => x.type === "error");
    if (errs.length) throw new Error("shader compile failed:\n" + errs.map((e) => label + ":" + (e.lineNum - lineOffset) + ":" + e.linePos + " " + e.message).join("\n"));
    return m;
  }

  // ---- scenes ----
  const sceneBGL = device.createBindGroupLayout({ entries: [
    { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: {} },
    { binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: {} },
  ] });
  const sceneLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBGL] });
  const scenes = new Map();   // name -> { pipe, sim: null | { pipe, w, h, sub } }
  async function scene(name) {
    if (scenes.has(name)) return scenes.get(name);
    const src = await opts.loadScene(name), head = VS + opts.common + "\n";
    const hdr = src.match(/^\/\/!sim\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
    const main = "\n@fragment fn fs(@builtin(position) f: vec4f) -> @location(0) vec4f { var p = (f.xy - 0.5 * u.res.xy) / (0.5 * u.res.y); p.y = -p.y; return vec4f(max(scene(p), vec3f(0.0)), 1.0); }\n" +
      (hdr ? "@fragment fn fsim(@builtin(position) f: vec4f) -> @location(0) vec4f { return sim(vec2i(f.xy)); }\n" : "");
    const m = await module(head + src + main, name + ".wgsl", head.split("\n").length - 1);
    const mk = (entryPoint, format) => device.createRenderPipelineAsync({ layout: sceneLayout, vertex: { module: m, entryPoint: "vs" }, fragment: { module: m, entryPoint, targets: [{ format }] } });
    const s = { pipe: await mk("fs", HDR), sim: hdr ? { pipe: await mk("fsim", STATE), w: +hdr[1], h: +hdr[2], sub: +(hdr[3] ?? 1) } : null };
    scenes.set(name, s);
    return s;
  }
  const uniBuf = () => device.createBuffer({ size: 160, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const sceneU = [uniBuf(), uniBuf()], simU = uniBuf();
  const sceneT = [tex(W, H), tex(W, H)];
  const dummy = tex(1, 1, STATE).createView();
  const sceneBG = (buf, view) => device.createBindGroup({ layout: sceneBGL, entries: [{ binding: 0, resource: { buffer: buf } }, { binding: 1, resource: view }, { binding: 2, resource: lin }] });

  function uniform(s, t, o, st) {
    const f = new Float32Array(40), m = o.mouse ?? [0, 0, 0, 0];
    f.set([W, H, LW / LH, 2 / H, t - s.start, s.dur, t + (o.drift ?? 0), (t - s.start) / s.dur]);
    for (let i = 0; i < 12; i++) f[8 + i] = s.cues[i] ?? 1e6;
    f.set(s.par, 20);
    f.set(m, 24);
    if (st) f.set([st.w, st.h, st.steps, 1 / (FPS * st.sub)], 28);
    if (o.lab) f.set(o.lab, 32);
    f.set(o.from ?? m.slice(0, 2), 36);
    return f;
  }

  // ---- simulation state: one ping-pong pair per shot on screen ----
  const sims = new Map();   // shot id -> { w, h, sub, tex[2], view[2], cur, frames, steps }
  function advance(shot, sc, t, o) {
    const target = Math.max(0, Math.floor((t - shot.start) * FPS + 1e-4));
    let st = sims.get(shot.id);
    if (!st) {
      const tx = [tex(sc.sim.w, sc.sim.h, STATE), tex(sc.sim.w, sc.sim.h, STATE)];
      st = { w: sc.sim.w, h: sc.sim.h, sub: sc.sim.sub, tex: tx, view: tx.map((x) => x.createView()), cur: 0, frames: 0, steps: 0 };
      sims.set(shot.id, st);
    }
    if (st.frames > target + 1) { st.frames = 0; st.steps = 0; }   // time went backwards: replay from the start
    const step = (time, o) => {
      device.queue.writeBuffer(simU, 0, uniform(shot, time, o, st));
      const enc = device.createCommandEncoder();
      const p = enc.beginRenderPass({ colorAttachments: [{ view: st.view[1 - st.cur], loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }] });
      p.setPipeline(sc.sim.pipe); p.setBindGroup(0, sceneBG(simU, st.view[st.cur])); p.draw(3); p.end();
      device.queue.submit([enc.finish()]);
      st.cur = 1 - st.cur; st.steps++;
    };
    const replay = { drift: o.drift }, film = { ...o, lab: null };   // film time is the film's: no lab in it, and nobody touches a replay
    if (st.steps === 0) step(shot.start, replay);                     // FRAME() == 0: the initial state
    // a live host gives a budget: after a jump the simulation catches up over several frames, on screen, instead of freezing the page
    for (let n = o.budget ?? Infinity; st.frames < target && n > 0; n--) {
      const oo = target - st.frames > 2 ? replay : film;
      for (let k = 0; k < st.sub; k++) step(shot.start + (st.frames + k / st.sub) / FPS, oo);
      st.frames++;
    }
    if (st.frames >= target) {                                         // paused in the live edition: the simulation runs on, o.hold film frames a call
      st.owed = (st.owed ?? 0) + (+o.hold || 0) * st.sub;
      for (; st.owed >= 1; st.owed--) { step(t, o); st.ran = true; }
    }
    return st;
  }

  // ---- post ----
  const texBGL = device.createBindGroupLayout({ entries: [
    { binding: 0, visibility: GPUShaderStage.FRAGMENT | GPUShaderStage.VERTEX, buffer: { type: "uniform", hasDynamicOffset: true, minBindingSize: 32 } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: {} },
    { binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: {} },
    { binding: 3, visibility: GPUShaderStage.FRAGMENT, texture: {} },
  ] });
  const texLayout = device.createPipelineLayout({ bindGroupLayouts: [texBGL] });
  const PH = "struct P { a: vec4f, b: vec4f };\n@group(0) @binding(0) var<uniform> P_: P;\n@group(0) @binding(1) var S: sampler;\n@group(0) @binding(2) var A: texture_2d<f32>;\n@group(0) @binding(3) var B: texture_2d<f32>;\n";
  async function post(label, body, format, blend) {
    const m = await module(VS + PH + body, label);
    return device.createRenderPipeline({ layout: texLayout, vertex: { module: m, entryPoint: "vs" }, fragment: { module: m, entryPoint: "fs", targets: [{ format, blend }] } });
  }
  // a.x = mix A->B, a.y = brightness
  const pComp = await post("comp", "@fragment fn fs(@builtin(position) f: vec4f) -> @location(0) vec4f { let uv = f.xy / P_.b.xy; return vec4f(mix(textureSampleLevel(A, S, uv, 0.0).rgb, textureSampleLevel(B, S, uv, 0.0).rgb, P_.a.x) * P_.a.y, 1.0); }", HDR);
  // text quad: a = rect in NDC (x0, y0, w, h), b.x = alpha
  const QVS = "struct VO { @builtin(position) pos: vec4f, @location(0) uv: vec2f };\n@vertex fn vs(@builtin(vertex_index) i: u32) -> VO { let c = vec2f(f32(i & 1u), f32((i >> 1u) & 1u)); var o: VO; o.pos = vec4f(P_.a.x + c.x * P_.a.z, P_.a.y - c.y * P_.a.w, 0.0, 1.0); o.uv = c; return o; }\n";
  const premul = { color: { srcFactor: "one", dstFactor: "one-minus-src-alpha" }, alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha" } };
  const mText = await module(PH + QVS + "@fragment fn fs(v: VO) -> @location(0) vec4f { let c = textureSampleLevel(A, S, v.uv, 0.0); return vec4f(c.rgb * 1.2, c.a) * P_.b.x; }", "text");
  const pText = device.createRenderPipeline({ layout: texLayout, vertex: { module: mText, entryPoint: "vs" }, primitive: { topology: "triangle-strip" }, fragment: { module: mText, entryPoint: "fs", targets: [{ format: HDR, blend: premul }] } });
  // bloom: downsample (a.x = 1 for the thresholded first step), upsample (additive)
  const pDown = await post("down", "@fragment fn fs(@builtin(position) f: vec4f) -> @location(0) vec4f { let d = 1.0 / vec2f(textureDimensions(A)); let uv = f.xy * 2.0 * d;\n" +
    "var c = textureSampleLevel(A, S, uv, 0.0).rgb * 4.0; for (var i = 0; i < 4; i++) { let o = vec2f(f32(i & 1) * 2.0 - 1.0, f32(i >> 1u) * 2.0 - 1.0); c += textureSampleLevel(A, S, uv + o * d, 0.0).rgb * 2.0 + textureSampleLevel(A, S, uv + o * d * 2.0, 0.0).rgb; }\n" +
    "c /= 16.0; if (P_.a.x > 0.5) { let l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.55, 1.6, l); c = min(c, vec3f(24.0)); } return vec4f(c, 1.0); }", HDR);
  const add = { color: { srcFactor: "one", dstFactor: "one" }, alpha: { srcFactor: "one", dstFactor: "one" } };
  const pUp = await post("up", "@fragment fn fs(@builtin(position) f: vec4f) -> @location(0) vec4f { let d = 1.0 / vec2f(textureDimensions(A)); let uv = f.xy * 0.5 * d; var c = vec3f(0.0);\n" +
    "for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { c += textureSampleLevel(A, S, uv + vec2f(f32(x), f32(y)) * d, 0.0).rgb * f32((2 - abs(x)) * (2 - abs(y))); } } return vec4f(c / 16.0 * P_.a.x, 1.0); }", HDR, add);
  // final: A = hdr, B = bloom (half res). a.x = frame seed
  const pFinal = await post("final", "fn aces(x: vec3f) -> vec3f { return clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), vec3f(0.0), vec3f(1.0)); }\n" +
    "fn h(p: vec2f) -> f32 { var q = fract(vec3f(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\n" +
    "@fragment fn fs(@builtin(position) f: vec4f) -> @location(0) vec4f { let uv = f.xy / P_.b.xy; let c = uv - 0.5; let r2 = dot(c, c);\n" +
    "let ca = c * r2 * 0.006; var x = vec3f(textureSampleLevel(A, S, uv + ca, 0.0).r, textureSampleLevel(A, S, uv, 0.0).g, textureSampleLevel(A, S, uv - ca, 0.0).b);\n" +
    "let bl = textureSampleLevel(B, S, uv, 0.0).rgb; x = x + bl * 0.55; x *= 1.0 - 0.55 * smoothstep(0.12, 0.95, r2 * 1.9);\n" +
    "x = aces(x * 0.95); x = pow(x, vec3f(1.0 / 2.2));\n" +
    "let g = h(f.xy + P_.a.x * 61.7) + h(f.xy * 1.3 + P_.a.x * 17.3) - 1.0; x += g * (0.006 + 0.009 * (1.0 - x.g));\n" +
    "return vec4f(x, 1.0); }", opts.finalFormat);

  const hdrC = tex(W, H), mips = [];
  for (let i = 1; i <= 7; i++) mips.push(tex(Math.max(1, W >> i), Math.max(1, H >> i)));
  const texViews = [];
  for (const t of tl.textures) {
    const g = device.createTexture({ size: [t.w, t.h], format: "rgba8unorm", usage: U.TEXTURE_BINDING | U.COPY_DST });
    device.queue.writeTexture({ texture: g }, opts.text.subarray(t.off, t.off + t.w * t.h * 4), { bytesPerRow: t.w * 4 }, [t.w, t.h]);
    texViews.push(g.createView());
  }
  const SLOTS = 768, slotBuf = device.createBuffer({ size: SLOTS * 256, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const slotData = new Float32Array(SLOTS * 64), bgCache = new Map();
  function bindTex(a, b, key) {
    if (!bgCache.has(key)) bgCache.set(key, device.createBindGroup({ layout: texBGL, entries: [{ binding: 0, resource: { buffer: slotBuf, size: 32 } }, { binding: 1, resource: lin }, { binding: 2, resource: a }, { binding: 3, resource: b }] }));
    return bgCache.get(key);
  }
  const V = { sA: sceneT[0].createView(), sB: sceneT[1].createView(), c: hdrC.createView(), m: mips.map((m) => m.createView()) };
  const ssf = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

  /** Which shots are on screen at t: a (and b while crossfading), the mix between them and the fade-to-black level. */
  function at(t) {
    const sh = tl.shots;
    let i = sh.findIndex((s) => t < s.start + s.dur); if (i < 0) i = sh.length - 1;
    let a = sh[i], b = null, mix = 0, bright = 1;
    const black = (x) => !x || x.fade === "black";
    const prev = sh[i - 1], next = sh[i + 1], end = a.start + a.dur;
    if (black(a) || black(prev)) bright = Math.min(bright, ssf((t - a.start) / (i === 0 ? 2.5 : 1.1)));
    if (black(a) || black(next)) bright = Math.min(bright, ssf((end - t) / 1.1));
    if (!black(a) && !black(next) && t > end - tl.xf / 2) { b = next; mix = ssf((t - end) / tl.xf + 0.5); }
    else if (!black(a) && !black(prev) && t < a.start + tl.xf / 2) { b = a; a = prev; mix = ssf((t - b.start) / tl.xf + 0.5); }
    return { a, b, mix, bright, index: i };
  }

  /** Draw the film at time t into view. Every scene on screen must have been prepared. */
  function frame(t, view, o = {}) {
    const { a, b, mix, bright } = at(t);
    for (const st of sims.values()) st.ran = false;
    const live = [a, b].filter(Boolean).map((s, k) => {
      const sc = scenes.get(s.scene);
      if (!sc) throw new Error("scene not prepared: " + s.scene);
      const st = sc.sim ? advance(s, sc, t, o) : null;
      device.queue.writeBuffer(sceneU[k], 0, uniform(s, t, o, st));
      return { sc, bg: sceneBG(sceneU[k], st ? st.view[st.cur] : dummy), target: k ? V.sB : V.sA };
    });
    for (const [id, st] of sims) if (id !== a.id && id !== b?.id) { st.tex.forEach((x) => x.destroy()); sims.delete(id); }

    const enc = device.createCommandEncoder();
    const draw = (pipe, target, bg, off, load = false) => {
      const p = enc.beginRenderPass({ colorAttachments: [{ view: target, loadOp: load ? "load" : "clear", storeOp: "store", clearValue: [0, 0, 0, 1] }] });
      p.setPipeline(pipe); if (off) p.setBindGroup(0, bg, off); else p.setBindGroup(0, bg); p.draw(3); p.end();
    };
    let slot = 0;
    const put = (v) => { slotData.set(v.concat([0, 0, 0, 0, 0, 0, 0, 0]).slice(0, 8), slot * 64); return [slot++ * 256]; };
    for (const l of live) draw(l.sc.pipe, l.target, l.bg, null);
    draw(pComp, V.c, bindTex(V.sA, V.sB, "comp"), put([b ? mix : 0, bright, 0, 0, W, H]));

    // on-screen text (positions are in timeline pixels, top-left origin)
    const quads = [];
    for (const ov of tl.overlays) {
      if (t < ov.t0 || t > ov.t1) continue;
      const ain = ssf((t - ov.t0) / ov.fi), al = Math.min(ain, ssf((ov.t1 - t) / ov.fo));
      if (al <= 0.002) continue;
      const y = ov.vy ? ov.pos[1] - ov.vy * (t - ov.t0) : ov.pos[1] + (1 - ain) * 10;
      if (y > LH || y + tl.textures[ov.tex].h < 0) continue;
      quads.push({ tex: ov.tex, x: ov.pos[0], y, al });
    }
    if (quads.length && o.text !== false) {
      const p = enc.beginRenderPass({ colorAttachments: [{ view: V.c, loadOp: "load", storeOp: "store" }] });
      p.setPipeline(pText);
      for (const q of quads.slice(0, SLOTS - 24)) {
        const tt = tl.textures[q.tex];
        p.setBindGroup(0, bindTex(texViews[q.tex], texViews[q.tex], "t" + q.tex), put([q.x / LW * 2 - 1, 1 - q.y / LH * 2, tt.w / LW * 2, tt.h / LH * 2, q.al, 0, 0, 0]));
        p.draw(4);
      }
      p.end();
    }
    draw(pDown, V.m[0], bindTex(V.c, V.c, "d0"), put([1]));
    for (let k = 1; k < mips.length; k++) draw(pDown, V.m[k], bindTex(V.m[k - 1], V.m[k - 1], "d" + k), put([0]));
    for (let k = mips.length - 1; k >= 1; k--) draw(pUp, V.m[k - 1], bindTex(V.m[k], V.m[k], "u" + k), put([0.95]), true);
    // the final pass targets whatever the host hands us (a canvas texture changes every frame): no cached bind group needed beyond A/B
    draw(pFinal, view, bindTex(V.c, V.m[0], "final"), put([(o.seed ?? Math.round(t * FPS)) % 1000, 0, 0, 0, W, H]));
    device.queue.writeBuffer(slotBuf, 0, slotData, 0, slot * 64);
    device.queue.submit([enc.finish()]);
    return [...sims.values()].some((st) => st.ran);   // whether a held simulation stepped (and so saw the pointer where it now is)
  }

  /** Compile scenes (all in the timeline by default). Returns the names that failed with their messages. */
  async function prepare(names, onProgress) {
    names = names ?? [...new Set(tl.shots.map((s) => s.scene))];
    const failed = [];
    for (let i = 0; i < names.length; i++) {
      try { await scene(names[i]); } catch (e) { failed.push({ name: names[i], error: String(e.message ?? e) }); }
      onProgress?.(i + 1, names.length);
    }
    return failed;
  }

  /** Start every running simulation again from its shot's first frame (what a viewer did to it is forgotten). */
  const resetSims = () => { for (const st of sims.values()) { st.frames = 0; st.steps = 0; } };
  return { W, H, frame, prepare, at, resetSims, has: (name) => scenes.has(name), stateFormat: STATE };
}
