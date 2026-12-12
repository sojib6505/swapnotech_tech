import { useEffect, useRef } from 'react';

// Canvas 2D "warp" environment: warm light bloom, drifting glow orbs and a 3-depth
// starfield that turns into orange/white light trails as `speed` rises.
// The timeline in IntroExperience drives it through stateRef.current:
//   { light, emerge, speed, calm, t }   (no React re-renders per frame)
export default function IntroBackground({ stateRef, reducedMotion }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const small = window.matchMedia('(max-width: 768px)').matches;
    const STAR_COUNT = small ? 120 : 260;
    const ORB_COUNT = small ? 4 : 7;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    const cam = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };

    const spawn = (s, scatter) => {
      s.x = (Math.random() * 2 - 1) * 1.9;
      s.y = (Math.random() * 2 - 1) * 1.9;
      s.z = scatter ? 0.05 + Math.random() * 0.95 : 0.6 + Math.random() * 0.4;
      s.orange = Math.random() < 0.3;
      s.a = 0.35 + Math.random() * 0.65;
      return s;
    };
    const stars = Array.from({ length: STAR_COUNT }, () => spawn({}, true));
    const orbs = Array.from({ length: ORB_COUNT }, (_, i) => ({
      x: Math.random(), y: Math.random(), r: 0.2 + Math.random() * 0.25,
      ph: Math.random() * 6.28, sp: 0.05 + Math.random() * 0.08,
      orange: i % 2 === 0, d: 0.3 + Math.random() * 0.7,
    }));

    const frame = (dt) => {
      const S = stateRef.current;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;

      // Scene 01: a cinematic light gradually appears.
      if (S.light > 0.002) {
        const a = S.light * (1 - S.calm * 0.45);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7);
        g.addColorStop(0, `rgba(255,238,220,${0.16 * a})`);
        g.addColorStop(0.3, `rgba(249,115,22,${0.1 * a})`);
        g.addColorStop(1, 'rgba(5,5,5,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.globalCompositeOperation = 'lighter';

      // Soft glowing orbs (atmosphere + depth).
      const minSide = Math.min(w, h);
      for (const o of orbs) {
        const x = (o.x + Math.sin(S.t * o.sp + o.ph) * 0.06 - cam.x * 0.03 * o.d) * w;
        const y = (o.y + Math.cos(S.t * o.sp * 1.2 + o.ph) * 0.05) * h;
        const r = o.r * minSide * 1.1;
        const c = o.orange ? '249,115,22' : '255,255,255';
        const a = (o.orange ? 0.1 : 0.05) * S.emerge * (1 - S.calm * 0.55);
        if (a < 0.002) continue;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${c},${a})`);
        g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }

      // Starfield / light trails. Near stars (small z) move more with the camera = parallax.
      const f = minSide * 0.5;
      const sp = S.speed;
      ctx.lineCap = 'round';
      for (const s of stars) {
        s.z -= sp * dt;
        if (s.z <= 0.03) { spawn(s, false); continue; }
        const k = f / s.z;
        const sx = cx + (s.x + cam.x * 0.3) * k;
        const sy = cy + (s.y + cam.y * 0.3) * k;
        if (sx < -80 || sx > w + 80 || sy < -80 || sy > h + 80) { spawn(s, false); continue; }
        const pz = s.z + sp * 0.07;
        const pk = f / pz;
        const px = cx + (s.x + cam.x * 0.3) * pk;
        const py = cy + (s.y + cam.y * 0.3) * pk;
        const near = 1 - s.z;
        const alpha = s.a * S.emerge * Math.min(1, near * 2.2 + 0.15) * (1 - S.calm * 0.5);
        if (alpha < 0.01) continue;
        ctx.strokeStyle = s.orange ? `rgba(249,115,22,${alpha})` : `rgba(255,244,232,${alpha})`;
        ctx.lineWidth = 0.6 + near * 1.8;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx + 0.01, sy);
        ctx.stroke();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) frame(0);
    };

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const S = stateRef.current;
      S.t += dt;
      const tx = pointer.x * 0.8 + Math.sin(S.t * 0.23) * 0.35;
      const ty = pointer.y * 0.8 + Math.cos(S.t * 0.19) * 0.25;
      cam.x += (tx - cam.x) * Math.min(1, dt * 2.5);
      cam.y += (ty - cam.y) * Math.min(1, dt * 2.5);
      frame(dt);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      pointer.x = (e.clientX / w - 0.5) * 2;
      pointer.y = (e.clientY / h - 0.5) * 2;
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reducedMotion) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!reducedMotion) {
      window.addEventListener('pointermove', onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [stateRef, reducedMotion]);

  return <canvas ref={canvasRef} className="sti-canvas" aria-hidden="true" />;
}