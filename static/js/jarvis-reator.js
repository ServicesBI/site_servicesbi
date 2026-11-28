/* Reator do Jarvis na página /jarvis/ (tema escuro).
   Mesmo desenho do public/js/core.js do Jarvis 3.0, sem microfone:
   no site ele fica sempre "online", com uma respiração suave no lugar do nível do áudio. */
(function () {
  const canvas = document.getElementById('jv-reator-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cur = { hue: 195, energy: 0.6, speed: 0.7 };
  let w = 0, h = 0, t = 0, last = performance.now();
  const dust = Array.from({ length: 140 }, () => ({ a: Math.random() * Math.PI * 2, r: 0.55 + Math.random() * 0.5, s: 0.2 + Math.random() * 0.8, z: Math.random() }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const hsl = (a, l = 60, s = 100) => `hsla(${cur.hue}, ${s}%, ${l}%, ${a})`;
  function arcSegments(r, width, alpha, segments, gap, rot, light = 62) {
    ctx.lineWidth = width; ctx.strokeStyle = hsl(alpha, light);
    const step = (Math.PI * 2) / segments;
    for (let i = 0; i < segments; i++) { ctx.beginPath(); ctx.arc(0, 0, r, rot + i * step, rot + (i + 1) * step - gap); ctx.stroke(); }
  }
  function dotted(r, count, size, alpha, rot) {
    ctx.fillStyle = hsl(alpha, 70);
    for (let i = 0; i < count; i++) { const a = rot + (i / count) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, size, 0, Math.PI * 2); ctx.fill(); }
  }
  function ticks(r, count, len, alpha, rot) {
    ctx.strokeStyle = hsl(alpha, 70); ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const a = rot + (i / count) * Math.PI * 2, l = i % 6 === 0 ? len * 2.2 : len;
      ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * (r + l), Math.sin(a) * (r + l));
    }
    ctx.stroke();
  }
  function membrane(r, amp, phase, alpha, lobes, width) {
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      const k = Math.sin(a * lobes + phase) * 0.55 + Math.sin(a * (lobes + 3) - phase * 1.4) * 0.3 + Math.sin(a * 2 + phase * 0.5) * 0.15;
      const rr = r + k * amp, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.strokeStyle = hsl(alpha, 66); ctx.lineWidth = width; ctx.stroke();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!w || canvas.offsetParent === null) return; // escondido (tema claro): não desenha
    t += dt * (reduced ? 0 : cur.speed);
    const level = reduced ? 0.2 : 0.2 + Math.sin(now / 1300) * 0.12;

    ctx.clearRect(0, 0, w, h);
    const R = Math.max(70, Math.min(w, h) * 0.44);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.globalCompositeOperation = 'lighter';

    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.15);
    halo.addColorStop(0, hsl(0.55 + level * 0.3, 75)); halo.addColorStop(0.2, hsl(0.3, 62));
    halo.addColorStop(0.6, hsl(0.12, 52)); halo.addColorStop(0.85, hsl(0.05, 50)); halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 1.15, 0, Math.PI * 2); ctx.fill();

    const amp = R * (0.05 + cur.energy * 0.05 + level * 0.14);
    ctx.shadowColor = hsl(0.9, 60); ctx.shadowBlur = 18;
    for (let i = 0; i < 12; i++) membrane(R * (0.84 + i * 0.014), amp * (1 - i * 0.04), t * (0.9 + i * 0.1) + i * 0.6, 0.2 + (i % 3) * 0.1, 4 + (i % 4), i % 4 === 0 ? 2.4 : 1.1);
    ctx.shadowBlur = 0;

    dust.forEach((p) => { const a = p.a + t * 0.15 * p.s, rr = R * p.r; ctx.fillStyle = hsl(0.25 + p.z * 0.45, 75); ctx.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, 1.4, 1.4); });

    ticks(R * 0.78, 144, 4, 0.45, -t * 0.06);
    dotted(R * 0.72, 90, 1.1, 0.7, t * 0.1);
    ctx.shadowColor = hsl(1, 60); ctx.shadowBlur = 10; arcSegments(R * 0.66, 4, 0.95, 4, 0.55, t * 0.5, 66); ctx.shadowBlur = 0;
    arcSegments(R * 0.6, 1.3, 0.55, 60, 0.05, -t * 0.25);
    ctx.shadowColor = hsl(1, 60); ctx.shadowBlur = 12; arcSegments(R * 0.52, 7, 0.65 + level * 0.3, 3, 1.0, -t * 0.8, 60); ctx.shadowBlur = 0;
    dotted(R * 0.45, 48, 1.4, 0.8, -t * 0.3);
    arcSegments(R * 0.38, 2.5, 0.85, 8, 0.3, t * 1.1, 70);

    const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.3);
    flare.addColorStop(0, `rgba(255,255,255,${0.75 + level * 0.25})`); flare.addColorStop(0.15, hsl(0.7, 75)); flare.addColorStop(1, 'transparent');
    ctx.fillStyle = flare; ctx.beginPath(); ctx.arc(0, 0, R * 0.3, 0, Math.PI * 2); ctx.fill();
    const beam = (len, thick, alpha, vertical) => {
      const g = vertical ? ctx.createLinearGradient(0, -len, 0, len) : ctx.createLinearGradient(-len, 0, len, 0);
      g.addColorStop(0, 'transparent'); g.addColorStop(0.5, hsl(alpha, 85)); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      vertical ? ctx.fillRect(-thick / 2, -len, thick, len * 2) : ctx.fillRect(-len, -thick / 2, len * 2, thick);
    };
    beam(R * 1.05, 1.5, 0.55, true); beam(R * 1.05, 1.5, 0.55, false); beam(R * 0.5, 5, 0.25 + level * 0.3, false);
    ctx.restore();
  }
  requestAnimationFrame(frame);
})();
