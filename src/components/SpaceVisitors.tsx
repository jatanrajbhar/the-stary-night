import { useEffect, useRef } from 'react';
import { skyStrength } from '@/lib/sky';

let uid = 0;
const nextId = () => ++uid;

interface Comet {
  id: number;
  x: number; y: number;
  angle: number; speed: number;
  tailLen: number; hue: number; size: number;
  frame: number; maxFrames: number;
}

interface UFO {
  id: number;
  x: number; baseY: number;
  dir: 1 | -1; speed: number; size: number;
  frame: number; maxFrames: number;
  bobPhase: number; lightTick: number;
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * An occasional shooting star and UFO. They only visit where the sky is the
 * subject (hero and contact), and fade out if the visitor scrolls on to read.
 */
export default function SpaceVisitors() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = canvas.clientHeight;
    };
    resize();

    let lastWidth = window.innerWidth;
    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth !== lastWidth) {
          lastWidth = window.innerWidth;
          resize();
        }
      }, 150);
    };
    window.addEventListener('resize', onResize);

    // Same saucer as the one on the Send button (SendButton.tsx)
    const UFO_SHAPES = {
      beam: new Path2D('M42 44H78L100 112H20Z'),
      hull: new Path2D('M3 32A57 13 0 1 0 117 32A57 13 0 1 0 3 32Z'),
      dome: new Path2D('M38 27C38 8 82 8 82 27Z'),
      shine: new Path2D('M46 22C47 15 52 13 57 12'),
      rim: new Path2D('M3 32C3 25 28 19 60 19S117 25 117 32C104 27 84 25 60 25S16 27 3 32Z'),
      hatch: new Path2D('M36 42A24 4 0 1 0 84 42A24 4 0 1 0 36 42Z'),
    };
    const UFO_LIGHTS = [[16, 31], [38, 33], [60, 34], [82, 33], [104, 31]];

    const comets: Comet[] = [];
    const ufos: UFO[] = [];
    let rafId = 0;
    let lastTime = 0;
    let cometTimer: ReturnType<typeof setTimeout>;
    let ufoTimer: ReturnType<typeof setTimeout>;

    const spawnComet = () => {
      const W = canvas.width, H = canvas.height;
      const roll = Math.random();
      let x: number, y: number, angle: number;

      if (roll < 0.4) {
        // Top edge → diagonal down
        x = W * (0.1 + Math.random() * 0.8);
        y = -8;
        angle = Math.PI * (0.25 + Math.random() * 0.5);
      } else if (roll < 0.7) {
        // Left edge → rightward
        x = -8;
        y = H * Math.random() * 0.65;
        angle = (Math.random() - 0.5) * 0.7;
      } else {
        // Right edge → leftward
        x = W + 8;
        y = H * Math.random() * 0.65;
        angle = Math.PI + (Math.random() - 0.5) * 0.7;
      }

      const speed = between(11, 17);
      const dist = Math.sqrt(W * W + H * H) * (0.25 + Math.random() * 0.45);
      comets.push({
        id: nextId(), x, y, angle, speed,
        tailLen: between(110, 190),
        hue: between(42, 50),
        size: between(1.6, 2.6),
        frame: 0,
        maxFrames: Math.ceil(dist / speed),
      });
    };

    const spawnUFO = () => {
      const W = canvas.width, H = canvas.height;
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const size = between(0.95, 1.15) * (W < 640 ? 0.62 : 1);
      const halfW = 60 * size;
      // Cross any screen in 9 to 12 seconds, at 60 frames a second
      const speed = (W + halfW * 2) / (between(9, 12) * 60);
      ufos.push({
        id: nextId(),
        x: dir === 1 ? -halfW : W + halfW,
        baseY: H * between(0.12, 0.3),
        dir, speed, size,
        frame: 0,
        maxFrames: Math.ceil((W + halfW * 2) / speed),
        bobPhase: Math.random() * Math.PI * 2,
        lightTick: 0,
      });
    };

    /** Spawns now if open sky is on screen, and returns the wait until the next try. */
    const visit = (spawn: () => void, rest: number) => {
      if (document.hidden || skyStrength() < 0.5) return 1500;
      spawn();
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
      return rest;
    };

    const scheduleComet = (wait: number) => {
      cometTimer = setTimeout(() => scheduleComet(visit(spawnComet, between(15000, 25000))), wait);
    };

    const scheduleUFO = (wait: number) => {
      ufoTimer = setTimeout(() => scheduleUFO(visit(spawnUFO, between(50000, 70000))), wait);
    };

    const drawComet = (c: Comet) => {
      const t = c.frame / c.maxFrames;
      const alpha = t < 0.1 ? t / 0.1 : t > 0.78 ? (1 - t) / 0.22 : 1;

      const cos = Math.cos(c.angle), sin = Math.sin(c.angle);
      const px = -sin, py = cos;
      const hx = c.x, hy = c.y;
      const tx = hx - cos * c.tailLen, ty = hy - sin * c.tailLen;
      const hw = c.size * 1.4;

      ctx.save();
      ctx.globalAlpha = alpha * 0.8;

      // Tail: one tapered, slightly bowed brushstroke
      const bow = c.tailLen * 0.05;
      const mx = (tx + hx) / 2 + px * bow, my = (ty + hy) / 2 + py * bow;
      const tailGrad = ctx.createLinearGradient(tx, ty, hx, hy);
      tailGrad.addColorStop(0, `hsla(${c.hue},70%,78%,0)`);
      tailGrad.addColorStop(0.6, `hsla(${c.hue},75%,76%,0.3)`);
      tailGrad.addColorStop(1, `hsla(${c.hue},85%,84%,0.85)`);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(mx + px * hw, my + py * hw, hx + px * hw, hy + py * hw);
      ctx.arc(hx, hy, hw, c.angle + Math.PI / 2, c.angle - Math.PI / 2, true);
      ctx.quadraticCurveTo(mx - px * hw * 0.4, my - py * hw * 0.4, tx, ty);
      ctx.fillStyle = tailGrad;
      ctx.fill();

      // Soft halo, like the painted stars
      const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, c.size * 5);
      glow.addColorStop(0, `hsla(${c.hue},90%,82%,0.4)`);
      glow.addColorStop(1, `hsla(${c.hue},90%,70%,0)`);
      ctx.beginPath();
      ctx.arc(hx, hy, c.size * 5, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      ctx.restore();
    };

    const drawUFO = (u: UFO) => {
      const t = u.frame / u.maxFrames;
      ctx.save();
      ctx.globalAlpha = t < 0.06 ? t / 0.06 : t > 0.94 ? (1 - t) / 0.06 : 1;
      ctx.translate(u.x, u.baseY + Math.sin(u.bobPhase) * 10 * u.size);
      ctx.rotate(u.dir * 0.06 + Math.sin(u.bobPhase * 0.7) * 0.04);
      ctx.scale(u.size, u.size);
      ctx.translate(-60, -32); // the paths are drawn in a 120 x 56 box

      const beam = ctx.createLinearGradient(0, 44, 0, 112);
      beam.addColorStop(0, 'hsla(47,100%,80%,0.5)');
      beam.addColorStop(1, 'hsla(47,100%,75%,0)');
      ctx.fillStyle = beam;
      ctx.fill(UFO_SHAPES.beam);

      // A little night behind it, so it reads against bright paint
      ctx.shadowColor = 'hsla(226,57%,9%,0.9)';
      ctx.shadowBlur = 14 * u.size;
      ctx.fillStyle = '#3c4f86';
      ctx.fill(UFO_SHAPES.hull);
      ctx.shadowBlur = 0;

      ctx.fillStyle = 'hsl(205,60%,66%)';
      ctx.fill(UFO_SHAPES.dome);
      ctx.strokeStyle = 'hsl(205,90%,90%)';
      ctx.lineWidth = 1.2;
      ctx.stroke(UFO_SHAPES.dome);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.stroke(UFO_SHAPES.shine);
      ctx.fillStyle = '#8ea6d8';
      ctx.fill(UFO_SHAPES.rim);
      ctx.fillStyle = 'hsl(45,90%,61%)';
      ctx.fill(UFO_SHAPES.hatch);

      const alpha = ctx.globalAlpha;
      UFO_LIGHTS.forEach(([x, y], i) => {
        ctx.globalAlpha = alpha * (0.65 + 0.35 * Math.sin(u.lightTick + i * 1.26));
        ctx.fillStyle = i % 2 ? 'hsl(14,95%,68%)' : 'hsl(47,100%,78%)';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    };

    const animate = (now: number) => {
      // Speeds are per 60fps frame; scale them so fast screens don't rush
      const step = Math.min(3, (now - lastTime) / 16.67);
      lastTime = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.opacity = String(Math.min(1, skyStrength() * 1.5));

      for (let i = comets.length - 1; i >= 0; i--) {
        const c = comets[i];
        c.x += Math.cos(c.angle) * c.speed * step;
        c.y += Math.sin(c.angle) * c.speed * step;
        c.frame += step;
        if (c.frame >= c.maxFrames) { comets.splice(i, 1); continue; }
        drawComet(c);
      }

      for (let i = ufos.length - 1; i >= 0; i--) {
        const u = ufos[i];
        u.x += u.dir * u.speed * step;
        u.bobPhase += 0.025 * step;
        u.lightTick += 0.07 * step;
        u.frame += step;
        if (u.frame >= u.maxFrames) { ufos.splice(i, 1); continue; }
        drawUFO(u);
      }

      // Nothing in the sky: stop drawing until the next visit
      rafId = comets.length || ufos.length ? requestAnimationFrame(animate) : 0;
    };

    scheduleUFO(between(3000, 5000));
    scheduleComet(between(9000, 14000));

    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(resizeTimer);
      cancelAnimationFrame(rafId);
      clearTimeout(cometTimer);
      clearTimeout(ufoTimer);
    };
  }, []);

  return (
    <div aria-hidden="true" className="sky-layer" style={{ zIndex: 8 }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }} />
    </div>
  );
}
