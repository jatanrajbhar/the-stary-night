import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  opacity: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  layer: number;
  hue: number; // subtle color tint
}

interface ShootingStar {
  x: number;
  y: number;
  len: number;
  speed: number;
  opacity: number;
  angle: number;
  life: number;
  maxLife: number;
}

interface Nebula {
  x: number;
  y: number;
  rx: number;
  ry: number;
  hue: number;
  alpha: number;
  driftX: number;
  driftY: number;
}

const PARALLAX_SPEEDS = [0.015, 0.045, 0.1];

export default function StarryBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollY = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let stars: Star[] = [];
    let shootingStars: ShootingStar[] = [];
    let nebulae: Nebula[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
      initNebulae();
    };

    const initStars = () => {
      stars = Array.from({ length: 420 }, () => {
        const layer = Math.random() < 0.5 ? 0 : Math.random() < 0.6 ? 1 : 2;
        // Mostly white, occasionally tinted blue/purple/yellow
        const hueRoll = Math.random();
        const hue = hueRoll < 0.7 ? 0 : hueRoll < 0.85 ? 220 : hueRoll < 0.95 ? 280 : 45;
        return {
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: layer === 0
            ? Math.random() * 0.9 + 0.2
            : layer === 1
            ? Math.random() * 1.3 + 0.4
            : Math.random() * 2.0 + 0.7,
          opacity: layer === 0
            ? Math.random() * 0.45 + 0.15
            : layer === 1
            ? Math.random() * 0.65 + 0.2
            : Math.random() * 0.85 + 0.15,
          twinkleSpeed: Math.random() * 0.025 + 0.005,
          twinkleOffset: Math.random() * Math.PI * 2,
          layer,
          hue,
        };
      });
    };

    const initNebulae = () => {
      nebulae = Array.from({ length: 6 }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 1.4 - canvas.height * 0.2,
        rx: canvas.width * (0.18 + Math.random() * 0.22),
        ry: canvas.height * (0.12 + Math.random() * 0.16),
        hue: [220, 260, 200, 280, 190, 240][i],
        alpha: 0.025 + Math.random() * 0.035,
        driftX: (Math.random() - 0.5) * 0.06,
        driftY: (Math.random() - 0.5) * 0.04,
      }));
    };

    const spawnShootingStar = () => {
      shootingStars.push({
        x: Math.random() * canvas.width * 0.8,
        y: Math.random() * canvas.height * 0.45,
        len: Math.random() * 100 + 50,
        speed: Math.random() * 10 + 7,
        opacity: 1,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.35,
        life: 0,
        maxLife: Math.random() * 45 + 30,
      });
    };

    const onScroll = () => {
      scrollY.current = window.scrollY;
    };

    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // ── Deep sky gradient ──────────────────────────────────────────────
      const skyGrad = ctx.createRadialGradient(
        canvas.width * 0.5, 0,
        0,
        canvas.width * 0.5, canvas.height * 0.6,
        canvas.width * 0.9,
      );
      skyGrad.addColorStop(0, 'hsl(225 35% 9%)');
      skyGrad.addColorStop(0.5, 'hsl(222 20% 5%)');
      skyGrad.addColorStop(1, 'hsl(220 14% 3%)');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // ── Nebula clouds ──────────────────────────────────────────────────
      for (const n of nebulae) {
        n.x += n.driftX;
        n.y += n.driftY;
        // Soft wrap
        if (n.x < -n.rx) n.x = canvas.width + n.rx;
        if (n.x > canvas.width + n.rx) n.x = -n.rx;
        if (n.y < -n.ry) n.y = canvas.height + n.ry;
        if (n.y > canvas.height + n.ry) n.y = -n.ry;

        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, Math.max(n.rx, n.ry));
        grad.addColorStop(0, `hsla(${n.hue}, 70%, 55%, ${n.alpha})`);
        grad.addColorStop(0.5, `hsla(${n.hue}, 60%, 45%, ${n.alpha * 0.5})`);
        grad.addColorStop(1, `hsla(${n.hue}, 50%, 35%, 0)`);

        ctx.save();
        ctx.scale(1, n.ry / n.rx);
        ctx.beginPath();
        ctx.arc(n.x, n.y * (n.rx / n.ry), n.rx, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }

      // ── Stars with parallax ────────────────────────────────────────────
      const sy = scrollY.current;
      for (const s of stars) {
        const flicker = Math.sin(frame * s.twinkleSpeed + s.twinkleOffset) * 0.35 + 0.65;
        const offsetY = -(sy * PARALLAX_SPEEDS[s.layer]) % canvas.height;
        let drawY = (s.y + offsetY) % canvas.height;
        if (drawY < 0) drawY += canvas.height;

        const alpha = s.opacity * flicker;

        if (s.hue === 0) {
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        } else {
          ctx.fillStyle = `hsla(${s.hue}, 80%, 85%, ${alpha})`;
        }

        // Larger stars get a soft glow
        if (s.r > 1.4) {
          const glow = ctx.createRadialGradient(s.x, drawY, 0, s.x, drawY, s.r * 3.5);
          glow.addColorStop(0, `hsla(${s.hue || 0}, 60%, 95%, ${alpha * 0.5})`);
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.beginPath();
          ctx.arc(s.x, drawY, s.r * 3.5, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(s.x, drawY, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.hue === 0
          ? `rgba(255, 255, 255, ${alpha})`
          : `hsla(${s.hue}, 80%, 88%, ${alpha})`;
        ctx.fill();
      }

      // ── Shooting stars ─────────────────────────────────────────────────
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += Math.cos(ss.angle) * ss.speed;
        ss.y += Math.sin(ss.angle) * ss.speed;
        ss.life++;
        ss.opacity = 1 - ss.life / ss.maxLife;

        if (ss.life >= ss.maxLife) {
          shootingStars.splice(i, 1);
          continue;
        }

        const tailX = ss.x - Math.cos(ss.angle) * ss.len;
        const tailY = ss.y - Math.sin(ss.angle) * ss.len;
        const grad = ctx.createLinearGradient(tailX, tailY, ss.x, ss.y);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.6, `rgba(200, 220, 255, ${ss.opacity * 0.4})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${ss.opacity})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(ss.x, ss.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Bright tip
        ctx.beginPath();
        ctx.arc(ss.x, ss.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${ss.opacity})`;
        ctx.fill();
      }

      if (Math.random() < 0.018) spawnShootingStar();

      frame++;
      animationId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
