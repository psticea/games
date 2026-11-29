/* Bell Hop — input, loop, sound, screens. Reads the rules from sim.js and
   paints with art.js; everything shared lives on window.BellHop. */
(function () {
  'use strict';
  const BH = window.BellHop, A = BH.art;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);

  /* ---------------- ?test=1: the self-test page ---------------- */
  if (params.get('test') === '1') {
    const box = document.createElement('div');
    box.id = 'testout';
    box.innerHTML = '<h1>Bell Hop — self-tests</h1><div class="n">Building and solving about 70 floors and playing them with bots. This takes 15–30 seconds…</div>';
    document.body.appendChild(box);
    document.title = 'Running tests…';
    setTimeout(() => {
      const t0 = performance.now();
      const r = BH.runTests({ seeds: +(params.get('seeds') || 6) });
      const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
      let html = '<h1>Bell Hop — self-tests</h1>';
      for (const t of r.out) html += '<div><span class="' + (t.ok ? 'p' : 'f') + '">' + (t.ok ? 'PASS' : 'FAIL') + '</span> ' + esc(t.name) + (t.detail ? ' <span class="n">[' + esc(t.detail) + ']</span>' : '') + '</div>';
      html += '<div style="margin-top:14px">' + r.pass + ' passed, ' + r.fail + ' failed, ' + Math.round(performance.now() - t0) + ' ms</div>';
      html += '<div class="n" style="margin-top:8px">Bots aim with a child-sized wobble (±3.5° and ±5% strength). careful = picks the leap with the fewest expected hops; safe = always the nearest ledge above; greedy = always the highest ledge in reach; reckless = the highest thing any leap touches; lazy = one repeated pull; random = random pulls (capped at 30 leaps).</div>';
      html += '<div class="n" style="margin-top:10px"><a href="index.html" style="color:#ffd88a">&larr; back to the game</a></div>';
      box.innerHTML = html;
      document.title = r.fail ? 'FAIL ' + r.fail + '/' + (r.pass + r.fail) : 'PASS ' + r.pass + '/' + r.pass;
    }, 60);
    return;
  }

  /* ---------------- storage ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('bellhop.' + k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bellhop.' + k, String(v)); } catch (e) { } }
  };
  let soundOn = store.get('sound', '1') !== '0';
  let climbsDone = Math.max(0, +store.get('climbs', 0) || 0);
  let bestStars = Math.max(0, +store.get('best', 0) || 0);
  const fixedSeed = params.has('seed') ? (+params.get('seed') | 0) : null;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  const COARSE = matchMedia('(pointer: coarse)').matches;

  /* ---------------- sound: small, warm, in C major pentatonic ---------------- */
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const Snd = (() => {
    let ac = null, master = null, bedTimer = 0;
    function init() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ac = new C(); master = ac.createGain(); master.gain.value = soundOn ? 0.9 : 0; master.connect(ac.destination);
      startBed();
    }
    function env(node, t, a, peak, d) { node.gain.setValueAtTime(0, t); node.gain.linearRampToValueAtTime(peak, t + a); node.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
    function tone(f, opt) {
      if (!ac || !soundOn) return;
      opt = opt || {};
      const t = ac.currentTime + (opt.delay || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = opt.type || 'triangle'; o.frequency.setValueAtTime(f, t);
      if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t + (opt.slide || opt.len || 0.3));
      env(g, t, opt.a || 0.005, opt.vol || 0.12, opt.len || 0.3);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + (opt.a || 0.005) + (opt.len || 0.3) + 0.05);
    }
    function noise(len, vol, f, q, delay) {
      if (!ac || !soundOn) return;
      const t = ac.currentTime + (delay || 0), n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f || 1200; bp.Q.value = q || 1.2;
      g.gain.value = vol || 0.1; s.connect(bp); bp.connect(g); g.connect(master); s.start(t);
    }
    function bell(f, delay, vol) {
      // a few inharmonic partials make a brass bell
      [1, 2.0, 2.76, 3.9, 5.4].forEach((m, i) => tone(f * m, { delay: delay, len: 2.4 - i * 0.35, vol: (vol || 0.12) / (1 + i * 0.9), type: 'sine', a: 0.003 }));
    }
    function startBed() {
      clearInterval(bedTimer);
      let k = 0;
      bedTimer = setInterval(() => {
        if (!ac || !soundOn || document.hidden || paused) return;
        const pat = [0, 2, 4, 3, 1, 4, 2, 5];
        tone(SCALE[pat[k % pat.length]] / 2, { len: 1.6, vol: 0.022, type: 'sine', a: 0.05 });
        if (k % 2 === 0) tone(SCALE[pat[(k + 3) % pat.length] + 2], { len: 0.9, vol: 0.016, type: 'triangle', delay: 0.4 });
        k++;
      }, 1300);
    }
    return {
      init: init,
      setOn(on) { if (master) master.gain.value = on ? 0.9 : 0; },
      leap(p) { noise(0.16, 0.06, 900 + p * 900, 0.8); tone(330 + p * 260, { to: 520 + p * 420, len: 0.14, vol: 0.05, type: 'sine' }); },
      land(level) { const f = SCALE[Math.max(0, Math.min(SCALE.length - 1, level))]; tone(f, { len: 0.32, vol: 0.13 }); tone(f * 2, { len: 0.18, vol: 0.035, type: 'sine' }); noise(0.05, 0.05, 2400, 2); },
      same() { tone(392, { len: 0.18, vol: 0.06 }); },
      big(level) { [0, 2, 4].forEach((s, i) => tone(SCALE[Math.min(SCALE.length - 1, level + s)] * 2, { delay: 0.06 + i * 0.07, len: 0.25, vol: 0.05, type: 'sine' })); },
      wall() { noise(0.05, 0.09, 700, 3); tone(196, { len: 0.08, vol: 0.05, type: 'square' }); },
      bonk() { tone(160, { to: 110, len: 0.12, vol: 0.08, type: 'triangle' }); noise(0.04, 0.05, 500, 2); },
      boing() { tone(220, { to: 660, len: 0.28, slide: 0.2, vol: 0.09, type: 'triangle' }); },
      chute() { tone(660, { to: 330, len: 0.75, slide: 0.7, vol: 0.05, type: 'sine', a: 0.04 }); noise(0.5, 0.03, 600, 0.7); },
      bell(level) { bell(SCALE[3 + (level || 0)] / 2, 0, 0.16); },
      star(i) { tone(SCALE[5 + i * 2], { len: 0.35, vol: 0.09, delay: 0 }); },
      tick() { tone(1046, { len: 0.03, vol: 0.02, type: 'sine' }); },
      peal(notes) { notes.forEach((f, i) => bell(f, i * 0.42, 0.11)); }
    };
  })();

  /* ---------------- canvas and view ---------------- */
  const cv = $('cv'), ctx = cv.getContext('2d');
  let view = null, baked = null, bakedNext = null, dpr = 1;
  function resize() {
    const r = $('stage').getBoundingClientRect();
    dpr = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const shortScreen = h < 430;
    view = A.makeView(w, h, dpr, shortScreen ? 6 : (COARSE ? 52 : 64));
    maxDrag = Math.max(110, Math.min(175, Math.min(window.innerWidth, window.innerHeight) * 0.34));
    if (climb) {
      baked = A.bakeFloor(F(), view, palFor(climb.idx), climb.seed);
      bakedNext = mode === 'pan' ? A.bakeFloor(climb.floors[climb.idx + 1], view, palFor(climb.idx + 1), climb.seed) : null;
    }
  }

  /* ---------------- the climb ---------------- */
  let climb = null, S = null, mode = 'play', modeT = 0, paused = false;
  let jobs = [];                 // background floor builders
  const F = () => climb.floors[climb.idx];
  function seedForClimb(n) { return fixedSeed !== null ? fixedSeed + n * 1013 : (Math.random() * 1e9) | 0; }
  function palFor(i) { return i === 2 ? 3 : (i + climbsDone) % 3; }
  function queueFloor(c, i) {
    if (c.floors[i] || c.jobs[i]) return;
    const job = BH.floorJob(c.seed + i * 7919, c.plan[i], i);
    c.jobs[i] = job;
    jobs.push({ c: c, i: i, job: job });
  }
  function ensureFloor(c, i) {
    if (c.floors[i]) return c.floors[i];
    const j = jobs.find(o => o.c === c && o.i === i);
    c.floors[i] = j ? BH.runJob(j.job) : BH.makeFloor(c.seed + i * 7919, c.plan[i], i);
    jobs = jobs.filter(o => o !== j);
    return c.floors[i];
  }
  function runJobs(budget) {
    const until = performance.now() + budget;
    while (jobs.length && performance.now() < until) {
      const j = jobs[0], r = j.job.next();
      if (r.done) { j.c.floors[j.i] = r.value; jobs.shift(); }
    }
  }
  function makeClimb(n) {
    const seed = seedForClimb(n);
    return { n: n, seed: seed, plan: BH.climbPlan(n, seed), floors: [], jobs: [], idx: 0, results: [] };
  }
  let pendingClimb = null;
  function startClimb(c) {
    climb = c || pendingClimb || makeClimb(climbsDone);
    pendingClimb = null;
    ensureFloor(climb, 0);
    queueFloor(climb, 1); queueFloor(climb, 2);
    enterFloor(0);
  }
  function enterFloor(i) {
    climb.idx = i;
    ensureFloor(climb, i);
    S = BH.newState(F());
    mode = 'play'; modeT = 0;
    ghost = null; flight = null; floatAnim = null; landAnim = null; parts = [];
    bellSwing = 0; bellVel = 0;
    baked = A.bakeFloor(F(), view, palFor(i), climb.seed); bakedNext = null;
    face = F().bell.x >= BH.nodePos(F(), 0, 0).x ? 1 : -1;
    if (!keyAim.set) { keyAim.a = face > 0 ? -62 : -118; keyAim.p = 0.7; }
    introCue();
    hud(true);
  }

  /* ---------------- aiming ---------------- */
  let maxDrag = 140;
  const aim = { on: false, pid: -1, x0: 0, y0: 0, x: 0, y: 0, a: -60, p: 0 };
  const keyAim = { a: -62, p: 0.7, set: false, show: false, rot: 0, pow: 0 };
  let face = 1, everLeapt = store.get('leapt', '0') === '1', leaptThisFloor = false;
  function ready() { return mode === 'play' && !S.body && !floatAnim && !S.done && !paused; }
  function aimFromPointer() {
    const dx = aim.x0 - aim.x, dy = aim.y0 - aim.y, d = Math.hypot(dx, dy);
    aim.p = Math.min(1, d / maxDrag);
    aim.a = Math.atan2(dy, dx) * 180 / Math.PI;
  }
  function validAim(a, p) { return p >= 0.12 && Math.sin(a * Math.PI / 180) < 0.3; }
  function currentAim() {
    if (aim.on) return { a: aim.a, p: aim.p, show: aim.p >= 0.06 };
    if (keyAim.show) return { a: keyAim.a, p: keyAim.p, show: true };
    return null;
  }
  function leap(a, p) {
    if (!ready() || !validAim(a, p)) return false;
    a = Math.max(-178, Math.min(178, a));
    BH.launch(S, a, p);
    flight = [];
    leaptThisFloor = true;
    if (!everLeapt) { everLeapt = true; store.set('leapt', '1'); }
    Snd.leap(p);
    face = Math.cos(a * Math.PI / 180) >= 0 ? 1 : -1;
    stretch = 1;
    cue('', 0);
    hud();
    return true;
  }

  cv.addEventListener('pointerdown', e => {
    if (e.button !== undefined && e.button > 0) return;
    e.preventDefault();
    Snd.init();
    if (paused || mode === 'end') return;
    if (aim.on) return;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { }
    keyAim.show = false;
    aim.on = true; aim.pid = e.pointerId; aim.x0 = aim.x = e.clientX; aim.y0 = aim.y = e.clientY; aim.p = 0;
    cv.classList.add('aiming');
  }, { passive: false });
  cv.addEventListener('pointermove', e => {
    if (!aim.on || e.pointerId !== aim.pid) return;
    aim.x = e.clientX; aim.y = e.clientY; aimFromPointer();
    if (aim.p > 0.06) face = Math.cos(aim.a * Math.PI / 180) >= 0 ? 1 : -1;
  });
  function endPointer(e, cancel) {
    if (!aim.on || e.pointerId !== aim.pid) return;
    aim.x = e.clientX; aim.y = e.clientY; aimFromPointer();
    aim.on = false; cv.classList.remove('aiming');
    if (cancel) return;
    if (!ready()) return;
    if (!leap(aim.a, aim.p)) {
      if (aim.p < 0.12) { nudge = 1; cue(COARSE ? 'Pull back further, then let go' : 'Drag back further, then let go', 2.2); Snd.tick(); }
      else { cue('Pull down and away from where Wick should go', 2.6); Snd.tick(); }
    }
  }
  cv.addEventListener('pointerup', e => endPointer(e, false));
  cv.addEventListener('pointercancel', e => endPointer(e, true));
  cv.addEventListener('lostpointercapture', e => { if (aim.on && e.pointerId === aim.pid) { aim.on = false; cv.classList.remove('aiming'); } });
  cv.addEventListener('contextmenu', e => e.preventDefault());

  const held = {};
  document.addEventListener('keydown', e => {
    const k = e.key;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'q' || k === 'Q') { e.preventDefault(); toggleMenu(); return; }
    if (k === 'h' || k === 'H') { e.preventDefault(); location.href = '../index.html'; return; }
    if ($('veil').classList.contains('open')) { if (k === 'Escape') { e.preventDefault(); toggleMenu(false); } return; }
    if (mode === 'end') {
      if ((k === ' ' || k === 'Enter') && !e.repeat && document.activeElement && document.activeElement.tagName !== 'A' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); again(); }
      return;
    }
    if (e.target && e.target.closest && e.target.closest('button,a') && (k === ' ' || k === 'Enter')) return;
    Snd.init();
    if (k.startsWith('Arrow')) {
      e.preventDefault();
      if (!keyAim.show) { keyAim.show = true; keyAim.set = true; }
      held[k] = true;
      if (!e.repeat) stepKeys(k, 1 / 30);
    } else if (k === ' ' || k === 'Enter') {
      e.preventDefault();
      if (e.repeat) return;
      if (!keyAim.show) { keyAim.show = true; keyAim.set = true; cue('Aim with ← →, strength with ↑ ↓, then Space', 3); return; }
      leap(keyAim.a, keyAim.p);
    } else if (k === 'Escape') { aim.on = false; keyAim.show = false; }
  });
  document.addEventListener('keyup', e => { held[e.key] = false; });
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; aim.on = false; });
  function stepKeys(k, dt) {
    if (k === 'ArrowLeft') keyAim.a -= 70 * dt;
    if (k === 'ArrowRight') keyAim.a += 70 * dt;
    if (k === 'ArrowUp') keyAim.p += 0.45 * dt;
    if (k === 'ArrowDown') keyAim.p -= 0.45 * dt;
    keyAim.a = Math.max(-175, Math.min(-5, keyAim.a));
    keyAim.p = Math.max(0.15, Math.min(1, keyAim.p));
    face = Math.cos(keyAim.a * Math.PI / 180) >= 0 ? 1 : -1;
  }

  /* ---------------- feedback state ---------------- */
  let ghost = null, flight = null, floatAnim = null, landAnim = null, parts = [], leaves = [];
  let plaqueStars = 0, bellSwing = 0, bellVel = 0, stretch = 0, nudge = 0, awnSquash = [], wallFlash = 0;
  function burst(x, y, n, kind, colors, speed) {
    if (REDUCED.matches) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (0.3 + Math.random()) * (speed || 90);
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, r: Math.random() * 6, vr: (Math.random() - 0.5) * 10,
        s: kind === 'star' ? 3 + Math.random() * 3 : 1.6 + Math.random() * 2, life: 0.7 + Math.random() * 0.6, max: 1.2, kind: kind, c: colors[i % colors.length], g: kind === 'star' ? 60 : 260 });
    }
  }
  function onEvents(evs) {
    for (const ev of evs) {
      if (ev.type === 'wall') { Snd.wall(); wallFlash = 0.25; burst(ev.x, ev.y, 5, 'paper', [A.CREAM, A.GOLD], 60); }
      else if (ev.type === 'bonk') { Snd.bonk(); burst(ev.x, ev.y, 5, 'star', ['#fff7d6'], 50); }
      else if (ev.type === 'bounce') { Snd.boing(); awnSquash[F().awnings.indexOf(F().solids[ev.i])] = 1; burst(ev.x, ev.y, 6, 'paper', [A.CREAM, '#e8c27c'], 70); }
      else if (ev.type === 'land') {
        const nd = F().nodes[ev.node];
        const level = Math.round((720 - (nd.y || nd.sw.ay + nd.sw.len)) / 60);
        if (ev.same) Snd.same(); else Snd.land(level);
        const gain = ev.from >= 0 ? BH.nodePos(F(), ev.from, S.t).y - ev.y : 0;
        if (gain > 150) { Snd.big(level); burst(ev.x, ev.y - 20, 10, 'star', ['#fff7d6', '#ffe08a'], 120); }
        landAnim = { t: 0, fromX: ev.x, node: ev.node };
        burst(ev.x, ev.y, 7, 'paper', [A.CREAM, A.GOLD, '#e9cf9b'], 70);
        ghost = { path: flight, landed: true };
        flight = null;
        if (S.missesHere >= 3 && !ev.same) S.missesHere = 0;
        hud();
      } else if (ev.type === 'miss') {
        Snd.chute();
        if (nearMiss(flight, ev.from)) cue('So close!', 1.6);
        ghost = { path: flight, landed: false };
        flight = null;
        floatAnim = { t: 0, dur: REDUCED.matches ? 0.45 : 0.95, x: ev.x, y: ev.y };
        if (S.missesHere === 3) cue('Longer dots now — watch where they lead', 3);
        hud();
      } else if (ev.type === 'bell') {
        flight = null; ghost = null;
        ringBell(ev);
      }
    }
  }

  // A miss that passed within a whisker of a ledge it could have landed on.
  function nearMiss(path, from) {
    if (!path || path.length < 4) return false;
    const Fl = F(), y0 = BH.nodePos(Fl, from, S.t).y;
    for (const nd of Fl.nodes) {
      if (nd.kind !== 'ledge' || nd.y > y0 + BH.FLOAT) continue;
      for (let i = 0; i < path.length; i += 2) {
        const x = path[i], feet = path[i + 1] + BH.HH / 2;
        if (feet > nd.y - 4 && feet < nd.y + 18 && x > nd.x0 - BH.HW - 16 && x < nd.x1 + BH.HW + 16) return true;
      }
    }
    return false;
  }
  function ringBell(ev) {
    const Fl = F(), stars = BH.starsFor(S.hops, Fl.par);
    climb.results[climb.idx] = { hops: S.hops, par: Fl.par, stars: stars, misses: S.log.filter(r => r.res === -2).length, stalls: S.log.filter(r => r.res >= 0 && !(Fl.dist[r.res] < Fl.dist[r.from])).length, name: Fl.name, type: Fl.type };
    mode = 'ring'; modeT = 0;
    bellVel = (ev.x < Fl.bell.x ? 1 : -1) * 4.5;
    Snd.bell(climb.idx);
    burst(Fl.bell.x, Fl.bell.y + 16, 16, 'star', ['#fff7d6', '#ffe08a'], 160);
    for (let k = 0; k < 3; k++) parts.push({ x: Fl.bell.x, y: Fl.bell.y + 18, vx: 0, vy: 0, r: 0, vr: 0, s: 30 + k * 16, life: 0.9 - k * 0.12, max: 0.9, kind: 'ring', c: 'rgba(255,248,206,.95)', g: 0, grow: 70 + k * 30 });
    wick.x = Math.max(Fl.bell.x - 16, Math.min(Fl.bell.x + 16, ev.x)); wick.fy = Fl.bell.y + 74; plaqueStars = 0;
    const line = S.hops + (S.hops === 1 ? ' leap' : ' leaps') + (S.hops > Fl.par ? ' — it can be done in ' + Fl.par : ' — the fewest!');
    cue('', 0);
    hud();
    if (climb.idx < 2) queueFloor(climb, climb.idx + 1);
  }

  /* ---------------- cues: one short line at a time ---------------- */
  let cueTimer = 0;
  function cue(text, secs) {
    $('cueText').textContent = text;
    $('cue').classList.toggle('hidden', !text);
    cueTimer = secs || 0;
  }
  function introCue() {
    leaptThisFloor = false;
    const ty = F().type;
    const first = !everLeapt && climb.idx === 0;
    const lines = {
      swing: 'Time it: the lanterns swing!',
      awning: 'Awnings bounce Wick up high!',
      wind: 'Windy! The flag shows which way',
      swingwind: 'Wind and swinging lanterns!',
      awningwind: 'Wind and bouncy awnings!'
    };
    if (first || (climb.idx === 0 && ty === 'still')) cue(COARSE ? 'Pull back, let go — ring the bell!' : 'Drag back, let go — ring the bell!', 0);
    else cue(lines[ty] || 'Ring the bell!', 0);
    $('keysHint').textContent = (!COARSE && climb.idx === 0) ? 'or aim with ← → ↑ ↓ and press Space' : '';
  }

  /* ---------------- header: floor, stars, leaps ---------------- */
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z"/></svg>';
  let hudKey = '';
  function hud(force) {
    if (!climb) return;
    const Fl = F(), par = Fl.par, done = S.done;
    const shown = done ? BH.starsFor(S.hops, par) : BH.starsFor(S.hops + 1, par);
    const warnAt = !done && BH.starsFor(S.hops + 2, par) < shown ? shown : 0;
    const key = [climb.idx, S.hops, done, par, mode].join('|');
    if (!force && key === hudKey) return;
    hudKey = key;
    let f = '';
    for (let i = 0; i < 3; i++) f += '<i class="' + (i < climb.idx ? 'done' : i === climb.idx ? 'now' : '') + '"></i>';
    $('floorPips').innerHTML = f;
    $('floorPips').setAttribute('aria-label', 'Floor ' + (climb.idx + 1) + ' of 3');
    let s = '';
    for (let i = 0; i < 3; i++) s += STAR.replace('<svg', '<svg class="' + (i >= shown ? 'off' : '') + (i + 1 === warnAt ? ' warn' : '') + '"');
    $('stars').innerHTML = s;
    $('stars').setAttribute('aria-label', shown + ' stars still possible');
    let h = '';
    const n = Math.max(par, S.hops), cap = par + 3;
    for (let i = 0; i < Math.min(n, cap); i++) h += '<i class="' + (i < S.hops ? (i < par ? 'used' : 'over') : '') + '"></i>';
    if (S.hops > cap) h += '<b>+' + (S.hops - cap) + '</b>';
    $('hops').innerHTML = h;
    $('hops').setAttribute('aria-label', S.hops + ' leaps so far; ' + par + ' is the fewest');
  }

  /* ---------------- the loop ---------------- */
  let last = 0, acc = 0, tNow = 0;
  const wick = { x: 0, fy: 0 };
  function frame(now) {
    requestAnimationFrame(frame);
    if (!view) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now; tNow += dt;
    runJobs(mode === 'play' && S && S.body ? 3 : 6);
    if (paused) { draw(0); return; }
    update(dt);
    draw(dt);
  }

  function update(dt) {
    if (cueTimer > 0) { cueTimer -= dt; if (cueTimer <= 0) cue('', 0); }
    for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) if (held[k]) stepKeys(k, dt);
    if (mode === 'play' || mode === 'ring') {
      acc += dt;
      let n = 0;
      while (acc >= BH.DT && n < 12) {
        acc -= BH.DT; n++;
        const evs = BH.tick(S);
        if (S.body && flight) flight.push(S.body.x, S.body.fy - BH.HH / 2);
        if (evs.length) onEvents(evs);
        if (mode !== 'play') break;
      }
      if (n >= 12) acc = 0;
    }
    if (floatAnim) { floatAnim.t += dt; if (floatAnim.t >= floatAnim.dur) floatAnim = null; }
    if (landAnim) { landAnim.t += dt; if (landAnim.t > 0.3) landAnim = null; }
    stretch = Math.max(0, stretch - dt * 3);
    nudge = Math.max(0, nudge - dt * 2);
    wallFlash = Math.max(0, wallFlash - dt);
    for (let i = 0; i < awnSquash.length; i++) if (awnSquash[i]) awnSquash[i] = Math.max(0, awnSquash[i] - dt * 4);
    // bell spring
    const k = 40, damp = mode === 'ring' ? 1.6 : 4;
    bellVel += (-k * bellSwing - damp * bellVel) * dt; bellSwing += bellVel * dt;
    if (REDUCED.matches) bellSwing *= 0.5;
    // particles
    for (const q of parts) {
      q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; q.vx *= 0.985;
      if (q.grow) q.s += q.grow * dt;
    }
    parts = parts.filter(q => q.life > 0);
    // wind leaves
    if (F().wind && !REDUCED.matches) {
      if (leaves.length < 9 && Math.random() < dt * 3) leaves.push({ x: F().wind > 0 ? 10 : 390, y: 60 + Math.random() * 600, a: Math.random() * 6, v: 0.6 + Math.random() * 0.6 });
      for (const l of leaves) { l.x += F().wind * 0.9 * l.v * dt; l.y += Math.sin(tNow * 2 + l.a) * 14 * dt; l.a += dt * 3; }
      leaves = leaves.filter(l => l.x > -20 && l.x < 420);
    } else leaves = [];

    modeT += dt;
    if (mode === 'ring') { const want = Math.min(3, Math.floor((modeT - 0.45) / 0.28) + 1); while (modeT > 0.45 && plaqueStars < want) { if (plaqueStars < climb.results[climb.idx].stars) Snd.star(plaqueStars); plaqueStars++; } }
    if (mode === 'ring' && modeT > 2.1) {
      if (climb.idx < 2) startPan();
      else finishClimb();
    } else if (mode === 'pan') {
      const dur = REDUCED.matches ? 0.5 : 1.25;
      if (modeT >= dur) enterFloor(climb.idx + 1);
    } else if (mode === 'dawn' && modeT > 2.2) showEnd();
  }

  function startPan() {
    ensureFloor(climb, climb.idx + 1);
    bakedNext = A.bakeFloor(climb.floors[climb.idx + 1], view, palFor(climb.idx + 1), climb.seed);
    mode = 'pan'; modeT = 0;
    cue('', 0);
  }

  function wickPose() {
    // where to draw Wick, and how
    const Fl = F();
    if (S.body) {
      const b = S.body, sp = Math.hypot(b.vx, b.vy);
      return { x: b.x, fy: b.fy, face: b.vx >= 0 ? 1 : -1, rot: Math.max(-0.5, Math.min(0.5, b.vy / 1600)) * (b.vx >= 0 ? 1 : -1), sx: 1 - 0.08 * Math.min(1, sp / 800), sy: 1 + 0.12 * Math.min(1, sp / 800), tail: { x: -b.vx * 0.035, y: -b.vy * 0.035, w: 5 } };
    }
    const home = nodeDrawPos(S.node);
    if (floatAnim) {
      const k = floatAnim.t / floatAnim.dur, e = k * k * (3 - 2 * k);
      const x = floatAnim.x + (home.x - floatAnim.x) * e;
      const y = floatAnim.y + (home.y - floatAnim.y) * e - Math.sin(Math.PI * k) * 26;
      return { x: x, fy: y, face: face, chute: Math.min(1, k * 4) * (1 - Math.max(0, (k - 0.85) / 0.15)), rot: Math.sin(tNow * 5) * 0.12 };
    }
    let x = home.x, fy = home.y, sy = 1, sx = 1;
    if (landAnim) {
      const k = landAnim.t / 0.3;
      x = landAnim.fromX + (home.x - landAnim.fromX) * Math.min(1, k * 1.6);
      sy = 1 - 0.18 * Math.sin(Math.PI * Math.min(1, k)); sx = 1 + 0.12 * Math.sin(Math.PI * Math.min(1, k));
    }
    const ca = currentAim();
    if (ca && ca.show && ready()) { sy = 1 - 0.14 * ca.p; sx = 1 + 0.08 * ca.p; }
    const breathe = REDUCED.matches ? 0 : Math.sin(tNow * 2.2) * 0.015;
    return { x: x, fy: fy, face: face, sx: sx, sy: sy + breathe, blink: (tNow % 4.2) < 0.12 };
  }
  function nodeDrawPos(n) {
    const nd = F().nodes[n];
    if (nd.kind === 'swing') { const p = BH.swingPos(nd.sw, S.t); return { x: p.x, y: p.y }; }
    return { x: nd.px, y: nd.y };
  }

  function draw() {
    const g = ctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (mode === 'pan') {
      const dur = REDUCED.matches ? 0.5 : 1.25, k = Math.min(1, modeT / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const shift = e * BH.H * view.scale * dpr;
      // the floor above slides in; this floor's beam is the next floor's ground
      g.drawImage(bakedNext, 0, shift - BH.H * view.scale * dpr);
      A.stageTransform(g, view, e * BH.H - BH.H);
      const nf = climb.floors[climb.idx + 1];
      A.drawBell(g, nf, 0, 0.6, tNow);
      for (const sw of nf.swings) A.drawSwing(g, sw, BH.swingPos(sw, 0));
      for (const a of nf.awnings) A.drawAwning(g, a, 0);
      const st = BH.nodePos(nf, 0, 0);
      A.drawWick(g, st.x, st.y, { face: nf.bell.x >= st.x ? 1 : -1 });
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.save();
      const cut = Math.max(0, shift + (view.oy - 2 * view.scale) * dpr);
      g.beginPath(); g.rect(0, cut, cv.width, cv.height); g.clip();
      g.drawImage(baked, 0, shift);
      A.stageTransform(g, view, e * BH.H);
      const Fl = F();
      for (const sw of Fl.swings) A.drawSwing(g, sw, BH.swingPos(sw, S.t));
      for (const a of Fl.awnings) A.drawAwning(g, a, 0);
      A.drawBell(g, Fl, bellSwing, 0, tNow);
      g.restore();
      return;
    }
    g.drawImage(baked, 0, 0);
    A.stageTransform(g, view, 0);
    const Fl = F();
    for (let i = 0; i < Fl.awnings.length; i++) A.drawAwning(g, Fl.awnings[i], awnSquash[i] || 0);
    for (const sw of Fl.swings) A.drawSwing(g, sw, BH.swingPos(sw, S.t));
    if (Fl.wind) { A.drawPennant(g, Fl, tNow); for (const l of leaves) A.drawLeaf(g, l.x, l.y, l.a, 'rgba(37,36,54,.55)'); }
    const goalGlow = mode === 'play' ? 0.55 + 0.25 * Math.sin(tNow * 2.4) : 1;
    A.drawBell(g, Fl, bellSwing, goalGlow, tNow);
    if (ghost && mode === 'play') A.drawGhost(g, ghost.path, ghost.landed);

    const pose = wickPose();
    if (mode === 'ring' || mode === 'dawn') {
      // she hangs on to the bell rope for a moment
      pose.x = wick.x; pose.fy = wick.fy; pose.rot = Math.sin(tNow * 6) * 0.1; pose.chute = 0; pose.tail = null;
    }
    const ca = currentAim();
    if (ca && ca.show && ready()) {
      const help = S.missesHere >= 3;
      const pts = BH.previewPath(Fl, S.node, ca.a, Math.max(ca.p, 0.12), S.t, help ? 0.6 : 0.27);
      const valid = validAim(ca.a, ca.p);
      if (valid) A.drawPreview(g, pts, help, pose.x, pose.fy - 14);
      A.drawBand(g, pose.x, pose.fy - 14, ca.a * Math.PI / 180, ca.p);
    }
    A.drawWick(g, pose.x, pose.fy, Object.assign({ t: tNow }, pose));
    if (!everLeapt && ready() && !aim.on && !keyAim.show) drawDemo(g, pose);
    A.drawParticles(g, parts);
    if (mode === 'ring' && modeT > 0.4) A.drawPlaque(g, climb.idx, climb.results[climb.idx], plaqueStars, modeT - 0.4);
    if (mode === 'dawn') {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = 'rgba(255,236,170,' + Math.min(0.55, modeT * 0.3) + ')';
      g.fillRect(0, 0, cv.width, cv.height);
    }
  }

  // Until the first leap: a paper hand pulls back from Wick and the dots show the leap.
  function drawDemo(g, pose) {
    const T = 2.8, k = (tNow % T) / T;
    const toward = F().bell.x >= pose.x ? 1 : -1;
    const ang = (toward > 0 ? -62 : -118) * Math.PI / 180;
    const pull = REDUCED.matches ? 1 : Math.min(1, Math.max(0, (k - 0.12) / 0.45));
    const fade = k > 0.82 ? 1 - (k - 0.82) / 0.18 : 1;
    const len = 14 + pull * 46, cx = pose.x, cy = pose.fy - 14;
    const hx = cx - Math.cos(ang) * len, hy = cy - Math.sin(ang) * len;
    g.globalAlpha = fade;
    if (pull > 0.05) {
      const pts = BH.previewPath(F(), S.node, ang * 180 / Math.PI, 0.25 + pull * 0.55, S.t, 0.27);
      A.drawPreview(g, pts, false, cx, cy);
      A.drawBand(g, cx, cy, ang, pull);
    }
    A.drawHand(g, hx, hy, ang + Math.PI / 2, k < 0.12 ? 1 - k / 0.12 : 0);
    g.globalAlpha = 1;
  }
  /* ---------------- end of a climb ---------------- */
  function finishClimb() {
    mode = 'dawn'; modeT = 0;
    Snd.peal([SCALE[3], SCALE[5], SCALE[7], SCALE[8], SCALE[10]].map(f => f / 2));
    burst(200, 300, 30, 'star', ['#fff7d6', '#ffe08a', A.CREAM], 220);
  }
  let endAnimT = 0, endRaf = 0;
  function showEnd() {
    mode = 'end';
    const total = climb.results.reduce((s, r) => s + (r ? r.stars : 0), 0);
    climbsDone++; store.set('climbs', climbsDone);
    const prevBest = bestStars;
    if (total > bestStars) { bestStars = total; store.set('best', total); }
    let html = '';
    climb.results.forEach((r, i) => {
      let st = '';
      for (let k = 0; k < 3; k++) st += STAR.replace('<svg', '<svg class="' + (k >= r.stars ? 'off' : '') + '"');
      html += '<div class="end-floor"><small>Floor ' + (i + 1) + '</small><div class="st">' + st + '</div><div class="hp">' + r.hops + ' leaps · fewest ' + r.par + '</div></div>';
    });
    $('endFloors').innerHTML = html;
    $('endTotal').textContent = total + ' of 9 stars';
    $('endTeach').textContent = teachLine();
    $('endBest').textContent = total > prevBest && prevBest > 0 ? 'Your best climb yet!' : (bestStars > 0 && total < bestStars ? 'Best climb: ' + bestStars + ' stars' : '');
    $('endCard').hidden = false;
    cue('', 0);
    pendingClimb = makeClimb(climbsDone);
    queueFloor(pendingClimb, 0);
    endAnimT = 0;
    cancelAnimationFrame(endRaf);
    const c = $('endArt');
    const tickEnd = () => { endAnimT += 1 / 60; A.drawEndArt(c, endAnimT, total); if (mode === 'end' && endAnimT < 8 && !REDUCED.matches) endRaf = requestAnimationFrame(tickEnd); };
    tickEnd();
    setTimeout(() => { try { $('againBtn').focus({ preventScroll: true }); } catch (e) { } }, 50);
  }
  function teachLine() {
    const rs = climb.results;
    const total = rs.reduce((s, r) => s + r.stars, 0);
    if (total === 9) return 'Every floor in the fewest leaps. A perfect climb!';
    const misses = rs.reduce((s, r) => s + r.misses, 0), stalls = rs.reduce((s, r) => s + r.stalls, 0);
    let worst = 0;
    rs.forEach((r, i) => { if (r.hops - r.par > rs[worst].hops - rs[worst].par) worst = i; });
    if (misses > 0 && misses >= stalls) return 'Most extra leaps were misses. The faint line shows where the last leap went — pull a little more or a little less.';
    if (stalls > 0) return 'Some leaps landed but got Wick no closer. Before you pull, pick a ledge that leads on to the bell.';
    return 'Every leap got Wick closer. Next, try skipping a ledge: floor ' + (worst + 1) + ' can be done in ' + rs[worst].par + '.';
  }  function again() {
    if (mode !== 'end') return;
    $('endCard').hidden = true;
    cancelAnimationFrame(endRaf);
    startClimb();
  }
  $('againBtn').addEventListener('click', again);

  /* ---------------- grown-ups menu ---------------- */
  function toggleMenu(force) {
    const v = $('veil'), open = force === undefined ? !v.classList.contains('open') : force;
    v.classList.toggle('open', open);
    paused = open;
    aim.on = false;
    if (open) { $('sheet').scrollTop = 0; try { $('closeBtn').focus({ preventScroll: true }); } catch (e) { } }
    else { last = 0; acc = 0; try { cv.focus({ preventScroll: true }); } catch (e) { } }
  }
  $('menuBtn').addEventListener('click', () => toggleMenu(true));
  $('closeBtn').addEventListener('click', () => toggleMenu(false));
  $('veil').addEventListener('pointerdown', e => { if (e.target === $('veil')) toggleMenu(false); });
  function syncSound() { $('soundBtn').textContent = 'Sound: ' + (soundOn ? 'on' : 'off'); }
  $('soundBtn').addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn ? '1' : '0'); Snd.init(); Snd.setOn(soundOn); syncSound(); });
  syncSound();
  $('restartBtn').addEventListener('click', () => { toggleMenu(false); if (mode === 'end') return; if (mode !== 'play') return; enterFloor(climb.idx); });
  $('newClimbBtn').addEventListener('click', () => { toggleMenu(false); $('endCard').hidden = true; cancelAnimationFrame(endRaf); climb = null; startClimb(makeClimb(climbsDone)); });
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function goFull() {
    if (isFull()) return;
    try { const d = document.documentElement, req = d.requestFullscreen || d.webkitRequestFullscreen; if (req) { const p = req.call(d, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => { }); } } catch (e) { }
  }
  $('fullBtn').addEventListener('click', () => {
    try { if (!isFull()) goFull(); else (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { }
  });
  if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) {
    $('fullBtn').disabled = true; $('fullBtn').textContent = 'Add to Home Screen for full screen';
  }
  document.addEventListener('fullscreenchange', () => { $('fullBtn').textContent = isFull() ? 'Leave full screen' : 'Full screen'; setTimeout(resize, 60); });
  /* Chrome only counts a finished tap as the gesture full screen needs, so ask on touchend until it sticks. */
  document.addEventListener('touchend', function retry() {
    if (!matchMedia('(pointer: coarse)').matches) return;
    goFull(); if (isFull()) document.removeEventListener('touchend', retry);
  }, { passive: true });

  /* ---------------- lifecycle ---------------- */
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 150));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { aim.on = false; } last = 0; acc = 0; });

  resize();
  startClimb(makeClimb(climbsDone));
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => hud(true));

  // for debugging and screenshots
  window.__BH = {
    get S() { return S; }, get climb() { return climb; }, get mode() { return mode; }, get view() { return view; },
    leap: (a, p) => leap(a, p)
  };
})();
