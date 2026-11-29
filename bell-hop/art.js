/* Bell Hop — all the scissor-cut paper drawing. Stage units: 400 × 720, y down.
   Ink silhouettes on backlit paper, brass pins, and one vermilion: Wick's scarf. */
(function (root) {
  'use strict';
  const BH = root.BellHop = root.BellHop || {};
  const W = 400, H = 720, TAU = Math.PI * 2;

  const INK = '#252436', DEEP = '#181d2b', CREAM = '#ffe8ae', GOLD = '#f0be63', BRASS = '#d9a24d', RED = '#d95238';
  // Backlit paper: [ground, glow, mid layer, far ink]
  const PAL = [
    ['#f5d399', '#ffe9b6', '#e2bb84', '#8a645c'],
    ['#f6c6a9', '#ffe2c2', '#e3aa92', '#986a6b'],
    ['#c9d6b8', '#eceabf', '#afc0a6', '#62807a'],
    ['#ffd198', '#fff0b8', '#efb383', '#ab7166']
  ];

  /* ---------------- Wick, cut from the same paths as wick.svg ---------------- */
  const WICK = {
    body: new Path2D('M66 125C38 133 8 114 4 87L9 92C0 70 7 47 20 34L19 41C30 24 48 19 55 27L51 28C62 40 53 53 44 59L46 52C34 57 31 69 36 81L37 74C38 90 47 98 57 99Q62 86 79 74L90 63Q81 55 82 43C80 23 85 10 92 11Q108 11 115 38Q120 17 130 21Q139 26 131 50L137 60L151 68L158 69L154 76L132 87L124 103Q127 113 122 125L132 136L144 138L146 142L115 142L105 135Q92 141 75 137L76 139L87 141L86 144L54 144L48 140Z'),
    ear: new Path2D('M89 22Q99 22 107 45L95 39L99 48Q90 42 89 22ZM122 40Q124 30 130 28L127 39Z'),
    face: new Path2D('M117 66L128 60L124 65L135 62L131 68L150 70L144 77L126 83L122 91L116 86L119 80L113 81Z'),
    eye: new Path2D('M128 62Q132 56 136 62L133 66Z M150 69L158 69L154 75Z'),
    cuts: new Path2D('M9 85Q10 107 30 118L16 104L24 108ZM22 48Q32 33 46 30L33 38L39 37ZM60 106L70 93L65 105L72 101L62 113Z'),
    scarf: new Path2D('M86 63Q99 76 126 80L121 90Q101 87 85 77L77 96L69 89L56 97L62 84L52 82L78 69Z'),
    scarfHi: new Path2D('M84 69L93 75L89 79L81 73ZM113 82L117 85L114 89L111 86Z'),
    belly: new Path2D('M124 97L120 115L112 125L115 113L110 116L116 103Z'),
    whisk: new Path2D('M137 76L158 79M135 78L153 85'),
    paw: new Path2D('M104 98Q108 108 120 103L127 97L124 96L119 98L122 94L118 94L112 99')
  };
  const WICK_S = 0.33, WICK_FX = 97, WICK_FY = 142;

  /* Wick with her feet at (x, fy). o: face (1 right, -1 left), rot, sx, sy (squash), blink, chute (0..1). */
  function drawWick(g, x, fy, o) {
    o = o || {};
    const face = o.face || 1;
    if (o.chute) drawChute(g, x, fy, o.chute, o.t || 0);
    g.save();
    g.translate(x, fy);
    if (o.rot) { g.translate(0, -14); g.rotate(o.rot); g.translate(0, 14); }
    g.scale(face * WICK_S * (o.sx || 1), WICK_S * (o.sy || 1));
    g.translate(-WICK_FX, -WICK_FY);
    g.lineJoin = 'round';
    g.fillStyle = INK; g.fill(WICK.body);
    g.strokeStyle = '#ffe8aa'; g.lineWidth = 2.4; g.stroke(WICK.body);
    g.fillStyle = '#f3cea0'; g.fill(WICK.ear);
    g.fillStyle = '#fff0bd'; g.fill(WICK.face);
    g.fillStyle = '#171c2a'; g.fill(WICK.eye);
    if (!o.blink) { g.fillStyle = '#fff4cc'; g.beginPath(); g.arc(133, 61.5, 1.3, 0, TAU); g.fill(); }
    g.fillStyle = '#b98469'; g.fill(WICK.cuts);
    if (!o.chute) {
      g.fillStyle = RED; g.fill(WICK.scarf);
      g.strokeStyle = '#272638'; g.lineWidth = 1.6; g.stroke(WICK.scarf);
      g.fillStyle = '#ffe5a0'; g.fill(WICK.scarfHi);
    }
    g.fillStyle = '#ead3a2'; g.fill(WICK.belly);
    g.strokeStyle = INK; g.lineWidth = 1.4; g.lineCap = 'round'; g.stroke(WICK.whisk);
    g.fillStyle = INK; g.fill(WICK.paw); g.strokeStyle = '#d4ae83'; g.stroke(WICK.paw);
    g.fillStyle = '#edb65f'; g.beginPath(); g.arc(106, 99, 2.5, 0, TAU); g.fill();
    g.restore();
    // a fluttering scarf tail while she flies
    if (o.tail) {
      const tl = o.tail;
      g.save(); g.translate(x, fy - 18);
      g.fillStyle = RED; g.strokeStyle = '#272638'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, -2);
      g.quadraticCurveTo(tl.x * 0.5 + tl.w, tl.y * 0.5 - 3, tl.x, tl.y);
      g.lineTo(tl.x + 2, tl.y + 5);
      g.quadraticCurveTo(tl.x * 0.5 - tl.w, tl.y * 0.5 + 4, 0, 4);
      g.closePath(); g.fill(); g.stroke();
      g.restore();
    }
  }

  // The scarf opened above her like a little parachute.
  function drawChute(g, x, fy, k, t) {
    const sway = Math.sin(t * 5) * 3 * k, top = fy - 52 - 6 * k, w = 20 + 12 * k;
    g.save();
    g.strokeStyle = 'rgba(37,36,54,.8)'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(x - 6, fy - 22); g.lineTo(x - w + sway, top + 4); g.moveTo(x + 6, fy - 22); g.lineTo(x + w + sway, top + 4); g.stroke();
    g.fillStyle = RED; g.strokeStyle = '#272638'; g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x - w + sway, top + 4);
    g.quadraticCurveTo(x + sway, top - 22 * k, x + w + sway, top + 4);
    for (let i = 3; i >= 0; i--) { const sx = x - w + sway + (2 * w) * (i / 4); g.quadraticCurveTo(sx + w / 4, top + 9, sx, top + 4); }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffe5a0'; g.beginPath(); g.ellipse(x + sway - w * 0.35, top - 3 * k, 3.4, 1.6, -0.4, 0, TAU); g.fill();
    g.restore();
  }

  /* ---------------- small cut shapes ---------------- */
  const STEM = new Path2D('M0 0 Q17 -33 7 -80 Q22 -45 3 0Z M10 -21Q-5 -25 -5 -40Q10 -36 10 -21Z M13 -35Q26 -37 29 -52Q14 -50 13 -35Z M13 -46Q1 -50 0 -64Q11 -60 13 -46Z M11 -60Q22 -68 18 -77Q10 -72 11 -60Z');
  const LEAF = new Path2D('M0 -6Q6 -2 0 6Q-6 -2 0 -6Z M0 6L0 9');
  const LANTERN = new Path2D('M-9 0L-11 4L-8 6L-7 20L-10 23L10 23L7 20L8 6L11 4L9 0Z');
  const LANTERN_GLASS = new Path2D('M-5 7L5 7L4 19L-4 19Z');

  function star4(g, x, y, r, c) {
    g.fillStyle = c; g.beginPath();
    g.moveTo(x, y - r); g.lineTo(x + r * 0.26, y - r * 0.26); g.lineTo(x + r, y); g.lineTo(x + r * 0.26, y + r * 0.26);
    g.lineTo(x, y + r); g.lineTo(x - r * 0.26, y + r * 0.26); g.lineTo(x - r, y); g.lineTo(x - r * 0.26, y - r * 0.26);
    g.closePath(); g.fill();
  }
  function disc(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function stem(g, x, y, s, flip, c) { g.save(); g.translate(x, y); g.scale(flip * s, s); g.fillStyle = c; g.fill(STEM, 'evenodd'); g.restore(); }
  function gear(g, x, y, r, a, front, cut) {
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = front; g.beginPath();
    for (let i = 0; i < 48; i++) { const an = i * TAU / 48, rad = i % 4 < 2 ? r : r * 0.86; g.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); }
    g.closePath(); g.fill();
    disc(g, 0, 0, r * 0.66, cut);
    g.fillStyle = front;
    for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.fillRect(-r * 0.06, -r * 0.7, r * 0.12, r * 0.7); }
    disc(g, 0, 0, r * 0.18, front); disc(g, 0, 0, r * 0.06, cut);
    g.restore();
  }
  function town(g, left, right, base, size, wall, windows, seed) {
    const rng = BH.mulberry32(seed);
    for (let x = left; x < right;) {
      const bw = (15 + rng() * 20) * size, bh = (10 + rng() * 26) * size, tip = (7 + rng() * 14) * size, roof = base - bh;
      g.fillStyle = wall; g.beginPath();
      g.moveTo(x - 1, base + 400); g.lineTo(x - 1, roof); g.lineTo(x + bw * 0.48, roof - tip); g.lineTo(x + bw + 1, roof - 1); g.lineTo(x + bw + 1, base + 400);
      g.closePath(); g.fill();
      if (windows) { g.fillStyle = windows; for (let i = 0; i < 2; i++) g.fillRect(x + bw * (0.25 + i * 0.36), roof + bh * 0.35, 2.7 * size, 4 * size); }
      if (rng() < 0.25) { g.fillStyle = wall; g.fillRect(x + bw * 0.7, roof - tip * 0.9, 3 * size, tip * 0.7); }
      x += bw;
    }
  }
  // A scalloped strip of paper cloud.
  function cloud(g, x, y, w, c) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x, y);
    const n = Math.max(3, Math.round(w / 22));
    for (let i = 0; i < n; i++) { const a = x + (w / n) * i, b = a + w / n; g.quadraticCurveTo((a + b) / 2, y - 16 - (i % 2) * 7, b, y); }
    g.lineTo(x + w, y + 7); g.lineTo(x, y + 7); g.closePath(); g.fill();
  }

  /* ---------------- the view: stage units into the canvas ---------------- */
  // `reserve` keeps a strip at the bottom for the one-line cue, so it never covers play.
  function makeView(cw, ch, dpr, reserve) {
    const scale = Math.min(cw / W, (ch - reserve) / H);
    const slack = ch - reserve - H * scale;
    const ox = (cw - W * scale) / 2, oy = Math.max(0, Math.min(16, slack * 0.3));
    return { cw: cw, ch: ch, dpr: dpr, scale: scale, ox: ox, oy: oy,
      L: -ox / scale, R: (cw - ox) / scale, T: -oy / scale, B: (ch - oy) / scale };
  }
  function stageTransform(g, v, dy) {
    g.setTransform(v.dpr * v.scale, 0, 0, v.dpr * v.scale, v.dpr * v.ox, v.dpr * (v.oy + (dy || 0) * v.scale));
  }

  /* ---------------- ledges ---------------- */
  function ledgePath(g, x0, x1, y, h) {
    const r = 5;
    g.beginPath();
    g.moveTo(x0 + r, y); g.lineTo(x1 - r, y); g.quadraticCurveTo(x1, y, x1, y + r);
    g.lineTo(x1 - 2, y + h); g.lineTo(x0 + 2, y + h); g.lineTo(x0, y + r); g.quadraticCurveTo(x0, y, x0 + r, y);
    g.closePath();
  }
  function drawLedge(g, nd, p) {
    const x0 = nd.x0, x1 = nd.x1, y = nd.y, w = x1 - x0, cx = (x0 + x1) / 2;
    // the cut paper's shadow on the lit sheet behind
    g.save(); g.translate(3, 4); g.globalAlpha = 0.22;
    ledgeShape(g, nd, INK, INK);
    g.restore();
    ledgeShape(g, nd, INK, p[1]);
    // brass strip and the pin Wick stands on
    g.fillStyle = 'rgba(240,190,99,.85)'; g.fillRect(x0 + 5, y + 1.2, w - 10, 1.6);
    disc(g, cx, y + 0.5, 3.4, GOLD); disc(g, cx, y + 0.5, 1.4, INK);
  }
  function ledgeShape(g, nd, fill, pierce) {
    const x0 = nd.x0, x1 = nd.x1, y = nd.y, w = x1 - x0, cx = (x0 + x1) / 2;
    g.fillStyle = fill;
    ledgePath(g, x0, x1, y, 14); g.fill();
    // lace fringe: scallops with pierced eyelets
    const n = Math.max(3, Math.round((w - 8) / 11)), step = (w - 8) / n;
    g.beginPath();
    for (let i = 0; i < n; i++) { const a = x0 + 4 + i * step; g.moveTo(a, y + 13); g.arc(a + step / 2, y + 13, step / 2, 0, Math.PI); }
    g.fill();
    // corbel bracket under the middle
    g.beginPath(); g.moveTo(cx - 10, y + 14); g.quadraticCurveTo(cx, y + 34, cx + 2, y + 40); g.quadraticCurveTo(cx + 4, y + 30, cx + 10, y + 14); g.fill();
    if (pierce !== fill) {
      g.fillStyle = pierce;
      for (let i = 0; i < n; i++) { const a = x0 + 4 + i * step + step / 2; g.beginPath(); g.arc(a, y + 15.5, 1.5, 0, TAU); g.fill(); }
      for (let xx = x0 + 9; xx < x1 - 8; xx += 9) { g.beginPath(); g.moveTo(xx, y + 5); g.lineTo(xx + 2.2, y + 7.5); g.lineTo(xx, y + 10); g.lineTo(xx - 2.2, y + 7.5); g.closePath(); g.fill(); }
    }
  }  function drawStartSill(g, nd, p) {
    const x0 = nd.x0, x1 = nd.x1, y = nd.y, cx = (x0 + x1) / 2;
    // the window below the sill, lit from inside
    g.fillStyle = INK; g.fillRect(cx - 34, y + 10, 68, H + 400 - y);
    g.fillStyle = '#ffe7a6'; g.beginPath(); g.moveTo(cx - 25, y + 76); g.lineTo(cx - 25, y + 30); g.quadraticCurveTo(cx, y + 12, cx + 25, y + 30); g.lineTo(cx + 25, y + 76); g.closePath(); g.fill();
    g.fillStyle = INK; g.fillRect(cx - 1.5, y + 16, 3, 62); g.fillRect(cx - 26, y + 44, 52, 3);
    drawLedge(g, nd, p);
  }

  /* ---------------- bake: everything that never moves on a floor ---------------- */
  function bakeFloor(F, v, palIdx, climbSeed) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(v.cw * v.dpr)); c.height = Math.max(1, Math.round(v.ch * v.dpr));
    const g = c.getContext('2d');
    stageTransform(g, v, 0);
    paintFloor(g, F, v, palIdx, climbSeed);
    return c;
  }

  function paintFloor(g, F, v, palIdx, climbSeed) {
    const p = PAL[palIdx], L = v.L - 2, R = v.R + 2, T = v.T - 2, B = v.B + 2;
    const seed = (F.seed || 1) + F.index * 17 + (climbSeed || 0);
    const rng = BH.mulberry32(seed);

    // wallpaper beyond the tower: ink with cut stems and brass stars
    g.fillStyle = INK; g.fillRect(L, T, R - L, B - T);
    for (let x = Math.floor(L / 49) * 49; x < R; x += 49) {
      if (x > -90 && x < W + 50) continue;
      for (let y = Math.floor(T / 62) * 62; y < B + 46; y += 62) {
        stem(g, x + 8, y, 0.46, 1, '#3f3a4c'); stem(g, x + 35, y + 31, 0.42, -1, '#3f3a4c');
        star4(g, x + 18, y + 15, 2.8, '#8f7357');
      }
    }
    // clockwork beside the tower on wide screens
    if (L < -120) {
      for (const dir of [-1, 1]) {
        const gx = dir < 0 ? -78 : W + 78;
        gear(g, gx, H * 0.72, 58, 0.2 + dir, '#2f2c40', INK);
        gear(g, gx - dir * 30, H * 0.72 - 82, 30, 0.4, '#6e5b4c', INK);
        gear(g, gx + dir * 12, H * 0.28, 40, 0.1, '#2f2c40', INK);
      }
    }

    // the backlit paper sky
    const sky = g.createLinearGradient(0, T, 0, B);
    sky.addColorStop(0, p[1]); sky.addColorStop(0.55, p[0]); sky.addColorStop(1, p[2]);
    g.fillStyle = sky; g.fillRect(0, T, W, B - T);
    const glow = g.createRadialGradient(F.bell.x, F.bell.y + 30, 10, F.bell.x, F.bell.y + 30, 260);
    glow.addColorStop(0, 'rgba(255,250,222,.85)'); glow.addColorStop(1, 'rgba(255,250,222,0)');
    g.fillStyle = glow; g.fillRect(0, T, W, B - T);

    g.save(); g.beginPath(); g.rect(0, T, W, B - T); g.clip();
    // pierced stars let the lamp shine through
    for (let i = 0; i < 16; i++) star4(g, 30 + rng() * 340, 40 + rng() * 300, 1.6 + rng() * 2.2, 'rgba(255,253,236,.9)');
    // layers of translucent paper, further = paler
    if (F.index === 0) {
      town(g, -10, W + 10, 640, 1.1, 'rgba(138,100,92,.30)', null, seed + 3);
      town(g, -10, W + 10, 700, 1.4, 'rgba(138,100,92,.45)', 'rgba(255,240,190,.9)', seed + 5);
      for (let i = 0; i < 3; i++) cloud(g, rng() * 300 - 20, 200 + i * 130 + rng() * 40, 90 + rng() * 80, 'rgba(255,255,255,.28)');
    } else if (F.index === 1) {
      for (let i = 0; i < 5; i++) cloud(g, rng() * 320 - 30, 150 + i * 110 + rng() * 40, 100 + rng() * 90, i % 2 ? 'rgba(255,255,255,.30)' : 'rgba(150,110,100,.14)');
      town(g, -10, W + 10, 760, 0.8, 'rgba(120,90,90,.22)', null, seed + 9);
      // the clock face of the tower, far behind
      g.save(); g.globalAlpha = 0.16; disc(g, 300 - (seed % 200), 420, 92, p[3]);
      g.globalAlpha = 0.24; g.strokeStyle = p[1]; g.lineWidth = 4;
      for (let k = 0; k < 12; k++) { const a = k * TAU / 12, cx = 300 - (seed % 200); g.beginPath(); g.moveTo(cx + Math.cos(a) * 70, 420 + Math.sin(a) * 70); g.lineTo(cx + Math.cos(a) * 84, 420 + Math.sin(a) * 84); g.stroke(); }
      g.restore();
    } else {
      // dawn: the sun is coming up behind the belfry
      const sx = F.bell.x < 200 ? 300 : 100;
      disc(g, sx, 580, 62, 'rgba(255,246,206,.5)');
      g.strokeStyle = 'rgba(255,246,206,.5)'; g.lineWidth = 2;
      for (let k = 0; k < 14; k++) { const a = k * TAU / 14; g.beginPath(); g.moveTo(sx + Math.cos(a) * 72, 580 + Math.sin(a) * 72); g.lineTo(sx + Math.cos(a) * 84, 580 + Math.sin(a) * 84); g.stroke(); }
      for (let i = 0; i < 4; i++) cloud(g, rng() * 320 - 30, 170 + i * 120 + rng() * 40, 110 + rng() * 80, 'rgba(255,255,255,.32)');
      for (let i = 0; i < 4; i++) { const bx = 50 + rng() * 300, by = 140 + rng() * 260; g.strokeStyle = 'rgba(37,36,54,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(bx - 6, by); g.quadraticCurveTo(bx - 3, by - 4, bx, by); g.quadraticCurveTo(bx + 3, by - 4, bx + 6, by); g.stroke(); }
    }
    g.restore();

    // tower walls: ink pillars with pierced arched windows
    for (const dir of [-1, 1]) {
      const edge = dir < 0 ? BH.WL : BH.WR, outer = edge + dir * 62;
      g.fillStyle = INK; g.fillRect(Math.min(edge, outer), T, 62, B - T);
      g.fillStyle = GOLD; g.fillRect(edge - (dir < 0 ? 3 : 0), T, 3, B - T);
      g.fillStyle = '#6b5a4a'; g.fillRect(outer - (dir < 0 ? 0 : 2), T, 2, B - T);
      for (let y = Math.floor(T / 28) * 28 + 14; y < B; y += 28) star4(g, edge + dir * 8, y, 2.6, '#dda861');
      const wx = edge + dir * 36;
      if ((dir < 0 && L < wx - 14) || (dir > 0 && R > wx + 14)) {
        for (let y = 90; y < H; y += 190) {
          g.fillStyle = '#ffe2a0'; g.beginPath(); g.moveTo(wx - 11, y + 44); g.lineTo(wx - 11, y + 10); g.quadraticCurveTo(wx, y - 6, wx + 11, y + 10); g.lineTo(wx + 11, y + 44); g.closePath(); g.fill();
          g.fillStyle = INK; g.fillRect(wx - 1, y, 2, 44); g.fillRect(wx - 11, y + 22, 22, 2);
        }
      }
    }    // the floor of the tower
    if (F.index === 0) town(g, BH.WL - 10, BH.WR + 10, 714, 0.75, INK, '#ffdf96', seed + 31);
    g.fillStyle = INK; g.fillRect(BH.WL, 706, BH.WR - BH.WL, B - 706 + 4);
    g.fillStyle = GOLD; g.fillRect(BH.WL, 706, BH.WR - BH.WL, 2);
    if (B > 740) for (let x = BH.WL + 18; x < BH.WR - 10; x += 34) { g.fillStyle = '#ffdf96'; g.fillRect(x, 724, 6, 9); g.fillRect(x + 9, 724, 6, 9); }
    // the bell beam
    g.fillStyle = INK; g.fillRect(BH.WL - 2, T, BH.WR - BH.WL + 4, BH.CEIL - T);
    const n = 24, step = (BH.WR - BH.WL) / n;
    g.beginPath();
    for (let i = 0; i < n; i++) { const a = BH.WL + i * step; g.moveTo(a, BH.CEIL - 1); g.arc(a + step / 2, BH.CEIL - 1, step / 2, 0, Math.PI); }
    g.fill();
    g.fillStyle = GOLD; g.fillRect(BH.WL, BH.CEIL - 4, BH.WR - BH.WL, 1.6);

    // the ledges
    for (const nd of F.nodes) {
      if (nd.kind === 'start') drawStartSill(g, nd, p);
      else if (nd.kind === 'ledge') drawLedge(g, nd, p);
    }
    // the swings' pins
    for (const sw of F.swings) { disc(g, sw.ax, sw.ay, 5, GOLD); disc(g, sw.ax, sw.ay, 2, INK); }
  }

  /* ---------------- things that move ---------------- */
  function drawBell(g, F, swing, glow, t) {
    const x = F.bell.x, y = F.bell.y;
    // the rope from the beam
    g.save();
    g.translate(x, BH.CEIL);
    g.rotate(swing * 0.35);
    const len = y - BH.CEIL - 22;
    if (glow > 0) {
      const r = 46 + Math.sin(t * 2.4) * 4;
      const gr = g.createRadialGradient(0, len + 22, 4, 0, len + 22, r);
      gr.addColorStop(0, 'rgba(255,248,206,' + (0.95 * glow) + ')'); gr.addColorStop(1, 'rgba(255,248,206,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, len + 22, r, 0, TAU); g.fill();
    }
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.stroke();
    g.translate(0, len); g.rotate(swing);
    if (F.index === 2) g.scale(1.18, 1.18);   // the great morning bell
    // clapper
    disc(g, Math.sin(-swing * 1.6) * 6, 42, 5.4, INK);
    // body
    g.beginPath();
    g.moveTo(-6, 0); g.lineTo(6, 0); g.quadraticCurveTo(16, 2, 17, 16); g.quadraticCurveTo(18, 30, 26, 38);
    g.lineTo(-26, 38); g.quadraticCurveTo(-18, 30, -17, 16); g.quadraticCurveTo(-16, 2, -6, 0); g.closePath();
    const bg = g.createLinearGradient(-26, 0, 26, 0);
    bg.addColorStop(0, '#c98a36'); bg.addColorStop(0.35, '#ffe08a'); bg.addColorStop(0.7, '#f0be63'); bg.addColorStop(1, '#b97a2e');
    g.fillStyle = bg; g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = INK; g.fillRect(-27, 36, 54, 5);
    g.fillStyle = GOLD; g.fillRect(-25, 37.2, 50, 1.6);
    // pierced pattern
    g.fillStyle = INK;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * 6.5, 25, 1.7, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(0, 8); g.lineTo(4, 14); g.lineTo(0, 20); g.lineTo(-4, 14); g.closePath(); g.fill();
    // crown loop
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(0, -3, 5, Math.PI, 0); g.stroke();
    g.restore();
  }

  function drawSwing(g, sw, pos, glowT) {
    const hw = BH.SWING_PW / 2;
    g.strokeStyle = 'rgba(37,36,54,.9)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(sw.ax, sw.ay); g.lineTo(pos.x - hw + 3, pos.y); g.moveTo(sw.ax, sw.ay); g.lineTo(pos.x + hw - 3, pos.y); g.stroke();
    disc(g, sw.ax, sw.ay, 5, GOLD); disc(g, sw.ax, sw.ay, 2, INK);
    // plank
    g.save(); g.globalAlpha = 0.2; g.fillStyle = INK; ledgePath(g, pos.x - hw + 3, pos.x + hw + 3, pos.y + 4, 8); g.fill(); g.restore();
    g.fillStyle = INK; ledgePath(g, pos.x - hw, pos.x + hw, pos.y, 8); g.fill();
    g.fillStyle = 'rgba(240,190,99,.85)'; g.fillRect(pos.x - hw + 4, pos.y + 1.2, hw * 2 - 8, 1.6);
    disc(g, pos.x - hw + 3, pos.y + 4, 2.2, GOLD); disc(g, pos.x + hw - 3, pos.y + 4, 2.2, GOLD);
    // the little lantern hanging under it
    g.save(); g.translate(pos.x, pos.y + 8);
    g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 6); g.stroke();
    g.translate(0, 5);
    const gl = g.createRadialGradient(0, 13, 1, 0, 13, 22);
    gl.addColorStop(0, 'rgba(255,236,160,.75)'); gl.addColorStop(1, 'rgba(255,236,160,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(0, 13, 22, 0, TAU); g.fill();
    g.fillStyle = INK; g.fill(LANTERN);
    g.fillStyle = '#ffe9a3'; g.fill(LANTERN_GLASS);
    g.restore();
  }

  function drawAwning(g, a, squash) {
    const x0 = a.x0, x1 = a.x1, y = a.y + squash * 5, w = x1 - x0, n = Math.max(4, Math.round(w / 12)), step = w / n;
    // rod and brackets
    g.save(); g.globalAlpha = 0.2; g.fillStyle = INK; g.fillRect(x0 + 3, y + 4, w, 14); g.restore();
    g.fillStyle = INK; g.fillRect(x0 - 3, y - 2, w + 6, 4);
    disc(g, x0 - 3, y, 3.4, GOLD); disc(g, x1 + 3, y, 3.4, GOLD);
    // striped cloth, scalloped edge
    const depth = 13 - squash * 4;
    for (let i = 0; i < n; i++) {
      const a0 = x0 + i * step;
      g.fillStyle = i % 2 ? CREAM : INK;
      g.beginPath(); g.moveTo(a0, y + 2); g.lineTo(a0 + step, y + 2); g.lineTo(a0 + step, y + depth); g.arc(a0 + step / 2, y + depth, step / 2, 0, Math.PI); g.closePath(); g.fill();
    }
    g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath();
    g.moveTo(x0, y + 2); g.lineTo(x0, y + depth);
    for (let i = 0; i < n; i++) { const a0 = x0 + i * step; g.arc(a0 + step / 2, y + depth, step / 2, Math.PI, 0, true); }
    g.lineTo(x1, y + 2); g.stroke();
    // up-arrows cut into the cloth: "bounces you up"
    g.fillStyle = GOLD;
    for (let i = 1; i < n; i += 2) {
      const cx = x0 + i * step + step / 2;
      g.beginPath(); g.moveTo(cx, y + 4); g.lineTo(cx + 3.4, y + 9); g.lineTo(cx - 3.4, y + 9); g.closePath(); g.fill();
    }
  }

  // Wind: a pennant on the wall streams downwind.
  function drawPennant(g, F, t) {
    const dir = Math.sign(F.wind), x = dir > 0 ? BH.WL : BH.WR, y = 150;
    g.fillStyle = GOLD; g.fillRect(x - 1.5, y - 4, 3, 46);
    g.fillStyle = INK; g.beginPath();
    g.moveTo(x, y);
    const len = 46 + Math.abs(F.wind) * 0.12;
    for (let k = 0; k <= 6; k++) { const xx = x + dir * len * k / 6, wob = Math.sin(t * 9 - k * 1.1) * 2.6 * k / 6; g.lineTo(xx, y + 3 * k / 6 + wob); }
    for (let k = 6; k >= 0; k--) { const xx = x + dir * len * k / 6, wob = Math.sin(t * 9 - k * 1.1) * 2.6 * k / 6; g.lineTo(xx, y + 18 - 6 * k / 6 + wob); }
    g.closePath(); g.fill();
    g.fillStyle = CREAM; star4(g, x + dir * 14, y + 9 + Math.sin(t * 9 - 1.5) * 0.8, 3.4, CREAM);
  }
  function drawLeaf(g, x, y, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fill(LEAF); g.restore(); }

  /* aim: the band and the dotted preview */
  function drawBand(g, x, y, ang, p) {
    const len = 14 + p * 46, ex = x - Math.cos(ang) * len, ey = y - Math.sin(ang) * len;
    const nx = -Math.sin(ang) * 6, ny = Math.cos(ang) * 6;
    g.strokeStyle = INK; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + nx, y + ny); g.lineTo(ex, ey); g.moveTo(x - nx, y - ny); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = CREAM; g.lineWidth = 0.9;
    g.beginPath(); g.moveTo(x + nx, y + ny); g.lineTo(ex, ey); g.moveTo(x - nx, y - ny); g.lineTo(ex, ey); g.stroke();
    disc(g, ex, ey, 7, INK); disc(g, ex, ey, 5, GOLD); disc(g, ex, ey, 1.8, INK);
  }
  function drawPreview(g, pts, help) {
    const n = pts.length / 2;
    for (let i = 0; i < n; i++) {
      const k = i / Math.max(1, n - 1), r = 4.6 - k * 2.4;
      g.globalAlpha = 1 - k * (help ? 0.35 : 0.55);
      disc(g, pts[2 * i], pts[2 * i + 1], r + 1.4, INK);
      disc(g, pts[2 * i], pts[2 * i + 1], r, CREAM);
    }
    g.globalAlpha = 1;
  }
  function drawGhost(g, path, landed) {
    if (!path || path.length < 4) return;
    g.save();
    g.strokeStyle = 'rgba(37,36,54,.42)'; g.lineWidth = 2.2; g.setLineDash([2.5, 6]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(path[0], path[1]);
    for (let i = 2; i < path.length; i += 2) g.lineTo(path[i], path[i + 1]);
    g.stroke(); g.setLineDash([]);
    const ex = path[path.length - 2], ey = path[path.length - 1];
    g.strokeStyle = 'rgba(37,36,54,.6)'; g.lineWidth = 2.2;
    if (landed) { g.beginPath(); g.arc(ex, ey, 5, 0, TAU); g.stroke(); }
    else { g.beginPath(); g.moveTo(ex - 5, ey - 5); g.lineTo(ex + 5, ey + 5); g.moveTo(ex + 5, ey - 5); g.lineTo(ex - 5, ey + 5); g.stroke(); }
    g.restore();
  }
  // A paper hand that shows the pull, until the first leap. (x, y) is the fingertip.
  function drawHand(g, x, y, ang, press) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(1.1, 1.1);
    g.fillStyle = '#fff6df'; g.strokeStyle = INK; g.lineWidth = 2; g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-4, 0); g.quadraticCurveTo(-4, -4, 0, -4); g.quadraticCurveTo(4, -4, 4, 0);
    g.lineTo(4, 14); g.quadraticCurveTo(14, 12, 15, 20); g.lineTo(15, 30); g.quadraticCurveTo(14, 40, 4, 41);
    g.lineTo(-6, 41); g.quadraticCurveTo(-13, 40, -13, 32); g.lineTo(-13, 20); g.quadraticCurveTo(-12, 15, -4, 16);
    g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(4, 22); g.lineTo(10, 22); g.moveTo(4, 30); g.lineTo(11, 30); g.stroke();
    g.restore();
    if (press > 0) { g.globalAlpha = 0.6 * press; g.strokeStyle = CREAM; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 12 + 10 * (1 - press), 0, TAU); g.stroke(); g.globalAlpha = 1; }
  }
  function drawParticles(g, parts) {
    for (const q of parts) {
      g.save(); g.globalAlpha = Math.max(0, Math.min(1, q.life / q.max * 1.6));
      g.translate(q.x, q.y); g.rotate(q.r);
      if (q.kind === 'star') star4(g, 0, 0, q.s, q.c);
      else if (q.kind === 'ring') { g.strokeStyle = q.c; g.lineWidth = 2.4 * (q.life / q.max); g.beginPath(); g.arc(0, 0, q.s, 0, TAU); g.stroke(); }
      else { g.fillStyle = q.c; g.fillRect(-q.s, -q.s * 0.6, q.s * 2, q.s * 1.2); }
      g.restore();
    }
  }

  /* ---------------- the end card picture ---------------- */
  function drawEndArt(c, t, stars) {
    const g = c.getContext('2d'), w = c.width, h = c.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#ffe9b0'); sky.addColorStop(1, '#f1b877');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    disc(g, w * 0.78, h * 0.78, 70, 'rgba(255,248,214,.9)');
    g.strokeStyle = 'rgba(255,248,214,.85)'; g.lineWidth = 3;
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + t * 0.1; g.beginPath(); g.moveTo(w * 0.78 + Math.cos(a) * 80, h * 0.78 + Math.sin(a) * 80); g.lineTo(w * 0.78 + Math.cos(a) * 96, h * 0.78 + Math.sin(a) * 96); g.stroke(); }
    town(g, -10, w + 10, h - 30, 1.6, 'rgba(150,100,90,.45)', null, 11);
    town(g, -10, w + 10, h - 6, 2.0, '#5a4048', '#ffe6a0', 23);
    // the belfry
    g.fillStyle = INK;
    g.fillRect(70, 70, 120, h); g.beginPath(); g.moveTo(58, 72); g.lineTo(130, 14); g.lineTo(202, 72); g.closePath(); g.fill();
    g.fillStyle = '#ffe6a0'; g.beginPath(); g.moveTo(92, 160); g.lineTo(92, 108); g.quadraticCurveTo(130, 78, 168, 108); g.lineTo(168, 160); g.closePath(); g.fill();
    const sw = Math.sin(t * 5) * 0.32 * Math.max(0.25, Math.exp(-t * 0.25));
    g.save(); g.translate(130, 92); g.rotate(sw); g.scale(1.25, 1.25);
    g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.quadraticCurveTo(16, 2, 17, 16); g.quadraticCurveTo(18, 30, 26, 38); g.lineTo(-26, 38); g.quadraticCurveTo(-18, 30, -17, 16); g.quadraticCurveTo(-16, 2, -6, 0); g.closePath(); g.fill(); g.stroke();
    disc(g, Math.sin(-sw * 1.6) * 6, 41, 5, INK);
    g.restore();
    // Wick on the sill, scarf flying
    drawWick(g, 230, 160, { face: -1, sx: 2.1, sy: 2.1 });
    // ringing arcs
    g.strokeStyle = 'rgba(37,36,54,.5)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const r = 60 + k * 18 + (t * 30) % 18; g.globalAlpha = 0.6 - k * 0.18; g.beginPath(); g.arc(130, 120, r, -2.4, -1.9); g.stroke(); g.beginPath(); g.arc(130, 120, r, -1.25, -0.75); g.stroke(); }
    g.globalAlpha = 1;
    for (let i = 0; i < stars; i++) star4(g, 300 + (i % 5) * 56, 46 + Math.floor(i / 5) * 46 + Math.sin(t * 3 + i) * 3, 15, '#fff7d6');
  }

  /* The floor's result, pinned up like a paper notice. */
  function star5(g, x, y, r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.46 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath();
  }
  function drawPlaque(g, idx, res, shown, t) {
    const cx = 200, cy = 330, w = 250, h = 132, k = Math.min(1, t / 0.22), s = 0.85 + 0.15 * (1 - Math.pow(1 - k, 3));
    g.save(); g.translate(cx, cy); g.scale(s, s); g.globalAlpha = k;
    g.fillStyle = 'rgba(37,36,54,.3)'; g.fillRect(-w / 2 + 5, -h / 2 + 7, w, h);
    g.fillStyle = '#ffeec4'; g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
    disc(g, -w / 2 + 14, -h / 2 + 14, 4, GOLD); disc(g, w / 2 - 14, -h / 2 + 14, 4, GOLD);
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = "800 20px 'Baloo 2', system-ui, sans-serif";
    g.fillText(idx === 2 ? 'The morning bell!' : 'Floor ' + (idx + 1) + ' rung!', 0, -h / 2 + 25);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 62, y = 2;
      if (i >= shown) { star5(g, x, y, 22); g.strokeStyle = 'rgba(37,36,54,.25)'; g.lineWidth = 2.5; g.stroke(); continue; }
      const got = i < res.stars;
      star5(g, x, y, 24);
      if (got) { g.fillStyle = '#f7c548'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; star5(g, x - 5, y - 6, 6); g.fill(); }
      else { g.strokeStyle = 'rgba(37,36,54,.55)'; g.lineWidth = 2.5; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]); }
    }
    g.font = "800 17px 'Nunito', system-ui, sans-serif"; g.fillStyle = '#5b3d33';
    g.fillText(res.hops + (res.hops === 1 ? ' leap' : ' leaps') + (res.hops > res.par ? '  ·  fewest ' + res.par : '  ·  the fewest!'), 0, h / 2 - 24);
    g.restore();
  }

  BH.art = {
    PAL: PAL, INK: INK, CREAM: CREAM, GOLD: GOLD, RED: RED,
    makeView: makeView, stageTransform: stageTransform, bakeFloor: bakeFloor,
    drawWick: drawWick, drawBell: drawBell, drawSwing: drawSwing, drawAwning: drawAwning,
    drawPennant: drawPennant, drawLeaf: drawLeaf, drawBand: drawBand, drawPreview: drawPreview,
    drawGhost: drawGhost, drawHand: drawHand, drawParticles: drawParticles, drawEndArt: drawEndArt, star4: star4, drawPlaque: drawPlaque
  };
})(typeof window !== 'undefined' ? window : globalThis);
