import { useEffect, useRef, useState } from 'react';
import StarryBackground from './StarryBackground';
import { skyStrength } from '@/lib/sky';
import skyWide from '@/assets/sky-wide.webp';
import skyTall from '@/assets/sky-tall.webp';

/**
 * The painted night sky behind the whole page.
 *
 * Brushstrokes are drawn by smearing noise along a flow field (line integral
 * convolution) that curls around the moon, the stars and two large swirls. The
 * field is computed once per resize on the CPU and handed to the shader as a
 * texture, so each frame only costs texture lookups.
 *
 * The sky is at full strength in the hero and behind the contact form, and
 * dims in between so the content stays readable.
 */

// x: fraction of width, y: fraction of height (both from centre, y up),
// radius: fraction of height, spin: rotation direction, light: glow strength
interface Body { x: number; y: number; radius: number; spin: number; light: number }

const LANDSCAPE: Body[] = [
  { x: 0.39, y: 0.29, radius: 0.2, spin: 1, light: 1 }, // moon, always first
  { x: 0.13, y: 0.1, radius: 0.27, spin: -1, light: 0 },
  { x: 0.31, y: -0.04, radius: 0.16, spin: 1, light: 0 },
  { x: -0.47, y: 0.3, radius: 0.085, spin: 1, light: 0.8 },
  { x: -0.23, y: 0.42, radius: 0.065, spin: -1, light: 0.7 },
  { x: -0.07, y: 0.33, radius: 0.09, spin: 1, light: 0.8 },
  { x: 0.19, y: 0.37, radius: 0.065, spin: 1, light: 0.7 },
  { x: 0.46, y: -0.02, radius: 0.08, spin: -1, light: 0.75 },
  { x: 0.02, y: -0.13, radius: 0.06, spin: 1, light: 0.6 },
];

// Lit bodies stay above the name; only swirls sit behind the text
const PORTRAIT: Body[] = [
  { x: 0.24, y: 0.385, radius: 0.115, spin: 1, light: 1 },
  { x: -0.16, y: 0.2, radius: 0.14, spin: -1, light: 0 },
  { x: 0.3, y: 0.12, radius: 0.1, spin: 1, light: 0 },
  { x: -0.36, y: 0.4, radius: 0.055, spin: 1, light: 0.8 },
  { x: -0.1, y: 0.375, radius: 0.045, spin: -1, light: 0.7 },
  { x: -0.47, y: 0.27, radius: 0.04, spin: 1, light: 0.7 },
  { x: 0.48, y: 0.255, radius: 0.04, spin: -1, light: 0.7 },
  { x: -0.3, y: -0.1, radius: 0.1, spin: 1, light: 0 },
  { x: 0.28, y: -0.2, radius: 0.09, spin: -1, light: 0 },
];

const BODY_COUNT = LANDSCAPE.length;

const VERT = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uGlow;
uniform vec3 uPointer;
uniform sampler2D uFlow;
uniform sampler2D uNoise;
uniform vec4 uBodies[${BODY_COUNT}];
out vec4 outColor;

const int STEPS = 11;

vec2 flowAt(vec2 p) {
  vec2 v = texture(uFlow, p * uRes.y / uRes + 0.5).rg;
  vec2 d = p - uPointer.xy;
  float w = uPointer.z * exp(-dot(d, d) / 0.012);
  v = mix(v, vec2(-d.y, d.x) / (length(d) + 0.001), w);
  // Slow down where currents cancel out, which avoids hard creases there
  return v / max(length(v), 0.55);
}

// Plain linear filtering leaves a faint weave once many samples are summed
vec3 grain(vec2 p) {
  vec2 t = p * 92.0 - 0.5;
  vec2 i = floor(t), f = t - i;
  return texture(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 128.0).rga;
}

vec3 ramp(float t) {
  vec3 c = mix(vec3(0.035, 0.065, 0.185), vec3(0.085, 0.185, 0.455), smoothstep(0.0, 0.38, t));
  c = mix(c, vec3(0.165, 0.365, 0.700), smoothstep(0.34, 0.64, t));
  c = mix(c, vec3(0.430, 0.640, 0.850), smoothstep(0.62, 0.86, t));
  return mix(c, vec3(0.800, 0.870, 0.800), smoothstep(0.86, 1.0, t));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Small sharp stars, used where the paint is dimmed
float pinStars(vec2 p) {
  vec2 g = p * 15.0, id = floor(g), f = fract(g) - 0.5;
  float h = hash(id);
  if (h < 0.68) return 0.0;
  vec2 o = (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.8;
  float twinkle = 0.65 + 0.35 * sin(uTime * (0.5 + h * 1.4) + h * 40.0);
  float size = mix(0.018, 0.05, pow(hash(id + 1.3), 3.0));
  float d = length(f - o);
  return (smoothstep(size, size * 0.3, d) + 0.16 * exp(-d * d / (size * size * 9.0))) * twinkle;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  const float H = 0.0062;
  vec2 a = p, b = p;
  vec3 sum = grain(p);
  float weight = 1.0;
  for (int i = 1; i <= STEPS; i++) {
    float k = float(i) / float(STEPS);
    float window = 0.5 + 0.5 * cos(3.14159 * k);
    float wa = window * (1.0 + 0.75 * cos(k * 6.28 - uTime));
    float wb = window * (1.0 + 0.75 * cos(-k * 6.28 - uTime));
    a += flowAt(a) * H;
    b -= flowAt(b) * H;
    sum += grain(a) * wa + grain(b) * wb;
    weight += wa + wb;
  }
  vec3 v = clamp((sum / weight - 0.5) * 3.0 + 0.5, 0.0, 1.0);

  float broad = texture(uNoise, p * 0.022 + 0.3).b;
  float tone = v.x * 0.62 + v.y * 0.16 + (broad - 0.5) * 0.5 + p.y * 0.12;
  vec3 col = ramp(clamp(tone, 0.0, 1.0));

  // Ridges of thick paint catching the light from the upper left. v.z is the
  // same stroke pattern nudged sideways, so the difference gives the slope.
  col *= 1.0 + clamp((v.x - v.z) * 0.7, -0.24, 0.32);

  for (int i = 0; i < ${BODY_COUNT}; i++) {
    vec4 s = uBodies[i];
    if (s.w <= 0.0) continue;
    float d = length(p - s.xy) / s.z;
    float halo = exp(-d * d * 1.7) * s.w;
    float core = smoothstep(0.24, 0.13, d + (v.x - 0.5) * 0.08);
    vec3 paint = mix(vec3(0.86, 0.60, 0.16), vec3(0.99, 0.90, 0.52), v.x);
    col = mix(col, paint, clamp(halo * (0.35 + 0.9 * v.x), 0.0, 0.92));
    if (i == 0) {
      float disc = smoothstep(0.36, 0.33, d);
      float bite = smoothstep(0.31, 0.34, length(p - s.xy - vec2(0.15, 0.07) * s.z) / s.z);
      col = mix(col, vec3(0.97, 0.66, 0.14) * (0.88 + 0.24 * v.x), disc * bite);
    } else {
      col = mix(col, vec3(1.0, 0.96, 0.78), core * s.w);
    }
  }

  vec3 night = vec3(0.036, 0.058, 0.142);
  vec3 dim = night + col * 0.075 + vec3(0.95, 0.91, 0.78) * pinStars(p) * 0.55;
  outColor = vec4(mix(dim, col, uGlow), 1.0);
}`;

const FLOW_W = 256;
const FLOW_H = 160;

function buildFlow(bodies: Body[], aspect: number) {
  const data = new Float32Array(FLOW_W * FLOW_H * 2);
  for (let j = 0; j < FLOW_H; j++) {
    for (let i = 0; i < FLOW_W; i++) {
      const x = ((i + 0.5) / FLOW_W - 0.5) * aspect;
      const y = (j + 0.5) / FLOW_H - 0.5;
      let vx = 1;
      let vy = 0.45 * Math.sin(x * 3.4 + 0.8) + 0.22 * Math.sin(x * 7.1 + y * 6);
      for (const body of bodies) {
        const dx = x - body.x * aspect;
        const dy = y - body.y;
        const dist = Math.hypot(dx, dy) + 1e-4;
        const w = Math.min(1, 1.5 * Math.exp(-((dist / body.radius) ** 2)));
        // Unlit bodies are swirls: pull strokes inward so they spiral
        const pull = body.light ? 0 : 0.28;
        vx += ((-dy * body.spin - dx * pull) / dist - vx) * w;
        vy += ((dx * body.spin - dy * pull) / dist - vy) * w;
      }
      const o = (j * FLOW_W + i) * 2;
      data[o] = vx;
      data[o + 1] = vy;
    }
  }
  return data;
}

const NOISE = 128;

/** R, G, B are independent noise; A is R shifted by one texel (used for relief). */
function buildNoise() {
  const data = new Uint8Array(NOISE * NOISE * 4).map(() => Math.random() * 256);
  for (let y = 0; y < NOISE; y++) {
    for (let x = 0; x < NOISE; x++) {
      const from = ((y + 1) % NOISE) * NOISE + ((x + NOISE - 1) % NOISE);
      data[(y * NOISE + x) * 4 + 3] = data[from * 4];
    }
  }
  return data;
}

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** A still of the same painting, for when WebGL is missing or recovering. */
function StillSky() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (ref.current) ref.current.style.opacity = String(Math.max(0.08, skyStrength()));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <>
      <StarryBackground />
      <div ref={ref} aria-hidden="true" className="sky-layer z-0">
        <picture>
          <source media="(max-aspect-ratio: 19/20)" srcSet={skyTall} />
          <img src={skyWide} alt="" className="h-full w-full object-cover" />
        </picture>
      </div>
    </>
  );
}

export default function PaintedSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(true);
  // Bumped when the browser hands the graphics context back, to set up again
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // The GPU can reset at any time (sleep, driver update, memory pressure).
    // Show the still meanwhile and start again once the context is back.
    let raf = 0;
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      setLive(false);
    };
    const onRestored = () => setAttempt((n) => n + 1);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    const unlisten = () => {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    };

    // Software rendering would be too slow to animate, so it gets the still too
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    const program = gl && !gl.isContextLost() ? compile(gl) : null;
    if (!gl || !program) {
      setLive(false);
      return unlisten;
    }
    setLive(true);

    gl.useProgram(program);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uRes = uniform('uRes');
    const uTime = uniform('uTime');
    const uGlow = uniform('uGlow');
    const uPointer = uniform('uPointer');
    const uBodies = uniform('uBodies');

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);

    const texture = (unit: number, wrap: number) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    const flowTexture = texture(0, gl.CLAMP_TO_EDGE);
    const noiseTexture = texture(1, gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NOISE, NOISE, 0, gl.RGBA, gl.UNSIGNED_BYTE, buildNoise());
    gl.uniform1i(uniform('uFlow'), 0);
    gl.uniform1i(uniform('uNoise'), 1);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, strength: 0, target: 0 };
    let last = -Infinity;
    let dirty = true;
    let lastWidth = 0;

    const resize = () => {
      lastWidth = window.innerWidth;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      // Paint is soft, so it is drawn below native resolution and scaled up
      const scale = Math.min(1, 1600 / Math.max(w, h));
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);

      const aspect = w / h;
      const bodies = aspect < 0.95 ? PORTRAIT : LANDSCAPE;
      gl.uniform4fv(uBodies, bodies.flatMap((b) => [b.x * aspect, b.y, b.radius, b.light]));
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, flowTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, FLOW_W, FLOW_H, 0, gl.RG, gl.FLOAT, buildFlow(bodies, aspect));
      dirty = true;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (still.matches && !dirty) return;
      const glow = skyStrength();
      // 30fps while the paint is visible, 12fps when only small stars twinkle
      if (!dirty && now - last < (glow > 0.01 ? 32 : 80)) return;
      last = now;
      dirty = false;
      pointer.strength += (pointer.target - pointer.strength) * 0.06;
      gl.uniform1f(uTime, still.matches ? 2 : now / 900);
      gl.uniform1f(uGlow, glow);
      gl.uniform3f(uPointer, pointer.x, pointer.y, still.matches ? 0 : pointer.strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const onResize = () => {
      // Height-only changes are the mobile address bar; ignore them
      if (window.innerWidth !== lastWidth || window.matchMedia('(pointer: fine)').matches) resize();
    };
    const onScroll = () => { dirty = true; };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX - window.innerWidth / 2) / window.innerHeight;
      pointer.y = 0.5 - e.clientY / window.innerHeight;
      pointer.target = 0.9;
    };
    const onLeave = () => { pointer.target = 0; };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      unlisten();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      gl.deleteTexture(flowTexture);
      gl.deleteTexture(noiseTexture);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    };
  }, [attempt]);

  return (
    <>
      {!live && <StillSky />}
      <div aria-hidden="true" className={`sky-layer z-0 ${live ? '' : 'opacity-0'}`}>
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </>
  );
}
