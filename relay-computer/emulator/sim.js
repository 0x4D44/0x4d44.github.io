// The machine in JavaScript, for the page: a relay-level simulator with the same
// rules as relays.py, and the assembler and instruction-level model from mdrelay.py.
// The page runs the two side by side and compares them after every instruction.
"use strict";
(function (root) {
  const OPS = {OPR: 0, LDA: 1, STA: 2, LDX: 3, STX: 4, ADD: 5, ACM: 6, ADI: 7, LDI: 8, JMP: 9, JC: 10, JZ: 11,
               ADM: 12, DEC: 13, SUB: 14, JNZ: 15};
  const OPR = {NOP: 0, INV: 1, CLC: 2, SEC: 4, OUT: 8, HLT: 16, FAR: 32};
  const JUMPS = [9, 10, 11, 15];
  const NAMES = Object.keys(OPS);

  function assemble(text) {
    const symbols = {}, labels = {}, code = [];  // code: [opcode, operand text, line no]
    text.split("\n").forEach((raw, i) => {
      const no = i + 1;
      let line = raw.split(";")[0].trim();
      if (line.includes("=")) {
        const [name, value] = line.split("=").map(s => s.trim());
        if (!/^[+-]?\d+$/.test(value)) throw new Error("line " + no + ": bad value " + value);
        symbols[name] = parseInt(value, 10);
        return;
      }
      if (line.includes(":")) {
        const parts = line.split(":").map(s => s.trim());
        labels[parts[0]] = code.length;
        line = parts[1];
      }
      if (!line) return;
      const space = line.indexOf(" ");
      const name = space < 0 ? line : line.slice(0, space), arg = space < 0 ? "" : line.slice(space + 1).trim();
      if (name in OPR) code.push([0, String(OPR[name]), no]);
      else if (name in OPS) code.push([OPS[name], arg, no]);
      else throw new Error("line " + no + ": unknown instruction " + name);
    });
    const far = new Set();  // jumps that need a FAR in front
    let addr;
    const value = i => {
      const [op, arg, no] = code[i];
      if (JUMPS.includes(op)) {
        if (!(arg in labels)) throw new Error("line " + no + ": unknown label " + arg);
        return addr[labels[arg]];
      }
      if (!(arg in symbols) && !/^[+-]?\d+$/.test(arg)) throw new Error("line " + no + ": bad operand '" + arg + "'");
      const n = arg in symbols ? symbols[arg] : parseInt(arg, 10);
      if (!(-64 < n && n < 64)) throw new Error("line " + no + ": operand " + n + " does not fit 6 bits");
      return n;
    };
    for (;;) {
      addr = [];
      let at = 0;
      for (let i = 0; i < code.length; i++) {
        at += far.has(i) ? 1 : 0;
        addr.push(at);  // address of the instruction itself, after any FAR
        at += 1;
      }
      addr.push(at);
      if (at > 128) throw new Error("program is " + at + " instructions; the machine holds 128");
      let more = 0;
      code.forEach(([op], i) => {
        if (JUMPS.includes(op) && value(i) >> 6 !== addr[i] >> 6 && !far.has(i)) { far.add(i); more++; }
      });
      if (!more) break;
    }
    const words = [];
    code.forEach(([op], i) => {
      if (far.has(i)) words.push(OPR.FAR);
      words.push(op << 6 | value(i) & 63);
    });
    return words;
  }

  function disassemble(word) {
    const op = word >> 6, n = word & 63;
    if (op) return NAMES[op] + " " + n;
    const bits = Object.keys(OPR).filter(k => OPR[k] & n);
    return bits.length ? bits.join("+") : "NOP";
  }

  // The instruction-level model.
  function Machine(program) {
    this.rom = program;
    this.ram = new Array(64).fill(0);
    this.a = this.c = this.pc = 0;
    this.far = 0;  // set by FAR for the next instruction only
    this.out = [];
    this.steps = 0;
    this.halted = false;
  }
  Machine.prototype.step = function () {
    const here = this.pc, op = this.rom[here] >> 6, n = this.rom[here] & 63, ram = this.ram;
    this.pc = here + 1 & 127;
    const far = this.far;
    this.far = 0;
    this.steps += 1;
    if (op === 0) {
      if (n & 1) this.a ^= 63;
      if (n & 2) this.c = 0;
      if (n & 4) this.c = 1;
      if (n & 8) this.out.push(this.a);
      if (n & 16) this.halted = true;
      if (n & 32) this.far = 1;
    } else if (op === 1) this.a = ram[n];
    else if (op === 2) ram[n] = this.a;
    else if (op === 3) this.a = ram[ram[n]];
    else if (op === 4) ram[ram[n]] = this.a;
    else if (op === 5 || op === 7 || op === 12) {  // ADD, ADI, ADM
      const total = this.a + (op === 7 ? n : ram[n]);
      this.a = total & 63; this.c = total >> 6;
      if (op === 12) ram[n] = this.a;
    } else if (op === 6) {  // ACM
      const total = ram[n] + this.c;
      this.a = total & 63; this.c = total >> 6;
      ram[n] = this.a;
    } else if (op === 8) this.a = n;
    else if (op === 13) { this.a = ram[n] - 1 & 63; ram[n] = this.a; }  // DEC
    else if (op === 14) { const m = ram[n]; this.c = m > this.a ? 1 : 0; this.a = this.a - m & 63; }  // SUB
    else if (op === 9 || (op === 10 && this.c) || (op === 11 && this.a === 0) || (op === 15 && this.a !== 0))
      this.pc = (here >> 6 ^ far) << 6 | n;
  };

  // The relay-level simulator. A coil pulls in when its plus net reaches the supply and
  // its minus net reaches ground through closed contacts, closed switches and forward
  // diodes. Contact positions: 0 released (nc), 1 operated (no), 2 armature in flight.
  const JITTER = [0.7, 1.3];  // each switching event is scaled at random, to expose races

  function RelaySim(m, seed) {
    const ids = new Map();
    const net = name => {
      if (name == null) return -1;
      if (!ids.has(name)) ids.set(name, ids.size);
      return ids.get(name);
    };
    const V = net("+5"), G = net("GND");
    const ea = [], eb = [], shut = [];  // links that can open and close: contacts, switches
    const link = (a, b, closed) => (a < 0 || b < 0) ? -1 : (ea.push(a), eb.push(b), shut.push(closed ? 1 : 0), ea.length - 1);
    this.relays = m.relays.map(([name, board, group, plus, minus, poles], index) => ({
      index, name, board, group, plus: net(plus), minus: net(minus), pos: 0, want: false, gen: 0,
      operate: m.operate, release: m.slow[name] || m.release, own: name in m.slow,
      poles: poles.map(([c, nc, no]) => [link(net(c), net(nc), true), link(net(c), net(no), false)])}));
    this.switches = {};
    for (const name in m.switches) {
      const [a, b, closed] = m.switches[name];
      this.switches[name] = link(net(a), net(b), closed);
    }
    for (const [a, b] of m.wires) link(net(a), net(b), true);
    const fwd = [], rev = [], links = [];
    for (let i = 0; i < ids.size + 0; i++) { fwd.push([]); rev.push([]); links.push([]); }
    for (const [a, k] of m.diodes) {
      const x = net(a), y = net(k);
      while (fwd.length < ids.size) { fwd.push([]); rev.push([]); links.push([]); }
      fwd[x].push(y); rev[y].push(x);
    }
    ea.forEach((a, e) => { links[a].push(e); links[eb[e]].push(e); });
    const count = ids.size;
    this.net = name => ids.has(name) ? ids.get(name) : -1;
    this.live = new Uint8Array(count);
    this.grounded = new Uint8Array(count);
    this.now = 0;
    this.onCoil = this.onMove = this.onReact = null;
    const stack = new Int32Array(count), heap = [];
    let seq = 0, state = (seed || 1) >>> 0;
    const random = () => {  // mulberry32
      let t = state = state + 0x6D2B79F5 | 0;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const reach = (start, directed, seen) => {
      seen.fill(0);
      seen[start] = 1;
      let top = 0;
      stack[top++] = start;
      while (top) {
        const n = stack[--top], es = links[n], ds = directed[n];
        for (let i = 0; i < es.length; i++) {
          const e = es[i];
          if (shut[e]) {
            const other = ea[e] === n ? eb[e] : ea[e];
            if (!seen[other]) { seen[other] = 1; stack[top++] = other; }
          }
        }
        for (let i = 0; i < ds.length; i++) {
          const other = ds[i];
          if (!seen[other]) { seen[other] = 1; stack[top++] = other; }
        }
      }
    };
    const push = (time, relay, gen, pos) => {
      const item = [time, seq++, relay, gen, pos];
      let i = heap.length;
      heap.push(item);
      while (i) {
        const up = i - 1 >> 1, p = heap[up];
        if (p[0] < time || (p[0] === time && p[1] < item[1])) break;
        heap[i] = p; i = up;
      }
      heap[i] = item;
    };
    const pop = () => {
      const first = heap[0], last = heap.pop();
      const n = heap.length;
      if (n) {
        let i = 0;
        for (;;) {
          let kid = 2 * i + 1;
          if (kid >= n) break;
          if (kid + 1 < n && (heap[kid + 1][0] < heap[kid][0] || (heap[kid + 1][0] === heap[kid][0] && heap[kid + 1][1] < heap[kid][1]))) kid++;
          const k = heap[kid];
          if (last[0] < k[0] || (last[0] === k[0] && last[1] < k[1])) break;
          heap[i] = k; i = kid;
        }
        heap[i] = last;
      }
      return first;
    };
    this.react = () => {
      const live = this.live, grounded = this.grounded;
      reach(V, fwd, live);
      reach(G, rev, grounded);
      if (live[G]) throw new Error("supply shorted to ground at t=" + this.now.toFixed(4));
      if (this.onReact) this.onReact();
      for (const relay of this.relays) {
        const on = !!(live[relay.plus] && grounded[relay.minus]);
        if (on !== relay.want) {
          relay.want = on; relay.gen += 1;
          if (this.onCoil) this.onCoil(relay, on);
          const [opens, closes] = on ? relay.operate : relay.release;
          const scale = JITTER[0] + (JITTER[1] - JITTER[0]) * random();
          push(this.now + opens * scale, relay, relay.gen, 2);
          push(this.now + closes * scale, relay, relay.gen, on ? 1 : 0);
        }
      }
    };
    this.close = (name, closed) => { shut[this.switches[name]] = closed ? 1 : 0; };
    this.drive = name => {  // something outside that can connect this net to +5: returns its switch
      const n = this.net(name), e = link(V, n, false);
      links[V].push(e); links[n].push(e);
      return on => { shut[e] = on ? 1 : 0; };
    };
    this.next = () => heap.length ? heap[0][0] : Infinity;  // time of the next contact movement
    this.move = () => {  // carry out the next contact movement
      const [time, , relay, gen, pos] = pop();
      this.now = time;
      if (gen !== relay.gen) return;  // the coil changed its mind
      if (pos === 2 && relay.pos === (relay.want ? 1 : 0)) return;  // already on the side it is heading for
      for (const pole of relay.poles) {
        if (relay.pos !== 2 && pole[relay.pos] >= 0) shut[pole[relay.pos]] = 0;
        if (pos !== 2 && pole[pos] >= 0) shut[pole[pos]] = 1;
      }
      relay.pos = pos;
      if (this.onMove) this.onMove(relay, pos);
      this.react();
    };
  }

  // The machine with a program on its card (or, the tower, on its switches), checked against the model as it runs.
  function Computer(m, program, seed) {
    if (m.card) {  // a card of diodes: one from the instruction's line to each bit line that is 1
      if (program.length > m.card) throw new Error("program is " + program.length + " instructions; a card holds " + m.card);
      const fitted = [];
      program.forEach((word, a) => { for (let j = 0; j < 10; j++) if (word >> j & 1) fitted.push(["wl" + a, "i" + j]); });
      m = Object.assign({}, m, {diodes: m.diodes.concat(fitted)});
    }
    const sim = this.sim = new RelaySim(m, seed);
    const rel = this.rel = {};
    for (const r of sim.relays) rel[r.name] = r;
    if (!m.card) program.forEach((word, a) => { for (let j = 0; j < 10; j++) sim.close("SW" + a + "." + j, word >> j & 1); });
    const rom = program.concat(new Array(128 - program.length).fill(0));
    const model = this.model = new Machine(rom);
    const bits = names => names.reduce((sum, n, i) => sum + (rel[n].pos === 1 ? 1 << i : 0), 0);
    const range = (n, f) => Array.from({length: n}, (_, i) => f(i));
    const A = range(6, i => "A" + i), P = range(7, i => "P" + i), W = range(6, i => sim.net("w" + i));
    // RAM is in blocks of eight words, each in a slot of the address space: a block's lift relay BH<slot> says which
    const words = [], addresses = [];
    for (const r of m.relays) if (/^BH\d+$/.test(r[0])) for (let k = 0; k < 8; k++) addresses.push(8 * r[0].slice(2) + k);
    for (const a of addresses) words[a] = range(6, i => "C" + (a >> 3) + "." + (a & 7) + "." + i);
    this.rom = rom;
    this.addresses = addresses;  // the words of RAM this machine has
    this.out = [];
    this.checked = 0;  // instructions that matched the model
    this.fault = null;  // the first disagreement, if any
    this.a = () => bits(A);
    this.carry = () => rel.C.pos === 1 ? 1 : 0;
    this.pc = () => bits(P);
    this.ram = a => bits(words[a]);  // one of this.addresses
    this.running = () => rel.RUN.want;
    Object.defineProperty(this, "time", {get: () => sim.now});
    const outNet = sim.net("OUT");
    let outWas = false, sample = Infinity;
    let stopped = false, stopSeen = false;  // with STOP open the machine waits after each instruction; the model does not
    const timers = [];
    sim.onReact = () => {
      const on = !!sim.live[outNet];
      if (on !== outWas) {
        outWas = on;
        if (on) this.out.push(W.reduce((sum, n, i) => sum + (sim.live[n] ? 1 << i : 0), 0));
      }
    };
    sim.onMove = (relay, pos) => { if (relay === rel.SEND && pos === 1) sample = sim.now + 0.004; };  // an instruction has ended
    const check = () => {
      if (this.fault) return;
      const word = model.rom[model.pc], at = model.pc;
      model.step();
      const got = [this.a(), this.carry(), this.pc(), addresses.map(this.ram).join(), this.out.join(), stopSeen ? !model.halted : this.running()];
      const want = [model.a, model.c, model.pc, addresses.map(a => model.ram[a]).join(), model.out.join(), !model.halted];
      stopSeen = stopped;
      const bad = ["A", "C", "PC", "RAM", "display", "running"].filter((_, i) => got[i] !== want[i]);
      if (bad.length) {
        this.fault = "instruction " + (this.checked + 1) + " (" + at + ": " + disassemble(word) + "): " +
          bad.map(k => { const i = ["A", "C", "PC", "RAM", "display", "running"].indexOf(k); return k + (i === 3 || i === 4 ? " differs" : " is " + got[i] + ", should be " + want[i]); }).join("; ");
      } else this.checked += 1;
    };
    this.after = (delay, action) => {
      timers.push([sim.now + delay, action]);
      timers.sort((x, y) => x[0] - y[0]);
    };
    this.advance = until => {  // run up to this machine time
      for (;;) {
        const event = sim.next(), timer = timers.length ? timers[0][0] : Infinity;
        if (Math.min(event, timer, sample) > until) break;
        if (event <= sample && event <= timer) sim.move();
        else if (sample <= timer) { sim.now = sample; sample = Infinity; check(); }
        else { sim.now = timer; timers.shift()[1](); sim.react(); }
      }
      sim.now = until;
    };
    this.idle = () => sim.next() === Infinity && !timers.length && sample === Infinity;
    this.pressStart = () => {
      model.halted = false;
      sim.close("START.NC", false); sim.close("START", true); sim.react();
      this.after(0.1, () => { sim.close("START", false); sim.close("START.NC", true); });
    };
    this.setStop = stop => {  // STOP: finish this instruction, then wait
      stopped = stop;
      stopSeen = stopSeen || stop;
      sim.close("STOP", !stop); sim.react();
    };
    this.setTiming = (halfPeriod, release) => {  // the clock capacitors, and how slowly relays let go
      for (const r of sim.relays)
        r.release = r.own ? m.slow[r.name].map(t => t + halfPeriod - m.half_period) : release;
    };
    sim.react();  // power on
  }

  const api = {assemble, disassemble, Machine, RelaySim, Computer};
  if (typeof module !== "undefined") module.exports = api;
  else root.MDRelay = api;
})(this);
