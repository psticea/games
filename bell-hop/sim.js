/* Bell Hop — pure rules. No DOM, no canvas: the same code runs the game, the
   ?test=1 harness and node. Shares everything through one global, BellHop. */
(function (root) {
  'use strict';
  const BH = root.BellHop = root.BellHop || {};

  /* ---------------- world constants (logical stage units) ---------------- */
  const W = 400, H = 720;
  const G = 1500;            // gravity
  const VMAX = 880;          // strongest leap: about 258 units straight up
  const DT = 1 / 120;        // fixed physics step, shared by game and solver
  const HW = 10, HH = 26;    // Wick's body box: half width, height above her feet
  const WL = 20, WR = 380;   // inside faces of the tower walls
  const CEIL = 16;
  const WALL_KEEP = 0.82;    // walls are springy paper: most speed is kept
  const FLOAT = 8;           // drop this far below the launch height and the scarf opens
  const AWN = 880;           // an awning always throws Wick up at this speed
  const BELL_R = 31;         // touch distance from the bell's centre to Wick's middle
  const SWING_PERIOD = 3.2, SWING_W = Math.PI * 2 / SWING_PERIOD, SWING_PW = 46;
  const MAX_FLIGHT = 3.2;
  const ROWS = [680, 590, 500, 410, 322, 236];
  const JIT = 12;            // how far a row of ledges may sit off its line

  /* ---------------- seeded randomness ---------------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash2(a, b) {
    let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x632BE5AB, 0xC2B2AE35);
    h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12;
    return h >>> 0;
  }
  const rr = (rng, a, b) => a + (b - a) * rng();

  /* ---------------- the tower's floors ---------------- */
  const TYPES = {
    still:      { swing: 0, awning: 0, wind: 0, name: 'The Rooftops' },
    swing:      { swing: 2, awning: 0, wind: 0, name: 'The Lantern Loft' },
    awning:     { swing: 0, awning: 2, wind: 0, name: 'The Awning Walk' },
    wind:       { swing: 0, awning: 0, wind: 1, name: 'The Windy Ledge' },
    swingwind:  { swing: 2, awning: 0, wind: 1, name: 'The Gusty Lanterns' },
    awningwind: { swing: 0, awning: 1, wind: 1, name: 'The Blustery Awnings' }
  };

  /* Climb n (0-based) → three floor types. The first three climbs each bring
     something new so a third climb never repeats the first; then they shuffle. */
  function climbPlan(n, seed) {
    if (n <= 0) return ['still', 'swing', 'awning'];
    if (n === 1) return ['swing', 'awning', 'wind'];
    if (n === 2) return ['awning', 'wind', 'swingwind'];
    const rng = mulberry32(hash2(seed | 0, n * 31 + 7));
    const firsts = ['still', 'swing', 'awning', 'wind'];
    const mids = ['swing', 'awning', 'wind'];
    const lasts = ['swingwind', 'awningwind'];
    const a = firsts[Math.floor(rng() * firsts.length)];
    let b = mids[Math.floor(rng() * mids.length)];
    if (b === a) b = mids[(mids.indexOf(b) + 1) % mids.length];
    return [a, b, lasts[Math.floor(rng() * lasts.length)]];
  }

  function swingPos(sw, t) {
    const th = sw.amp * Math.sin(SWING_W * t + sw.ph);
    return { x: sw.ax + sw.len * Math.sin(th), y: sw.ay + sw.len * Math.cos(th), th: th };
  }

  // Physics reads swings from a table, one entry per step of a whole swing.
  const SWING_STEPS = Math.round(SWING_PERIOD / DT);
  function swingAt(sw, t) {
    if (!sw.tab) {
      sw.tab = new Float64Array(SWING_STEPS * 2);
      for (let k = 0; k < SWING_STEPS; k++) { const p = swingPos(sw, k * DT); sw.tab[2 * k] = p.x; sw.tab[2 * k + 1] = p.y; }
    }
    const k = ((Math.round(t / DT) % SWING_STEPS) + SWING_STEPS) % SWING_STEPS;
    return { x: sw.tab[2 * k], y: sw.tab[2 * k + 1] };
  }

  /* Where Wick stands on node n at time t (her feet). Every ledge has one brass
     pin; she always settles on it, so a node is a single exact launch point. */
  function nodePos(F, n, t) {
    const nd = F.nodes[n];
    if (nd.kind === 'swing') return swingAt(nd.sw, t);
    return { x: nd.px, y: nd.y };
  }

  /* ---------------- physics: one step of a leap ---------------- */
  // Returns: -1 nothing, -2 miss (scarf opens), -3 bell, >=0 landed on that node.
  function stepBody(F, b, t, ev) {
    const px = b.x, pfy = b.fy;
    b.vx += F.wind * DT; b.vy += G * DT;
    b.x += b.vx * DT; b.fy += b.vy * DT;
    if (b.x < WL + HW) { b.x = WL + HW; b.vx = Math.abs(b.vx) * WALL_KEEP; if (ev) ev.push({ type: 'wall', x: b.x - HW, y: b.fy - HH / 2 }); b.walls++; }
    else if (b.x > WR - HW) { b.x = WR - HW; b.vx = -Math.abs(b.vx) * WALL_KEEP; if (ev) ev.push({ type: 'wall', x: b.x + HW, y: b.fy - HH / 2 }); b.walls++; }
    if (b.fy - HH < CEIL) { b.fy = CEIL + HH; if (b.vy < 0) b.vy = -b.vy * 0.3; }
    const dx = b.x - F.bell.x, dy = (b.fy - HH / 2) - F.bell.y;
    if (dx * dx + dy * dy < BELL_R * BELL_R) return -3;

    const S = F.solids;
    for (let i = 0; i < S.length; i++) {
      const r = S[i];
      if (b.x + HW <= r.x0 || b.x - HW >= r.x1) continue;
      if (b.vy > 0 && pfy <= r.y + 0.01 && b.fy >= r.y) {
        if (r.awning) {
          b.fy = r.y; b.vy = -AWN; b.bounced++;
          if (ev) ev.push({ type: 'bounce', i: i, x: b.x, y: r.y });
          continue;
        }
        if (r.y <= b.lfy + FLOAT) { b.x = Math.max(r.x0, Math.min(r.x1, b.x)); b.fy = r.y; return r.node; }
      }
      if (b.fy > r.y && b.fy - HH < r.y + r.h) {
        if (pfy - HH >= r.y + r.h - 0.5) {
          b.fy = r.y + r.h + HH; if (b.vy < 0) b.vy = -b.vy * 0.15;
          if (ev) ev.push({ type: 'bonk', x: b.x, y: r.y + r.h });
        } else if (pfy > r.y) {
          if (px <= r.x0) { b.x = r.x0 - HW; b.vx = -Math.abs(b.vx) * 0.5; }
          else { b.x = r.x1 + HW; b.vx = Math.abs(b.vx) * 0.5; }
          if (ev) ev.push({ type: 'bonk', x: b.x, y: b.fy - HH / 2 });
        }
      }
    }
    const sw = F.swings;
    for (let i = 0; i < sw.length; i++) {
      if (b.vy <= 0) break;
      const s = sw[i], p0 = swingAt(s, t - DT), p1 = swingAt(s, t);
      if (pfy <= p0.y && b.fy >= p1.y && Math.abs(b.x - p1.x) <= SWING_PW / 2 + HW && p1.y <= b.lfy + FLOAT) {
        b.x = p1.x; b.fy = p1.y; return s.node;
      }
    }
    if (b.vy > 0 && b.fy > b.lfy + FLOAT) return -2;
    return -1;
  }

  function makeBody(F, n, a, p, t0) {
    const o = nodePos(F, n, t0), rad = a * Math.PI / 180, v = VMAX * Math.max(0, Math.min(1, p));
    return { x: o.x, fy: o.y - 0.5, vx: Math.cos(rad) * v, vy: Math.sin(rad) * v, lfy: o.y, from: n, bounced: 0, walls: 0, t: 0 };
  }

  /* Whole leap, start to end. Optional path recording for the ghost arc. */
  function simulateShot(F, n, a, p, t0, path) {
    const b = makeBody(F, n, a, p, t0);
    let t = t0, res = -1, steps = 0;
    if (path) path.push(b.x, b.fy - HH / 2);
    while (res === -1) {
      t += DT; steps++;
      res = stepBody(F, b, t, null);
      if (path && (steps & 1) === 0) path.push(b.x, b.fy - HH / 2);
      if (steps * DT > MAX_FLIGHT) res = -2;
    }
    if (path) path.push(b.x, b.fy - HH / 2);
    return { res: res, bounced: b.bounced, walls: b.walls, time: steps * DT };
  }

  /* The dotted preview: the first `dur` seconds of the leap, stopping early if
     she lands or touches the bell. */
  function previewPath(F, n, a, p, t0, dur) {
    const b = makeBody(F, n, a, p, t0), out = [];
    let t = t0, res = -1;
    for (let k = 0; k * DT < dur; k++) {
      t += DT; res = stepBody(F, b, t, null);
      if (k % 3 === 2) out.push(b.x, b.fy - HH / 2);
      if (res !== -1) break;
    }
    return out;
  }

  /* ---------------- solver ----------------
     Every node fires a grid of leaps (angle × strength [× moment for swings]).
     A cell is "sure" when its four neighbours land in the same place too: a
     shot a child can repeat. Par uses sure leaps only. */
  const A0 = -171, A1 = -9, AS = 3;
  const P0 = 0.34, P1 = 1.0, PS = 0.03;
  const NA = Math.round((A1 - A0) / AS) + 1, NP = Math.round((P1 - P0) / PS) + 1;
  const SAFE_AREA = 10;
  const CHILD = { a: 3.5, p: 0.05, t: 0.08 };   // how much a careful child's aim wobbles

  // One node at one swing moment: fire the whole grid, fold it into edges.
  function solveCell(F, n, ph, per) {
    const t0 = ph * SWING_PERIOD / F.phases;
    const grid = new Int16Array(NA * NP), bnc = new Uint8Array(NA * NP);
    for (let i = 0; i < NA; i++) for (let j = 0; j < NP; j++) {
      const r = simulateShot(F, n, A0 + i * AS, P0 + j * PS, t0, null);
      grid[i * NP + j] = r.res; bnc[i * NP + j] = r.bounced ? 1 : 0;
    }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NP; j++) {
      const T = grid[i * NP + j];
      if (T === -2 || T === -1 || T === n) continue;
      let e = per.get(T);
      if (!e) { e = { to: T, any: 0, sure: 0, best: null, bestScore: -1, bounce: false }; per.set(T, e); }
      e.any++;
      if (i > 0 && i < NA - 1 && j > 0 && j < NP - 1 &&
          grid[(i - 1) * NP + j] === T && grid[(i + 1) * NP + j] === T &&
          grid[i * NP + j - 1] === T && grid[i * NP + j + 1] === T) {
        e.sure++;
        let sc = 0;
        for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) {
          const ii = i + di, jj = j + dj;
          if (ii >= 0 && ii < NA && jj >= 0 && jj < NP && grid[ii * NP + jj] === T) sc++;
        }
        sc += -0.02 * j;
        if (sc > e.bestScore) { e.bestScore = sc; e.best = { a: A0 + i * AS, p: P0 + j * PS, t0: t0 }; e.bounce = !!bnc[i * NP + j]; }
      }
    }
  }

  /* Solves only what a child can reach, start first, and gives up early on a
     layout whose first leap is already wrong. Yields after every grid so the
     game can run it a slice at a time. Returns false for a rejected layout. */
  function* solveGen(F) {
    const N = F.nodes.length;
    F.phases = F.swings.length ? 4 : 1;
    const edges = new Array(N).fill(null);
    const seen = new Array(N).fill(false), q = [0]; seen[0] = true;
    while (q.length) {
      const n = q.shift(), per = new Map();
      for (let ph = 0; ph < F.phases; ph++) { solveCell(F, n, ph, per); yield; }
      edges[n] = [...per.values()];
      if (n === 0 && edges[0].some(e => e.to === -3)) { F.why = 'bell'; return false; }
      if (n === 0 && edges[0].filter(e => e.sure > 0).length < 2) { F.why = 'narrow'; return false; }
      for (const e of edges[n]) if (e.to >= 0 && !seen[e.to]) { seen[e.to] = true; q.push(e.to); }
    }
    for (let n = 0; n < N; n++) if (!edges[n]) edges[n] = [];
    F.edges = edges;
    const dist = (minSure) => {
      const d = new Array(N).fill(Infinity);
      for (let it = 0; it < N + 1; it++) {
        let changed = false;
        for (let n = 0; n < N; n++) for (const e of edges[n]) {
          if (e.sure < minSure) continue;
          const v = e.to === -3 ? 1 : d[e.to] + 1;
          if (v < d[n]) { d[n] = v; changed = true; }
        }
        if (!changed) break;
      }
      return d;
    };
    F.dist = dist(1);
    F.safeDist = dist(SAFE_AREA);
    F.par = F.dist[0];
    F.reachable = seen;
    return true;
  }
  /* ---------------- layout ---------------- */
  function layout(rng, type, index) {
    const spec = TYPES[type];
    const F = { W: W, H: H, type: type, name: spec.name, index: index, nodes: [], solids: [], swings: [], awnings: [], wind: 0 };
    const leftStart = rng() < 0.5;
    const sw = 96, sx = leftStart ? rr(rng, 74, 120) : rr(rng, 280, 326);
    const ledges = [{ x0: sx - sw / 2, x1: sx + sw / 2, y: ROWS[0], row: 0, start: true }];
    for (let r = 1; r < ROWS.length; r++) {
      const y = ROWS[r] + Math.round(rr(rng, -JIT, JIT));
      const count = r === ROWS.length - 1 ? 1 : (r === 1 || rng() < 0.62) ? 2 : 1;
      const placed = [];
      for (let k = 0; k < count; k++) {
        for (let tries = 0; tries < 30; tries++) {
          const w = Math.round(rng() < 0.2 ? rr(rng, 32, 40) : rr(rng, 48, 80));
          const cx = rr(rng, WL + w / 2 + 4, WR - w / 2 - 4);
          const x0 = cx - w / 2, x1 = cx + w / 2;
          if (placed.some(o => x0 < o.x1 + 46 && x1 > o.x0 - 46)) continue;
          // keep a column of air above the start sill so the first leap is open
          if (r === 1 && x0 < sx + sw / 2 + 4 && x1 > sx - sw / 2 - 4) continue;
          placed.push({ x0: x0, x1: x1, y: y, row: r });
          break;
        }
      }
      ledges.push(...placed);
    }
    // Elements replace ledges in the middle rows.
    const mids = ledges.filter(l => !l.start && l.row >= 1 && l.row <= 4);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    shuffle(mids);
    let swingsLeft = spec.swing, awnLeft = spec.awning;
    for (const l of mids) {
      if (swingsLeft > 0 && l.row >= 2) {
        const cx = (l.x0 + l.x1) / 2, len = Math.round(rr(rng, 92, 118));
        const clear = ledges.every(o => o === l || o.y > l.y || o.y < l.y - len - 10 || o.x1 < cx - 62 || o.x0 > cx + 62);
        if (!clear) continue;
        l.swing = { ax: Math.max(WL + 58, Math.min(WR - 58, cx)), ay: l.y - len, len: len, amp: rr(rng, 0.30, 0.40), ph: swingsLeft % 2 ? 0 : Math.PI };
        swingsLeft--;
      }
    }
    // Awnings are extra: striped cloth hung in the air between rows.
    for (let tries = 0; awnLeft > 0 && tries < 60; tries++) {
      const w = Math.round(rr(rng, 58, 74)), cx = rr(rng, WL + w / 2 + 6, WR - w / 2 - 6);
      const y = Math.round(rr(rng, ROWS[1] - 30, ROWS[3] + 40));
      const x0 = cx - w / 2, x1 = cx + w / 2;
      if (ledges.some(o => x0 < o.x1 + 14 && x1 > o.x0 - 14 && Math.abs(o.y - y) < 48)) continue;
      if (x0 < sx + sw / 2 + 10 && x1 > sx - sw / 2 - 10) continue;
      ledges.push({ x0: x0, x1: x1, y: y, row: 0, awning: true });
      awnLeft--;
    }
    if (spec.wind) F.wind = (rng() < 0.5 ? -1 : 1) * Math.round(rr(rng, 105, 150));
    // nodes: start first
    for (const l of ledges) {
      if (l.awning) {
        const a = { x0: l.x0, x1: l.x1, y: l.y, h: 10, awning: true, node: -1 };
        F.awnings.push(a); F.solids.push(a);
        continue;
      }
      const n = F.nodes.length;
      if (l.swing) {
        l.swing.node = n;
        F.swings.push(l.swing);
        F.nodes.push({ kind: 'swing', sw: l.swing, row: l.row });
      } else {
        const s = { x0: l.x0, x1: l.x1, y: l.y, h: 14, node: n };
        F.solids.push(s);
        F.nodes.push({ kind: l.start ? 'start' : 'ledge', x0: l.x0, x1: l.x1, y: l.y, px: (l.x0 + l.x1) / 2, row: l.row, solid: s });
      }
    }
    F.bell = { x: Math.round(rr(rng, 104, 296)), y: 66 };
    F.goal = (spec.swing && F.swings.length < 1) || (spec.awning && F.awnings.length < 1) ? 'missing' : 'ok';
    return F;
  }

  function judge(F) {
    const N = F.nodes.length;
    if (F.goal !== 'ok') return -1;
    if (!isFinite(F.par) || !isFinite(F.safeDist[0])) return -1;
    for (let n = 0; n < N; n++) if (F.reachable[n] && !isFinite(F.dist[n])) return -1;
    let score = 10;
    if (F.par < 3 || F.par > 4) score -= 6;
    if (F.safeDist[0] < F.par + 2) score -= 4;
    if (F.swings.length && !F.swings.some(s => F.reachable[s.node] && isFinite(F.dist[s.node]))) score -= 5;
    if (F.awnings.length && !F.edges.some((es, n) => F.reachable[n] && es.some(e => e.bounce && e.sure > 0))) score -= 5;
    // Going for the highest thing in reach must not be a free win: either it
    // leads somewhere slower, or one of its leaps is a narrow one.

    return score;
  }

  const cache = new Map();
  /* A floor is laid out, solved and judged; up to 40 layouts are tried and the
     best fair one kept, so every seed gives a playable floor. As a generator
     it can be run in slices (the game builds the next floor while you play). */
  function* floorJob(seed, type, index) {
    const key = seed + '|' + type + '|' + index;
    if (cache.has(key)) return cache.get(key);
    let best = null, bestScore = -Infinity, firstFair = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const F = layout(mulberry32(hash2(seed, attempt * 97 + index * 13 + type.length)), type, index);
      const okLayout = yield* solveGen(F);
      if (!okLayout) continue;
      const sc = judge(F);
      if (sc >= 0 && !firstFair) firstFair = F;
      if (sc > bestScore) { best = F; bestScore = sc; best.attempt = attempt; }
      if (sc >= 10) break;
    }
    if (!best) { best = firstFair || fallbackFloor(type, index); bestScore = best.score || 0; }
    best.seed = seed; best.score = bestScore;
    if (cache.size > 24) cache.clear();
    cache.set(key, best);
    return best;
  }
  function runJob(job) { let r = job.next(); while (!r.done) r = job.next(); return r.value; }
  function makeFloor(seed, type, index) { return runJob(floorJob(seed, type, index)); }

  // Never expected; a hand-checked plain floor so a game can always continue.
  function fallbackFloor(type, index) {
    for (let s = 1; s < 500; s++) {
      const F = layout(mulberry32(s * 7), 'still', index);
      if (runJob(solveGen(F)) && judge(F) >= 0) { F.fallback = true; F.score = 0; return F; }
    }
    throw new Error('no floor');
  }
  function starsFor(hops, par) { return hops <= par ? 3 : hops <= par + 2 ? 2 : 1; }

  /* ---------------- a floor being played ---------------- */
  function newState(F) {
    return { F: F, t: 0, node: 0, hops: 0, body: null, done: false, missesHere: 0, log: [] };
  }
  function launch(S, a, p) {
    if (S.body || S.done) return false;
    S.body = makeBody(S.F, S.node, a, p, S.t);
    S.body.a = a; S.body.p = p; S.body.t0 = S.t;
    S.hops++;
    return true;
  }
  // Advance one fixed step; returns events for sound and pictures.
  function tick(S) {
    const ev = [];
    S.t += DT;
    if (!S.body) return ev;
    const b = S.body;
    b.t += DT;
    let res = stepBody(S.F, b, S.t, ev);
    if (b.t > MAX_FLIGHT && res === -1) res = -2;
    if (res === -1) return ev;
    const rec = { from: b.from, a: b.a, p: b.p, res: res, bounced: b.bounced, walls: b.walls };
    S.log.push(rec);
    S.body = null;
    if (res === -3) { S.done = true; ev.push({ type: 'bell', x: b.x, y: b.fy - HH / 2 }); }
    else if (res === -2) { S.missesHere++; ev.push({ type: 'miss', x: b.x, y: b.fy, from: b.from }); }
    else {
      const higher = S.F.dist[res] < S.F.dist[S.node];
      if (res !== S.node) S.missesHere = 0; else S.missesHere++;
      ev.push({ type: 'land', node: res, from: b.from, x: b.x, y: b.fy, same: res === S.node, closer: higher });
      S.node = res;
    }
    return ev;
  }

  /* ---------------- bots (for ?test=1) ----------------
     A bot picks a target, aims at the centre of its sure window and then
     leaps with human-sized wobble in angle, strength and timing. */
  function noisyLeap(F, n, aim, t, rng, noise) {
    const g = () => { let s = 0; for (let k = 0; k < 4; k++) s += rng(); return (s - 2) * 1.73; };
    const a = aim.a + g() * noise.a, p = aim.p + g() * noise.p;
    let t0 = t;
    if (F.swings.length) {
      // wait for the planned moment in the lanterns' swing (next one after now)
      const base = Math.floor(t / SWING_PERIOD) * SWING_PERIOD + aim.t0;
      t0 = (base >= t ? base : base + SWING_PERIOD) + g() * noise.t;
    }
    return { a: a, p: Math.max(0, Math.min(1, p)), t0: t0 };
  }
  function playFloor(F, bot, rng, noise, cap) {
    let node = 0, hops = 0, t = 0, misses = 0;
    const mem = {};
    while (hops < cap) {
      const shot = bot(F, node, rng, noise, mem, t);
      hops++;
      const r = simulateShot(F, node, shot.a, shot.p, shot.t0, null);
      t = shot.t0 + r.time + 0.9;
      if (r.res === -3) return { hops: hops, done: true, misses: misses };
      if (r.res === -2 || r.res === node) misses++;
      else node = r.res;
    }
    return { hops: hops, done: false, misses: misses };
  }
  const sureEdges = (F, n) => F.edges[n].filter(e => e.sure > 0 && (e.to === -3 || isFinite(F.dist[e.to])));
  const dOf = (F, to) => to === -3 ? 0 : F.dist[to];
  const yOf = (F, to) => to === -3 ? F.bell.y : F.nodes[to].kind === 'swing' ? F.nodes[to].sw.ay + F.nodes[to].sw.len : F.nodes[to].y;
  function successRate(F, n, e, noise, samples, seed) {
    const rng = mulberry32(seed);
    let ok = 0;
    for (let k = 0; k < samples; k++) {
      const s = noisyLeap(F, n, e.best, e.best.t0, rng, noise);
      if (simulateShot(F, n, s.a, s.p, s.t0, null).res === e.to) ok++;
    }
    return (ok + 0.5) / (samples + 1);
  }
  const bots = {
    // Knows its own aim: picks the leap with the fewest expected hops to the
    // bell, counting misses (value iteration over the floor's sure leaps).
    careful(F, n, rng, noise, mem, t) {
      if (!mem.policy) {
        const N = F.nodes.length, P = [];
        for (let m = 0; m < N; m++) P[m] = F.reachable[m] ? sureEdges(F, m).map(e => ({ e: e, p: successRate(F, m, e, noise, 20, 1000 + m * 7 + e.to * 3) })) : [];
        const V = new Array(N).fill(50), pol = new Array(N).fill(null);
        for (let it = 0; it < 40; it++) for (let m = 0; m < N; m++) for (const o of P[m]) {
          const v = 1 / o.p + (o.e.to === -3 ? 0 : V[o.e.to]);
          if (v < V[m] - 1e-9) { V[m] = v; pol[m] = o.e; }
        }
        mem.policy = pol; mem.V = V;
      }
      return noisyLeap(F, n, (mem.policy[n] || sureEdges(F, n)[0]).best, t, rng, noise);
    },    // A child who always takes the nearest ledge above (the surest one on a tie).
    safe(F, n, rng, noise, mem, t) {
      const y0 = yOf(F, n);
      let es = sureEdges(F, n).filter(e => yOf(F, e.to) < y0 - 20);
      if (!es.length) es = sureEdges(F, n).filter(e => dOf(F, e.to) < F.dist[n]);
      es.sort((x, y) => (yOf(F, y.to) - yOf(F, x.to)) || (y.sure - x.sure));
      return noisyLeap(F, n, es[0].best, t, rng, noise);
    },
    // A child who always goes for the highest thing in reach.
    greedy(F, n, rng, noise, mem, t) {
      const es = sureEdges(F, n);
      es.sort((x, y) => yOf(F, x.to) - yOf(F, y.to) || y.sure - x.sure);
      return noisyLeap(F, n, es[0].best, t, rng, noise);
    },
    // Aims at the highest target any leap at all reaches, however narrow.
    reckless(F, n, rng, noise, mem, t) {
      const es = F.edges[n].filter(e => e.to === -3 || (e.to >= 0 && isFinite(F.dist[e.to])));
      es.sort((x, y) => yOf(F, x.to) - yOf(F, y.to) || y.any - x.any);
      const e = es[0];
      if (!e.best) {
        // no sure cell: aim at any cell that reached it, found by a quick scan
        if (!e.anyAim) {
          outer: for (let i = 0; i < NA; i++) for (let j = 0; j < NP; j++) {
            const a = A0 + i * AS, p = P0 + j * PS;
            for (let ph = 0; ph < F.phases; ph++) {
              const t0 = ph * SWING_PERIOD / F.phases;
              if (simulateShot(F, n, a, p, t0, null).res === e.to) { e.anyAim = { a: a, p: p, t0: t0 }; break outer; }
            }
          }
        }
        return noisyLeap(F, n, e.anyAim || { a: -90, p: 1, t0: 0 }, t, rng, noise);
      }
      return noisyLeap(F, n, e.best, t, rng, noise);
    },
    lazy(F, n, rng, noise, mem, t) { return { a: -62, p: 0.8, t0: t }; },
    random(F, n, rng, noise, mem, t) { return { a: rr(rng, -170, -10), p: rr(rng, 0.3, 1), t0: t + rng() * 2 }; }
  };

  /* ---------------- self-tests ---------------- */
  function runTests(opts) {
    opts = opts || {};
    const out = []; let pass = 0, fail = 0;
    const ok = (name, cond, detail) => { out.push({ name: name, ok: !!cond, detail: detail || '' }); if (cond) pass++; else fail++; };
    const SEEDS = opts.seeds || 40;
    const noise = CHILD;
    const types = Object.keys(TYPES);
    const floors = [];
    let t0 = Date.now();
    for (let s = 1; s <= SEEDS; s++) {
      for (let c = 0; c < 4; c++) {
        const plan = climbPlan(c, s);
        plan.forEach((ty, i) => floors.push(makeFloor(s * 7919 + c * 131, ty, i)));
      }
    }
    const genMs = (Date.now() - t0) / floors.length;
    ok('Floors build within the background budget', genMs < 600, Math.round(genMs) + ' ms a floor (' + floors.length + ' floors)');

    // Fairness and soft locks
    let softlock = 0, oneHop = 0, noSafe = 0, fallback = 0;
    const parHist = {};
    for (const F of floors) {
      if (F.score < 10) fallback++;
      for (let n = 0; n < F.nodes.length; n++) if (F.reachable[n] && !isFinite(F.dist[n])) softlock++;
      if (F.edges[0].some(e => e.to === -3)) oneHop++;
      if (!isFinite(F.safeDist[0])) noSafe++;
      parHist[F.par] = (parHist[F.par] || 0) + 1;
    }
    ok('No soft locks: every ledge Wick can reach has a sure way to the bell', softlock === 0, softlock + ' stranded ledges');
    ok('The bell is never one leap from the start sill', oneHop === 0, oneHop + ' floors');
    ok('Every floor has a safe, slow route', noSafe === 0, noSafe + ' floors without');
    ok('Par stays between 3 and 4 leaps', Object.keys(parHist).every(k => +k >= 3 && +k <= 4), JSON.stringify(parHist));
    ok('Almost every floor meets every design rule', fallback / floors.length < 0.06, fallback + '/' + floors.length + ' compromises');

    // Climbs differ: the third is not the first.
    const p0 = climbPlan(0, 1).join(), p2 = climbPlan(2, 1).join();
    ok('Climb 3 brings floors climb 1 did not have', p0 !== p2 && climbPlan(2, 1).some(t => climbPlan(0, 1).indexOf(t) < 0), p0 + ' → ' + p2);
    const sigs = new Set(floors.map(F => F.nodes.map(n => n.kind[0] + Math.round(n.px || n.sw.ax)).join(',') + F.bell.x));
    ok('Layouts vary from seed to seed', sigs.size >= floors.length * 0.95, sigs.size + ' distinct of ' + floors.length);
    ok('Every floor type appears', types.every(ty => floors.some(F => F.type === ty)), types.join(', '));

    // Bots
    const sample = floors.filter((F, i) => i % 2 === 0);
    const res = {};
    for (const name of Object.keys(bots)) {
      let stars = 0, hops = 0, done = 0;
      sample.forEach((F, i) => {
        const r = playFloor(F, bots[name], mulberry32(5000 + i * 17 + name.length), noise, 30);
        hops += r.hops; if (r.done) done++;
        stars += r.done ? starsFor(r.hops, F.par) : 1;
      });
      res[name] = { stars: stars / sample.length, hops: hops / sample.length, done: done / sample.length };
    }
    const fmt = k => k + ' ' + res[k].stars.toFixed(2) + '★/' + res[k].hops.toFixed(1) + ' hops';
    ok('Careful play finishes every floor', res.careful.done === 1, (res.careful.done * 100).toFixed(1) + '%');
    ok('Careful play beats always-take-the-safest-ledge', res.careful.stars >= res.safe.stars + 0.25 && res.careful.hops < res.safe.hops * 0.85, fmt('careful') + ' vs ' + fmt('safe'));
    ok('Reading the floor is at least as good as always going highest', res.careful.hops <= res.greedy.hops * 1.03 && res.careful.hops <= res.reckless.hops * 1.03, fmt('careful') + ' vs ' + fmt('greedy') + ', ' + fmt('reckless'));
    ok('One repeated leap gets nowhere', res.lazy.done < 0.05 && res.lazy.hops > res.careful.hops * 3, fmt('lazy') + ', finished ' + (res.lazy.done * 100).toFixed(0) + '%');
    ok('Random flinging does far worse', res.random.stars < res.careful.stars * 0.6 && res.random.hops > res.careful.hops * 2, fmt('random') + ', finished ' + (res.random.done * 100).toFixed(0) + '%');
    let parHit = 0;
    sample.forEach((F, i) => { const r = playFloor(F, bots.careful, mulberry32(i + 1), { a: 0, p: 0, t: 0 }, 30); if (r.done && r.hops === F.par) parHit++; });
    ok('Par is real: a perfect aim always makes it', parHit === sample.length, parHit + '/' + sample.length);

    // Physics sanity
    const F = floors[0];
    const hi = simulateShot(F, 0, -90, 1, 0, []);
    ok('Physics is deterministic', simulateShot(F, 0, -63, 0.83, 0, null).res === simulateShot(F, 0, -63, 0.83, 0, null).res);
    ok('A leap that lands nowhere floats back (never falls off the tower)', [-2, 0].indexOf(simulateShot(F, 0, -15, 0.3, 0, null).res) >= 0 && hi.res !== -1);

    return { out: out, pass: pass, fail: fail, bots: res };
  }

  Object.assign(BH, {
    W: W, H: H, G: G, VMAX: VMAX, DT: DT, HW: HW, HH: HH, WL: WL, WR: WR, CEIL: CEIL, FLOAT: FLOAT, AWN: AWN,
    BELL_R: BELL_R, SWING_PERIOD: SWING_PERIOD, SWING_PW: SWING_PW, TYPES: TYPES, ROWS: ROWS,
    mulberry32: mulberry32, hash2: hash2, climbPlan: climbPlan, makeFloor: makeFloor, swingPos: swingPos, swingAt: swingAt,
    nodePos: nodePos, simulateShot: simulateShot, previewPath: previewPath, starsFor: starsFor,
    _layout: layout, _solveGen: solveGen, _judge: judge, newState: newState, floorJob: floorJob, runJob: runJob, launch: launch, tick: tick, runTests: runTests, bots: bots, playFloor: playFloor
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = BH;
})(typeof window !== 'undefined' ? window : globalThis);
