import { useEffect, useRef } from 'react';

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

export default function SpaceVisitors() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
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

    const comets: Comet[] = [];
    const ufos: UFO[] = [];
    let rafId: number;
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

      const speed = 18 + Math.random() * 22;
      const dist = Math.sqrt(W * W + H * H) * (0.25 + Math.random() * 0.45);
      comets.push({
        id: nextId(), x, y, angle, speed,
        tailLen: 70 + Math.random() * 130,
        hue: [195, 210, 220, 45, 280][Math.floor(Math.random() * 5)],
        size: 3 + Math.random() * 3,
        frame: 0,
        maxFrames: Math.ceil(dist / speed),
      });
    };

    const spawnUFO = () => {
      const W = canvas.width, H = canvas.height;
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const size = 0.85 + Math.random() * 0.55;
      const speed = 3.5 + Math.random() * 4;
      const halfW = 72 * size;
      ufos.push({
        id: nextId(),
        x: dir === 1 ? -halfW : W + halfW,
        baseY: H * (0.1 + Math.random() * 0.52),
        dir, speed, size,
        frame: 0,
        maxFrames: Math.ceil((W + halfW * 2) / speed),
        bobPhase: Math.random() * Math.PI * 2,
        lightTick: 0,
      });
    };

    const scheduleComet = () => {
      cometTimer = setTimeout(() => {
        spawnComet();
        scheduleComet();
      }, 2500 + Math.random() * 5000);
    };

    const scheduleUFO = () => {
      ufoTimer = setTimeout(() => {
        spawnUFO();
        scheduleUFO();
      }, 10000 + Math.random() * 14000);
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
      ctx.globalAlpha = alpha;

      // Tapered tail (triangle filled with linear gradient)
      const tailGrad = ctx.createLinearGradient(tx, ty, hx, hy);
      tailGrad.addColorStop(0, `hsla(${c.hue},100%,80%,0)`);
      tailGrad.addColorStop(0.55, `hsla(${c.hue},100%,80%,0.18)`);
      tailGrad.addColorStop(1, `hsla(${c.hue},100%,86%,0.8)`);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(hx + px * hw, hy + py * hw);
      ctx.lineTo(hx - px * hw, hy - py * hw);
      ctx.closePath();
      ctx.fillStyle = tailGrad;
      ctx.fill();

      // Head glow
      const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, c.size * 5.5);
      glow.addColorStop(0, `hsla(${c.hue},100%,92%,0.72)`);
      glow.addColorStop(0.3, `hsla(${c.hue},100%,75%,0.26)`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(hx, hy, c.size * 5.5, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // Nucleus
      ctx.beginPath();
      ctx.arc(hx, hy, c.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${c.hue},70%,96%)`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx, hy, c.size * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();

      ctx.restore();
    };

    const drawUFO = (u: UFO) => {
      const t = u.frame / u.maxFrames;
      const alpha = t < 0.06 ? t / 0.06 : t > 0.9 ? (1 - t) / 0.1 : 1;
      const s = u.size;
      const cx = u.x;
      const cy = u.baseY + Math.sin(u.bobPhase) * (10 * s);
      const bW = 68 * s, bH = 7.5 * s;
      const dW = 18 * s, dH = 11 * s;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Tractor beam (green cone below)
      const beamLen = 58 * s;
      const beamGrad = ctx.createLinearGradient(cx, cy + bH, cx, cy + bH + beamLen);
      beamGrad.addColorStop(0, 'hsla(120,100%,60%,0.16)');
      beamGrad.addColorStop(1, 'hsla(120,100%,60%,0)');
      ctx.beginPath();
      ctx.moveTo(cx - bW * 0.34, cy + bH);
      ctx.lineTo(cx + bW * 0.34, cy + bH);
      ctx.lineTo(cx + bW * 0.72, cy + bH + beamLen);
      ctx.lineTo(cx - bW * 0.72, cy + bH + beamLen);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();

      // Outer ambient glow
      const og = ctx.createRadialGradient(cx, cy, 0, cx, cy, bW * 0.95);
      og.addColorStop(0, 'hsla(210,100%,60%,0.07)');
      og.addColorStop(1, 'hsla(210,100%,60%,0)');
      ctx.beginPath();
      ctx.ellipse(cx, cy, bW * 0.95, bH * 2.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = og;
      ctx.fill();

      // Drop shadow
      ctx.beginPath();
      ctx.ellipse(cx, cy + bH * 0.5, bW * 0.88, bH * 0.52, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'hsla(215,30%,5%,0.32)';
      ctx.fill();

      // Body disc
      ctx.beginPath();
      ctx.ellipse(cx, cy, bW, bH, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'hsl(215,22%,28%)';
      ctx.fill();
      ctx.strokeStyle = 'hsla(210,80%,58%,0.6)';
      ctx.lineWidth = 1.5 * s;
      ctx.stroke();

      // Glow ring on underside
      ctx.beginPath();
      ctx.ellipse(cx, cy + bH * 0.52, bW * 0.7, bH * 0.52, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'hsla(210,100%,65%,0.44)';
      ctx.lineWidth = 2 * s;
      ctx.stroke();

      // Dome
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy - bH * 0.22, dW, dH, 0, Math.PI, Math.PI * 2);
      ctx.fillStyle = 'hsla(205,75%,68%,0.62)';
      ctx.fill();
      ctx.strokeStyle = 'hsla(210,100%,82%,0.28)';
      ctx.lineWidth = 0.8 * s;
      ctx.stroke();
      // Dome shine
      ctx.beginPath();
      ctx.ellipse(cx - dW * 0.2, cy - bH * 0.4, dW * 0.26, dH * 0.29, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.17)';
      ctx.fill();
      ctx.restore();

      // Blinking lights
      u.lightTick += 0.07;
      const lights: [number, number, number][] = [
        [0,   100, 65],
        [45,  100, 65],
        [120, 100, 55],
        [200, 100, 65],
        [280, 100, 70],
      ];
      const positions = [-0.58, -0.29, 0, 0.29, 0.58];
      for (let i = 0; i < 5; i++) {
        const lx = cx + bW * positions[i];
        const ly = cy + bH * 0.08;
        const lr = 2.4 * s;
        const blink = Math.sin(u.lightTick + i * 1.26) * 0.5 + 0.5;
        const [h, sat, l] = lights[i];

        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${h},${sat}%,${l}%,${0.3 + blink * 0.7})`;
        ctx.fill();

        if (blink > 0.6) {
          const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr * 3.5);
          lg.addColorStop(0, `hsla(${h},${sat}%,${l}%,${blink * 0.5})`);
          lg.addColorStop(1, `hsla(${h},${sat}%,${l}%,0)`);
          ctx.beginPath();
          ctx.arc(lx, ly, lr * 3.5, 0, Math.PI * 2);
          ctx.fillStyle = lg;
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = comets.length - 1; i >= 0; i--) {
        const c = comets[i];
        c.x += Math.cos(c.angle) * c.speed;
        c.y += Math.sin(c.angle) * c.speed;
        c.frame++;
        if (c.frame >= c.maxFrames) { comets.splice(i, 1); continue; }
        drawComet(c);
      }

      for (let i = ufos.length - 1; i >= 0; i--) {
        const u = ufos[i];
        u.x += u.dir * u.speed;
        u.bobPhase += 0.025;
        u.frame++;
        if (u.frame >= u.maxFrames) { ufos.splice(i, 1); continue; }
        drawUFO(u);
      }

      rafId = requestAnimationFrame(animate);
    };

    // Spawn first comet shortly after load, then keep scheduling
    cometTimer = setTimeout(() => {
      spawnComet();
      scheduleComet();
    }, 1200);

    // First UFO after 5–10 s, then keep scheduling
    ufoTimer = setTimeout(() => {
      spawnUFO();
      scheduleUFO();
    }, 5000 + Math.random() * 5000);

    animate();

    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(resizeTimer);
      cancelAnimationFrame(rafId);
      clearTimeout(cometTimer);
      clearTimeout(ufoTimer);
    };
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 8, pointerEvents: 'none', transform: 'translateZ(0)', willChange: 'transform' }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }} />
    </div>
  );
}
