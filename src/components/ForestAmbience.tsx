import { useEffect, useRef, useState, useCallback, useMemo } from 'react';

// ── Branch depth colours — lighter trunks for visibility ─────────────────────
const BRANCH_COLORS = [
  'hsl(160 56% 22%)',
  'hsl(160 59% 25%)',
  'hsl(160 62% 28%)',
  'hsl(160 65% 31%)',
  'hsl(160 68% 34%)',
  'hsl(160 72% 37%)',
  'hsl(160 76% 40%)',
  'hsl(160 79% 43%)',
];
const BRANCH_WIDTHS   = [9, 6.8, 5.0, 3.6, 2.5, 1.8, 1.2, 0.75];
const BRANCH_OPACITIES = [1, 0.95, 0.90, 0.85, 0.80, 0.76, 0.72, 0.68];

// ── Leaf colours — mix of dark greens + lighter/yellow-green accents ──────────
const LEAF_COLORS = [
  'hsl(160 65% 19%)',
  'hsl(155 60% 17%)',
  'hsl(165 68% 22%)',
  'hsl(148 58% 18%)',
  'hsl(172 62% 21%)',
  'hsl(160 70% 24%)',
  'hsl(90  52% 28%)',   // yellow-green accent
  'hsl(85  46% 32%)',   // light yellow-green
  'hsl(160 55% 32%)',   // lighter emerald
];

// ── Seeded pseudo-random (reproducible trees each render) ─────────────────────
function seededRand(seed: number) {
  let s = seed | 0;
  return (): number => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// ── Branch record ─────────────────────────────────────────────────────────────
interface Branch {
  x1: number; y1: number;
  x2: number; y2: number;
  cpx: number; cpy: number;
  w: number; color: string; opacity: number;
}

// ── Leaf record (static, on-branch) ──────────────────────────────────────────
interface LeafData {
  x: number; y: number;
  angle: number; size: number; colorIdx: number;
  opacity: number;
}

// ── Dynamic viewport dimensions ───────────────────────────────────────────────
function useWindowHeight() {
  const [h, setH] = useState(800);
  useEffect(() => {
    const update = () => setH(window.innerHeight);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return h;
}

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const check = () => setMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return mobile;
}

// ── Recursive fractal branch builder ─────────────────────────────────────────
function buildTree(
  x: number, y: number,
  angle: number, length: number,
  depth: number, maxDepth: number,
  rand: () => number,
  out: Branch[],
) {
  if (depth <= 0 || length < 4) return;

  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;

  // Gnarled bezier control point — big displacement for organic curves
  const cpAng = angle + (rand() - 0.5) * 0.60;
  const cpD   = length * (0.25 + rand() * 0.32);
  const cpx   = x + Math.cos(cpAng) * cpD;
  const cpy   = y + Math.sin(cpAng) * cpD;

  const d = maxDepth - depth;
  out.push({
    x1: x, y1: y, x2: endX, y2: endY, cpx, cpy,
    w:       BRANCH_WIDTHS  [Math.min(d, BRANCH_WIDTHS.length   - 1)],
    color:   BRANCH_COLORS  [Math.min(d, BRANCH_COLORS.length   - 1)],
    opacity: BRANCH_OPACITIES[Math.min(d, BRANCH_OPACITIES.length - 1)],
  });

  // Wide, irregular fork angles — creates scattered, realistic spread
  const spread1 = 0.30 + rand() * 0.58;   // 0.30–0.88 rad
  const spread2 = 0.25 + rand() * 0.52;   // 0.25–0.77 rad
  const drift1  = (rand() - 0.5) * 0.22;
  const drift2  = (rand() - 0.5) * 0.22;

  const len1 = length * (0.45 + rand() * 0.32);  // 45–77 % of parent
  const len2 = length * (0.42 + rand() * 0.30);  // 42–72 %

  buildTree(endX, endY, angle - spread1 + drift1,                    len1, depth - 1, maxDepth, rand, out);
  buildTree(endX, endY, angle + spread2 * (0.55 + rand() * 0.55) + drift2, len2, depth - 1, maxDepth, rand, out);

  // Frequent 3rd branch — fattens up clusters and adds scatter
  if (rand() > 0.36) {
    const off3 = (rand() - 0.5) * 0.80;  // anywhere ±0.40 rad from parent
    buildTree(endX, endY, angle + off3,
      length * (0.26 + rand() * 0.28),
      depth - (rand() > 0.55 ? 1 : 2),
      maxDepth, rand, out);
  }
}

// ── Horizontal tree — grows FROM the screen edge inward ──────────────────────
function HorizontalTree({
  side, seed, swayDuration, swayDelay,
}: {
  side: 'left' | 'right';
  seed: number;
  swayDuration: string;
  swayDelay: string;
}) {
  const isMobile = useIsMobile();
  const W = isMobile ? 185 : 380;
  const H = useWindowHeight();

  // Dynamically scatter origins top-to-bottom with varied sizes and angles
  const origins = useMemo(() => {
    const rng = seededRand(seed * 13 + 4481);
    const list: { yFrac: number; baseAngle: number; length: number; depth: number }[] = [];
    let y = rng() * 0.04;   // random start near top

    const maxOrigins = isMobile ? 10 : 16;
    while (y < 1.02 && list.length < maxOrigins) {
      // Tier of branch: small spur / medium cluster / large main branch
      const roll = rng();
      let length: number, depth: number;
      if (roll < 0.22) {
        length = isMobile ? 14 + rng() * 18 : 18 + rng() * 28;   // mobile: 14–32 px
        depth  = isMobile ? 3 : 3 + Math.floor(rng() * 2);
      } else if (roll < 0.60) {
        length = isMobile ? 32 + rng() * 26 : 48 + rng() * 42;   // mobile: 32–58 px
        depth  = isMobile ? 4 : 5 + Math.floor(rng() * 2);
      } else {
        length = isMobile ? 52 + rng() * 24 : 78 + rng() * 38;   // mobile: 52–76 px
        depth  = isMobile ? 5 : 6 + Math.floor(rng() * 2);
      }

      // Angle zone: horizontal / diagonal / steep — fully independent of y position
      const zone = rng();
      let baseAngle: number;
      if (zone < 0.35) {
        // Horizontal-ish — on mobile keep tighter to edge
        baseAngle = isMobile
          ? (rng() - 0.5) * 0.30                      // mobile: ±0.15 rad
          : (rng() - 0.5) * 0.40;                     // desktop: ±0.20 rad
      } else if (zone < 0.70) {
        // Diagonal — spread up or down at moderate angle
        const sign = rng() > 0.5 ? 1 : -1;
        baseAngle = isMobile
          ? sign * (0.45 + rng() * 0.40)              // mobile: ±0.45–0.85 rad (more upward)
          : sign * (0.30 + rng() * 0.55);
      } else {
        // Steep — runs mostly up/down along the edge (creates top/bottom fill)
        const sign = rng() > 0.5 ? 1 : -1;
        baseAngle = sign * (0.78 + rng() * 0.48);    // ±0.78–1.26 rad
      }

      list.push({ yFrac: Math.min(y, 0.99), baseAngle, length, depth });

      // Irregular gap — bunches and gaps for natural feel
      y += isMobile ? 0.06 + rng() * 0.10 : 0.036 + rng() * 0.10;
    }
    return list;
  }, [seed, H, isMobile]);

  const branches = useMemo(() => {
    const out: Branch[] = [];
    const startX = side === 'left' ? 0 : W;
    origins.forEach((o, i) => {
      const rand  = seededRand(seed * 31 + i * 97);
      const angle = side === 'left' ? o.baseAngle : Math.PI - o.baseAngle;
      buildTree(startX, H * o.yFrac, angle, o.length, o.depth, o.depth, rand, out);
    });
    return out;
  }, [origins, seed, side, H]);

  // Leaves on every branch — no global cap so all origins get coverage
  const leafData = useMemo<LeafData[]>(() => {
    const rng    = seededRand(seed * 7 + 1337);
    const result: LeafData[] = [];

    for (const b of branches) {
      // Thickness tiers — trunk/thick branches are bare, twigs are fully leafed
      let clusters: number, sizeBase: number, prob: number;
      if      (b.w > 6.0) { continue; }                          // bare trunk
      else if (b.w > 4.0) { prob = 0.12; clusters = 1; sizeBase = 7; }
      else if (b.w > 2.5) { prob = 0.30; clusters = 2; sizeBase = 7; }
      else if (b.w > 1.5) { prob = 0.60; clusters = 3; sizeBase = 6; }
      else                { prob = 0.85; clusters = 4; sizeBase = 5; }

      if (rng() > prob) continue;

      const branchAngle = Math.atan2(b.y2 - b.y1, b.x2 - b.x1);

      for (let c = 0; c < clusters; c++) {
        // Place each cluster at an evenly-spaced point along the bezier
        const t  = (c + 0.5 + (rng() - 0.5) * 0.4) / clusters;
        const mt = 1 - t;
        const lx = mt * mt * b.x1 + 2 * mt * t * b.cpx + t * t * b.x2;
        const ly = mt * mt * b.y1 + 2 * mt * t * b.cpy + t * t * b.y2;

        const perCluster = 1 + Math.floor(rng() * 3);
        for (let i = 0; i < perCluster; i++) {
          result.push({
            x:        lx + (rng() - 0.5) * 9,
            y:        ly + (rng() - 0.5) * 9,
            angle:    branchAngle + (rng() - 0.5) * Math.PI * 0.9,
            size:     sizeBase + rng() * 3.5,        // 5–10.5 px
            colorIdx: Math.floor(rng() * LEAF_COLORS.length),
            opacity:  0.55 + rng() * 0.35,           // 0.55–0.90 varied depth
          });
        }
      }
    }
    return result;
  }, [branches, seed]);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      [side]: 0,
      width: W,
      height: '100vh',
      zIndex: 5,
      pointerEvents: 'none',
      transformOrigin: side === 'left' ? '0px 50%' : `${W}px 50%`,
      animation: `tree-sway ${swayDuration} ease-in-out ${swayDelay} infinite`,
    }}>
      <svg
        width={W}
        height="100%"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio={side === 'left' ? 'xMinYMid meet' : 'xMaxYMid meet'}
        style={{ display: 'block', filter: 'drop-shadow(0 0 7px hsl(160 75% 28% / 0.28))' }}
      >
        {/* Branch paths */}
        {branches.map((b, i) => (
          <path
            key={i}
            d={`M ${b.x1.toFixed(1)} ${b.y1.toFixed(1)} Q ${b.cpx.toFixed(1)} ${b.cpy.toFixed(1)} ${b.x2.toFixed(1)} ${b.y2.toFixed(1)}`}
            stroke={b.color}
            strokeWidth={b.w}
            strokeOpacity={b.opacity}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {/* Leaf clusters — secondary sway layer for realistic wind flutter */}
        <g style={{
          animation: `leaf-sway ${side === 'left' ? '2.1s' : '2.4s'} ease-in-out ${side === 'left' ? '0.3s' : '0.7s'} infinite`,
          transformOrigin: side === 'left' ? '0px 50%' : `${W}px 50%`,
          transformBox: 'fill-box' as React.CSSProperties['transformBox'],
        }}>
          {leafData.map((l, i) => {
            const s = l.size;
            const deg = (l.angle * 180 / Math.PI).toFixed(1);
            return (
              <g key={`lf${i}`} transform={`translate(${l.x.toFixed(1)},${l.y.toFixed(1)}) rotate(${deg})`}>
                <path
                  d={`M 0 ${(-s).toFixed(2)} C ${(s*0.68).toFixed(2)} ${(-s*0.58).toFixed(2)} ${(s*0.68).toFixed(2)} ${(s*0.58).toFixed(2)} 0 ${s.toFixed(2)} C ${(-s*0.68).toFixed(2)} ${(s*0.58).toFixed(2)} ${(-s*0.68).toFixed(2)} ${(-s*0.58).toFixed(2)} 0 ${(-s).toFixed(2)} Z`}
                  fill={LEAF_COLORS[l.colorIdx]}
                  opacity={l.opacity.toFixed(2)}
                />
                <line
                  x1="0" y1={(-s * 0.72).toFixed(2)}
                  x2="0" y2={(s  * 0.72).toFixed(2)}
                  stroke="hsl(160 72% 30%)"
                  strokeWidth={Math.max(0.3, s * 0.09).toFixed(2)}
                  opacity="0.45"
                />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

// ── Falling leaves — canvas-based for smooth performance ─────────────────────
function FallingLeaves() {
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;

    const onResize = () => { cv.width = window.innerWidth; cv.height = window.innerHeight; };
    onResize();
    window.addEventListener('resize', onResize);

    interface FLeaf {
      x: number; y: number;
      vx: number; vy: number;
      angle: number; spin: number;
      size: number; opacity: number;
      color: string;
      wobble: number; wobblePhase: number;
    }

    const leaves: FLeaf[] = [];
    let wind = 0;   // slowly oscillating horizontal wind
    let frame = 0;
    let rafId: number;
    let spawnTimer: ReturnType<typeof setTimeout>;

    const spawn = () => {
      if (leaves.length >= 45) return;
      const side   = Math.random() > 0.5 ? 'left' : 'right';
      const x      = side === 'left'
        ? Math.random() * 220
        : cv.width - Math.random() * 220;
      leaves.push({
        x,
        y:           Math.random() * cv.height * 0.80,
        vx:          wind * 0.25 + (Math.random() - 0.5) * 0.7,
        vy:          0.55 + Math.random() * 1.6,
        angle:       Math.random() * Math.PI * 2,
        spin:        (Math.random() - 0.5) * 0.055,
        size:        4 + Math.random() * 6,
        opacity:     0.60 + Math.random() * 0.38,
        color:       LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
        wobble:      0.25 + Math.random() * 0.95,
        wobblePhase: Math.random() * Math.PI * 2,
      });
    };

    const gust = () => {
      const n = 4 + Math.floor(Math.random() * 7);
      for (let i = 0; i < n; i++) setTimeout(spawn, i * (70 + Math.random() * 110));
    };

    const schedule = () => {
      const isGust = Math.random() < 0.32;
      const delay  = isGust
        ? 4500 + Math.random() * 7000   // 4.5–11.5 s between gusts
        : 700  + Math.random() * 2500;  // 0.7–3.2 s trickle
      spawnTimer = setTimeout(() => { isGust ? gust() : spawn(); schedule(); }, delay);
    };
    // Seed with a handful of leaves immediately
    for (let i = 0; i < 5; i++) setTimeout(spawn, i * 350);
    schedule();

    const drawLeaf = (l: FLeaf) => {
      const s = l.size;
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.globalAlpha = l.opacity;

      // Leaf body — pointed oval
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo( s * 0.68, -s * 0.58,  s * 0.68,  s * 0.58, 0,  s);
      ctx.bezierCurveTo(-s * 0.68,  s * 0.58, -s * 0.68, -s * 0.58, 0, -s);
      ctx.closePath();
      ctx.fillStyle = l.color;
      ctx.fill();

      // Midrib vein
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72);
      ctx.lineTo(0,  s * 0.72);
      ctx.strokeStyle = 'hsl(160 74% 32%)';
      ctx.lineWidth   = Math.max(0.4, s * 0.08);
      ctx.globalAlpha = l.opacity * 0.5;
      ctx.stroke();

      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);

      // Gently oscillating wind — drives horizontal leaf drift
      wind = Math.sin(frame * 0.0022) * 1.8;

      for (let i = leaves.length - 1; i >= 0; i--) {
        const l = leaves[i];
        l.wobblePhase += 0.038;
        l.vx    += (wind - l.vx) * 0.006;   // lazily follow wind
        l.x     += l.vx + Math.sin(l.wobblePhase) * l.wobble;
        l.y     += l.vy;
        l.angle += l.spin;
        if (l.y > cv.height * 0.83) l.opacity -= 0.013;  // fade near bottom
        if (l.opacity <= 0 || l.y > cv.height + 20) { leaves.splice(i, 1); continue; }
        drawLeaf(l);
      }

      frame++;
      rafId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
      clearTimeout(spawnTimer);
    };
  }, []);

  return <canvas ref={cvRef} style={{ position: 'fixed', inset: 0, zIndex: 7, pointerEvents: 'none' }} />;
}

// ── Fly SVG — bigger, detailed ────────────────────────────────────────────────
function FlySvg({ flipX = false }: { flipX?: boolean }) {
  const ws = (delay = '0s'): React.CSSProperties => ({
    animation: `wing-flap 0.09s ease-in-out ${delay} infinite`,
    transformOrigin: '50% 50%',
  });
  return (
    <svg
      width="64" height="42"
      viewBox="0 0 64 42"
      fill="none"
      style={{ transform: flipX ? 'scaleX(-1)' : undefined, display: 'block' }}
    >
      {/* Upper wings */}
      <ellipse cx="20" cy="15" rx="17" ry="8"  fill="hsl(160 64% 30%)" opacity="0.72" style={ws()} />
      <ellipse cx="44" cy="15" rx="17" ry="8"  fill="hsl(160 64% 30%)" opacity="0.72" style={ws('0.045s')} />
      {/* Lower wings */}
      <ellipse cx="21" cy="28" rx="14" ry="6"  fill="hsl(160 58% 25%)" opacity="0.52" style={ws()} />
      <ellipse cx="43" cy="28" rx="14" ry="6"  fill="hsl(160 58% 25%)" opacity="0.52" style={ws('0.045s')} />
      {/* Body */}
      <ellipse cx="32" cy="24" rx="11" ry="5.5" fill="hsl(160 55% 20%)" />
      {/* Abdomen */}
      <ellipse cx="21" cy="25" rx="7"  ry="4.5" fill="hsl(160 50% 17%)" />
      <ellipse cx="13" cy="27" rx="5"  ry="3.5" fill="hsl(160 47% 14%)" />
      <ellipse cx="7"  cy="28" rx="3.5" ry="2.8" fill="hsl(160 44% 12%)" />
      {/* Head */}
      <circle cx="43" cy="23" r="6"  fill="hsl(160 58% 22%)" />
      {/* Compound eye */}
      <circle cx="46" cy="20" r="2.5" fill="hsl(160 84% 45%)" opacity="0.85" />
      <circle cx="47" cy="19.5" r="1" fill="white" opacity="0.35" />
      {/* Antennae */}
      <path d="M 44 17 Q 48 10 52 8" stroke="hsl(160 55% 20%)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M 46 17 Q 51 11 55 10" stroke="hsl(160 55% 20%)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// ── Bird SVG — bigger, more detailed ─────────────────────────────────────────
function BirdSvg() {
  const wStyle = (delay = '0s'): React.CSSProperties => ({
    animation: `wing-flap 0.3s ease-in-out ${delay} infinite`,
    transformOrigin: '50% 100%',
  });
  return (
    <svg width="114" height="58" viewBox="0 0 114 58" fill="none">
      {/* Left wing — two strokes for depth */}
      <path d="M 36 37 Q 17 16 3 26"  stroke="hsl(160 60% 25%)" strokeWidth="5.5" strokeLinecap="round" style={wStyle()} />
      <path d="M 36 37 Q 20 22 8 30"  stroke="hsl(160 55% 21%)" strokeWidth="3.5" strokeLinecap="round" style={wStyle()} />
      {/* Right wing */}
      <path d="M 64 37 Q 83 16 99 26" stroke="hsl(160 60% 25%)" strokeWidth="5.5" strokeLinecap="round" style={wStyle('0.15s')} />
      <path d="M 64 37 Q 80 22 93 30" stroke="hsl(160 55% 21%)" strokeWidth="3.5" strokeLinecap="round" style={wStyle('0.15s')} />
      {/* Body */}
      <ellipse cx="50" cy="40" rx="20" ry="9" fill="hsl(160 50% 18%)" />
      {/* Tail feathers */}
      <path d="M 31 42 Q 16 52 10 48" stroke="hsl(160 50% 17%)" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M 30 44 Q 17 56 12 54" stroke="hsl(160 47% 14%)" strokeWidth="3"   strokeLinecap="round" />
      <path d="M 33 43 Q 19 53 14 50" stroke="hsl(160 48% 15%)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Neck */}
      <ellipse cx="70" cy="34" rx="11" ry="8" fill="hsl(160 52% 19%)" />
      {/* Head */}
      <circle cx="81" cy="28" r="10" fill="hsl(160 53% 20%)" />
      {/* Eye */}
      <circle cx="85" cy="25" r="3"  fill="hsl(160 84% 42%)" opacity="0.9" />
      <circle cx="86" cy="24" r="1.2" fill="white" opacity="0.4" />
      {/* Beak — upper and lower */}
      <path d="M 91 27 L 104 24" stroke="hsl(160 56% 28%)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 91 29 L 102 28" stroke="hsl(160 50% 22%)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// ── Dragonfly SVG ─────────────────────────────────────────────────────────────
function DragonflySvg() {
  const ws = (delay = '0s'): React.CSSProperties => ({
    animation: `wing-flap 0.11s ease-in-out ${delay} infinite`,
    transformOrigin: '50% 50%',
  });
  return (
    <svg width="92" height="50" viewBox="0 0 92 50" fill="none">
      {/* Upper forewings */}
      <ellipse cx="35" cy="17" rx="23" ry="9"  fill="hsl(160 64% 30%)" opacity="0.64" style={ws()} />
      <ellipse cx="57" cy="17" rx="23" ry="9"  fill="hsl(160 64% 30%)" opacity="0.64" style={ws('0.055s')} />
      {/* Lower hindwings */}
      <ellipse cx="33" cy="34" rx="20" ry="7.5" fill="hsl(160 58% 25%)" opacity="0.50" style={ws('0.03s')} />
      <ellipse cx="59" cy="34" rx="20" ry="7.5" fill="hsl(160 58% 25%)" opacity="0.50" style={ws('0.085s')} />
      {/* Thorax */}
      <ellipse cx="46" cy="26" rx="10" ry="6.5" fill="hsl(160 55% 19%)" />
      {/* Abdomen segments */}
      {[0,1,2,3,4,5].map(i => (
        <ellipse key={i}
          cx={35 - i * 7}
          cy={26 + i * 0.5}
          rx={6   - i * 0.65}
          ry={4.5 - i * 0.45}
          fill={i % 2 === 0 ? 'hsl(160 55% 19%)' : 'hsl(160 48% 15%)'}
        />
      ))}
      {/* Head */}
      <circle cx="57" cy="25" r="7" fill="hsl(160 57% 21%)" />
      {/* Compound eyes */}
      <circle cx="61" cy="21" r="3"   fill="hsl(160 84% 42%)" opacity="0.82" />
      <circle cx="55" cy="20" r="2.2" fill="hsl(160 78% 36%)" opacity="0.52" />
    </svg>
  );
}

// ── Speaker icons ─────────────────────────────────────────────────────────────
function IconOn() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}
function IconOff() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function ForestAmbience() {
  const audioRef  = useRef<HTMLAudioElement>(null);
  const fadeTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const [playing,    setPlaying]    = useState(false);
  const [showFly1,   setShowFly1]   = useState(false);
  const [showFly2,   setShowFly2]   = useState(false);
  const [showBird,   setShowBird]   = useState(false);
  const [showDragon, setShowDragon] = useState(false);

  // Attempt autoplay on mount — browser may block it, gracefully falls back
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.72;
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => {
      const t = audio.currentTime;
      setShowFly1  (t >= 7  && t < 9);
      setShowFly2  (t >= 13 && t < 15);
      setShowBird  (t >= 19 && t < 20);
      setShowDragon(t >= 29 && t < 30);
    };
    audio.addEventListener('timeupdate', onTime);
    return () => audio.removeEventListener('timeupdate', onTime);
  }, []);

  const fadeIn = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeTimer.current) clearInterval(fadeTimer.current);
    audio.volume = 0;
    audio.play().catch(() => {});
    setPlaying(true);
    let v = 0;
    fadeTimer.current = setInterval(() => {
      v = Math.min(v + 0.04, 0.72);
      audio.volume = v;
      if (v >= 0.72) { clearInterval(fadeTimer.current!); fadeTimer.current = null; }
    }, 40);
  }, []);

  const fadeOut = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeTimer.current) clearInterval(fadeTimer.current);
    let v = audio.volume;
    fadeTimer.current = setInterval(() => {
      v = Math.max(v - 0.03, 0);
      audio.volume = v;
      if (v <= 0) {
        clearInterval(fadeTimer.current!); fadeTimer.current = null;
        audio.pause(); setPlaying(false);
      }
    }, 50);
  }, []);

  const base: React.CSSProperties = { position: 'fixed', zIndex: 6, pointerEvents: 'none' };

  return (
    <>
      <audio ref={audioRef} src="/forest-ambience.mp3" loop preload="auto" />

      {/* ── Speaker button ────────────────────────────────── */}
      <button
        onClick={() => (playing ? fadeOut() : fadeIn())}
        aria-label={playing ? 'Mute forest sounds' : 'Play forest sounds'}
        style={{
          position: 'fixed', top: '3.75rem', left: '6rem', zIndex: 50,
          width: '2.75rem', height: '2.75rem', borderRadius: '50%',
          border: `1px solid ${playing ? 'hsl(160 84% 39% / 0.55)' : 'hsl(220 14% 22%)'}`,
          background: 'hsl(220 14% 6%)',
          color: playing ? 'hsl(160 84% 52%)' : 'hsl(0 0% 42%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          transition: 'border-color 0.4s, color 0.4s, box-shadow 0.4s',
          boxShadow: playing ? '0 0 18px -4px hsl(160 84% 39% / 0.55)' : 'none',
        }}
      >
        {playing ? <IconOn /> : <IconOff />}
      </button>

      {/* ── Trees ────────────────────────────────────────── */}
      <HorizontalTree side="left"  seed={42}  swayDuration="5.5s" swayDelay="0s"   />
      <HorizontalTree side="right" seed={137} swayDuration="4.8s" swayDelay="0.9s" />

      {/* ── Falling leaves ───────────────────────────────── */}
      <FallingLeaves />

      {/* ── Fly #1 — 00:37-00:39, left → right ───────────── */}
      {showFly1 && (
        <div style={{ ...base, top: '43%', left: '-68px', animation: 'fly-lr 2s linear forwards' }}>
          <FlySvg />
        </div>
      )}

      {/* ── Fly #2 — 00:44-00:46, right → left ──────────── */}
      {showFly2 && (
        <div style={{ ...base, top: '37%', right: '-68px', animation: 'fly-rl 2s linear forwards' }}>
          <FlySvg flipX />
        </div>
      )}

      {/* ── Bird — 00:49-00:50, diagonal bottom → top ────── */}
      {showBird && (
        <div style={{ ...base, left: '15vw', top: '76vh', animation: 'bird-rise 1.6s ease-in-out forwards' }}>
          <BirdSvg />
        </div>
      )}

      {/* ── Dragonfly — 00:59-01:00, left → right with wobble */}
      {showDragon && (
        <div style={{ ...base, top: '32%', left: '-55px', animation: 'dragon-lr 1.6s linear forwards' }}>
          <DragonflySvg />
        </div>
      )}
    </>
  );
}
