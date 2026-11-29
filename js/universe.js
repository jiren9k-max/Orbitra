/* =========================================================
   ORBITRA — Particle Universe
   A dependency-free 3D particle system that morphs between
   shapes (galaxy → planet → ringed planet → helix → wave → cube).
   ========================================================= */
(function () {
  const canvas = document.getElementById("universe");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = () => window.innerWidth < 820;

  let W = 0, H = 0, DPR = 1;
  const N = isSmall() ? 1400 : 2600;
  const SHAPES = 6;

  /* ---------- shape generators (unit space) ---------- */
  const rnd = (a = -1, b = 1) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  function galaxy(i) {
    const arms = 3;
    const arm = i % arms;
    const r = Math.pow(Math.random(), 0.55) * 1.35;
    const a = (arm / arms) * Math.PI * 2 + r * 3.4 + gauss() * 0.35 * (1.4 - r);
    return [Math.cos(a) * r, gauss() * 0.08 * (1.5 - r), Math.sin(a) * r];
  }
  function sphere(i) {
    const k = i + 0.5;
    const phi = Math.acos(1 - (2 * k) / N);
    const th = Math.PI * (1 + Math.sqrt(5)) * k;
    const r = i % 9 === 0 ? 1.08 + Math.random() * 0.12 : 1 + rnd(-0.015, 0.015);
    return [Math.cos(th) * Math.sin(phi) * r, Math.cos(phi) * r, Math.sin(th) * Math.sin(phi) * r];
  }
  function ringed(i) {
    if (i % 20 < 11) {
      const p = sphere(i);
      return [p[0] * 0.6, p[1] * 0.6, p[2] * 0.6];
    }
    const a = Math.random() * Math.PI * 2;
    const r = 0.88 + Math.pow(Math.random(), 1.4) * 0.5;
    let x = Math.cos(a) * r, y = gauss() * 0.012, z = Math.sin(a) * r;
    const t = 0.42; // tilt ring
    return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t), z];
  }
  function helix(i) {
    const t = rnd(-1, 1);
    const y = t * 1.25;
    const a = t * Math.PI * 3.2;
    const m = i % 10;
    if (m < 4) return [Math.cos(a) * 0.5 + rnd(-0.02, 0.02), y, Math.sin(a) * 0.5 + rnd(-0.02, 0.02)];
    if (m < 8) return [Math.cos(a + Math.PI) * 0.5 + rnd(-0.02, 0.02), y, Math.sin(a + Math.PI) * 0.5 + rnd(-0.02, 0.02)];
    // rungs
    const ts = Math.round(t * 14) / 14;
    const as = ts * Math.PI * 3.2;
    const f = rnd(-1, 1);
    return [Math.cos(as) * 0.5 * f, ts * 1.25, Math.sin(as) * 0.5 * f];
  }
  function wave(i) {
    const side = Math.ceil(Math.sqrt(N));
    const gx = (i % side) / (side - 1);
    const gz = Math.floor(i / side) / (side - 1);
    const x = (gx - 0.5) * 2.6, z = (gz - 0.5) * 2.6;
    return [x, 0, z];
  }
  function cube(i) {
    const s = 0.72;
    const m = i % 10;
    if (m < 4) {
      // edges
      const e = Math.floor(Math.random() * 12);
      const t = rnd(-s, s);
      const sx = e & 1 ? s : -s, sy = e & 2 ? s : -s;
      if (e < 4) return [t, sx, sy];
      if (e < 8) return [sx, t, sy];
      return [sx, sy, t];
    }
    // inner lattice points
    const g = 5;
    const q = () => (Math.floor(Math.random() * g) / (g - 1) - 0.5) * 2 * s * 0.66;
    return [q() + rnd(-0.01, 0.01), q() + rnd(-0.01, 0.01), q() + rnd(-0.01, 0.01)];
  }

  const gens = [galaxy, sphere, ringed, helix, wave, cube];
  const shapes = gens.map((g) => {
    const arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const p = g(i);
      arr[i * 3] = p[0]; arr[i * 3 + 1] = p[1]; arr[i * 3 + 2] = p[2];
    }
    return arr;
  });

  /* ---------- particle state ---------- */
  const pos = new Float32Array(N * 3);
  const ox = new Float32Array(N), oy = new Float32Array(N);
  const speed = new Float32Array(N);
  const tone = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = rnd(-4, 4); pos[i * 3 + 1] = rnd(-4, 4); pos[i * 3 + 2] = rnd(-4, 4);
    speed[i] = 0.035 + Math.random() * 0.07;
    const r = Math.random();
    tone[i] = r < 0.62 ? 0 : r < 0.86 ? 1 : 2; // violet, magenta, lime
  }

  // precomputed colors: 3 tones × 10 alpha levels
  const TONES = [[167, 139, 250], [232, 121, 249], [200, 255, 77]];
  const palette = TONES.map((c) => Array.from({ length: 10 }, (_, k) => `rgba(${c[0]},${c[1]},${c[2]},${(0.12 + k * 0.095).toFixed(3)})`));

  /* ---------- background stars ---------- */
  const STARS = Array.from({ length: isSmall() ? 90 : 180 }, () => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + 0.2, p: Math.random() * Math.PI * 2, d: Math.random() * 0.6 + 0.2,
  }));

  /* ---------- public state ---------- */
  const state = {
    morph: 0, morphTarget: 0,
    cx: 0.64, cy: 0.42, cxT: 0.64, cyT: 0.42,
    scale: 1, scaleT: 1,
    mx: -9999, my: -9999, nmx: 0, nmy: 0, smx: 0, smy: 0,
    pulse: 0, scroll: 0, running: true, visible: true,
  };

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", (e) => {
    state.mx = e.clientX; state.my = e.clientY;
    state.nmx = (e.clientX / W) * 2 - 1; state.nmy = (e.clientY / H) * 2 - 1;
  });
  document.addEventListener("pointerleave", () => { state.mx = state.my = -9999; });

  const smooth = (t) => t * t * (3 - 2 * t);

  let time = 0, last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (!state.visible) return;
    time += reduced ? dt * 0.2 : dt;

    // frame-rate independent easing (tuned for 60fps)
    const k60 = dt * 60;
    const ease = (r) => 1 - Math.pow(1 - r, k60);
    state.morph += (state.morphTarget - state.morph) * ease(0.06);
    state.cx += (state.cxT - state.cx) * ease(0.05);
    state.cy += (state.cyT - state.cy) * ease(0.05);
    state.scale += (state.scaleT - state.scale) * ease(0.05);
    state.smx += (state.nmx - state.smx) * ease(0.04);
    state.smy += (state.nmy - state.smy) * ease(0.04);
    state.pulse *= Math.pow(0.93, k60);
    const offEase = ease(0.12);

    ctx.clearRect(0, 0, W, H);

    // stars
    for (const s of STARS) {
      const tw = 0.35 + Math.sin(time * 1.5 + s.p) * 0.3;
      const y = ((s.y * H - state.scroll * s.d * 0.15) % H + H) % H;
      ctx.fillStyle = `rgba(255,255,255,${tw * s.d})`;
      ctx.fillRect(s.x * W + state.smx * 8 * s.d, y, s.r, s.r);
    }

    const cx = state.cx * W, cy = state.cy * H;
    const R = Math.min(W, H) * (isSmall() ? 0.36 : 0.31) * state.scale;

    // core glow
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.7);
    g.addColorStop(0, "rgba(139,92,246,0.22)");
    g.addColorStop(0.5, "rgba(139,92,246,0.06)");
    g.addColorStop(1, "rgba(139,92,246,0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);

    // morph indices
    const m = Math.max(0, Math.min(SHAPES - 1, state.morph));
    const a = Math.floor(m), b = Math.min(SHAPES - 1, a + 1);
    const f = smooth(m - a);
    const A = shapes[a], B = shapes[b];
    const waveW = Math.max(0, 1 - Math.abs(m - 4));

    // rotation
    const rotY = time * 0.18 + state.smx * 0.6;
    const rotX = 0.32 + state.smy * 0.35 + (a === 0 && f < 0.5 ? 0.6 * (1 - f * 2) : 0);
    const cyR = Math.cos(rotY), syR = Math.sin(rotY);
    const cxR = Math.cos(rotX), sxR = Math.sin(rotX);
    const fov = 3.2;
    const pulse = 1 + state.pulse;
    const mR = isSmall() ? 70 : 130;

    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      let tx = A[k] + (B[k] - A[k]) * f;
      let ty = A[k + 1] + (B[k + 1] - A[k + 1]) * f;
      let tz = A[k + 2] + (B[k + 2] - A[k + 2]) * f;
      if (waveW > 0) ty += Math.sin(tx * 2.6 + time * 1.6) * Math.cos(tz * 2.4 + time * 1.1) * 0.28 * waveW;

      const sp = 1 - Math.pow(1 - speed[i], k60);
      pos[k] += (tx * pulse - pos[k]) * sp;
      pos[k + 1] += (ty * pulse - pos[k + 1]) * sp;
      pos[k + 2] += (tz * pulse - pos[k + 2]) * sp;

      let x = pos[k], y = pos[k + 1], z = pos[k + 2];
      // rotate Y
      let x1 = x * cyR - z * syR;
      let z1 = x * syR + z * cyR;
      // rotate X
      let y1 = y * cxR - z1 * sxR;
      let z2 = y * sxR + z1 * cxR;

      const persp = fov / (fov + z2);
      let px = cx + x1 * R * persp;
      let py = cy + y1 * R * persp;

      // mouse repulsion (screen space, smoothed)
      const dx = px - state.mx, dy = py - state.my;
      const d2 = dx * dx + dy * dy;
      let tox = 0, toy = 0;
      if (d2 < mR * mR) {
        const d = Math.sqrt(d2) || 1;
        const force = (1 - d / mR) * 46;
        tox = (dx / d) * force; toy = (dy / d) * force;
      }
      ox[i] += (tox - ox[i]) * offEase;
      oy[i] += (toy - oy[i]) * offEase;
      px += ox[i]; py += oy[i];

      const depth = Math.max(0, Math.min(1, (1 - z2) / 2));
      const lvl = Math.min(9, (depth * 9) | 0);
      const size = (0.8 + depth * 1.7) * persp;
      ctx.fillStyle = palette[tone[i]][lvl];
      ctx.fillRect(px, py, size, size);
    }
    ctx.globalCompositeOperation = "source-over";
  }
  requestAnimationFrame(frame);

  window.Universe = {
    setMorph(v) { state.morphTarget = v; },
    setCenter(x, y) { state.cxT = x; state.cyT = y; },
    setScale(s) { state.scaleT = s; },
    setScroll(s) { state.scroll = s; },
    setVisible(v) { state.visible = v; canvas.classList.toggle("is-hidden", !v); },
    pulse(p = 0.35) { state.pulse = p; },
    get isSmall() { return isSmall(); },
  };
})();
