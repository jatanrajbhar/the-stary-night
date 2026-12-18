/**
 * One small drawing per project, showing how the thing actually works. Each has
 * a narrower phone version, so its labels don't shrink below reading size.
 */

const WIDE = 'hidden w-full max-w-lg mx-auto sm:block';
const PHONE = 'block w-full sm:hidden';

const INK = 'hsl(var(--foreground))';
const MIST = 'hsl(var(--mist))';
const LAMP = 'hsl(var(--primary))';
const EMBER = 'hsl(var(--ember))';
const NIGHT = 'hsl(var(--background))';

const label = { fill: INK, fontSize: 16, fontWeight: 600 } as const;

function Box({ x, y, w, name, sub, lamp }: { x: number; y: number; w: number; name: string; sub?: string; lamp?: boolean }) {
  const h = sub ? 50 : 38;
  return (
    <g textAnchor="middle">
      <rect x={x} y={y - h / 2} width={w} height={h} rx="9" fill={lamp ? LAMP : NIGHT} />
      <text x={x + w / 2} y={sub ? y - 3 : y + 5} {...label} fill={lamp ? NIGHT : INK}>{name}</text>
      {sub && <text x={x + w / 2} y={y + 15} fontSize="14" fill={lamp ? NIGHT : MIST}>{sub}</text>}
    </g>
  );
}

const ACADEMY_LABEL = 'Three Next.js apps call one NestJS API, which uses PostgreSQL, Redis and LiveKit';

function AcademyWide() {
  const levels = [50, 155, 260];
  return (
    <svg viewBox="0 0 408 310" role="img" aria-label={ACADEMY_LABEL} className={WIDE}>
      <g fill="none" stroke={LAMP} strokeWidth="2">
        {levels.map((y) => <path key={`in-${y}`} className="flow-line" d={`M126 ${y}C144 ${y} 138 155 156 155`} />)}
        {levels.map((y) => <path key={`out-${y}`} className="flow-line" d={`M252 155C270 155 264 ${y} 282 ${y}`} />)}
      </g>
      <Box x={4} y={50} w={122} name="Public site" />
      <Box x={4} y={155} w={122} name="Student portal" />
      <Box x={4} y={260} w={122} name="Admin panel" />
      <Box x={156} y={155} w={96} name="NestJS" sub="REST API" lamp />
      <Box x={282} y={50} w={122} name="PostgreSQL" sub="61 models" />
      <Box x={282} y={155} w={122} name="Redis" sub="BullMQ jobs" />
      <Box x={282} y={260} w={122} name="LiveKit" sub="live classes" />
    </svg>
  );
}

function AcademyPhone() {
  const columns = [55, 165, 275];
  const apps = [['Public', 'site'], ['Student', 'portal'], ['Admin', 'panel']];
  const services = [['Postgres', '61 models'], ['Redis', 'BullMQ jobs'], ['LiveKit', 'live classes']];
  return (
    <svg viewBox="0 0 330 270" role="img" aria-label={ACADEMY_LABEL} className={PHONE}>
      <g fill="none" stroke={LAMP} strokeWidth="2">
        {columns.map((x) => <path key={`in-${x}`} className="flow-line" d={`M${x} 56C${x} 84 165 78 165 108`} />)}
        {columns.map((x) => <path key={`out-${x}`} className="flow-line" d={`M165 162C165 192 ${x} 186 ${x} 214`} />)}
      </g>
      {columns.map((x, i) => (
        <g key={x}>
          <Box x={x - 51} y={31} w={102} name={apps[i][0]} sub={apps[i][1]} />
          <Box x={x - 51} y={239} w={102} name={services[i][0]} sub={services[i][1]} />
        </g>
      ))}
      <Box x={105} y={135} w={120} name="NestJS" sub="REST API" lamp />
    </svg>
  );
}

export function AcademyDiagram() {
  return <><AcademyWide /><AcademyPhone /></>;
}

// Each pair links a GSTR-2B row to a purchase register row
const PAIRS = [
  { from: 0, to: 1, left: 88, right: 88, color: LAMP },
  { from: 1, to: 0, left: 104, right: 104, color: LAMP },
  { from: 2, to: 2, left: 74, right: 74, color: LAMP },
  { from: 3, to: 3, left: 96, right: 82, color: MIST },
];

function Reconciliation({ gap, className }: { gap: number; className: string }) {
  const column = gap < 120 ? 100 : 124;
  const right = 4 + column + gap;
  const width = right + column + 4;
  const middle = width / 2;
  const left = 4 + column;
  const y = (row: number) => 62 + row * 36;
  const row = (x: number, i: number, bar: number, color: string) => (
    <g key={`${x}-${i}`}>
      <rect x={x} y={y(i) - 12} width={column} height="24" rx="6" fill={NIGHT} stroke={color === EMBER ? EMBER : 'none'} strokeWidth="2" />
      <rect x={x + 10} y={y(i) - 3} width={bar * (column / 124)} height="6" rx="3" fill={color} />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${width} 222`} role="img" aria-label="Rows from GSTR-2B are paired with the purchase register as exact matches, near matches or exceptions" className={className}>
      <text x="4" y="30" {...label}>GSTR-2B</text>
      <text x={right + column} y="30" textAnchor="end" {...label}>Purchase register</text>
      {PAIRS.map((pair) => (
        <path
          key={pair.from}
          d={`M${left} ${y(pair.from)}C${middle} ${y(pair.from)} ${middle} ${y(pair.to)} ${right} ${y(pair.to)}`}
          fill="none"
          strokeWidth="2.4"
          stroke={pair.color}
          className={pair.color === MIST ? 'flow-line' : undefined}
        />
      ))}
      {PAIRS.flatMap((pair) => [row(4, pair.from, pair.left, pair.color), row(right, pair.to, pair.right, pair.color)])}
      {row(4, 4, 66, EMBER)}
      {row(right, 4, 92, EMBER)}
      <g textAnchor="middle" fontSize="15" fontWeight="600" stroke="hsl(var(--card))" strokeWidth="6" paintOrder="stroke" strokeLinejoin="round">
        <text x={middle} y={y(2) + 5} fill={LAMP}>Exact match</text>
        <text x={middle} y={y(3) + 5} fill={MIST}>Near match</text>
        <text x={middle} y={y(4) + 5} fill={EMBER}>Exceptions</text>
      </g>
    </svg>
  );
}

export function ReconciliationDiagram() {
  return <><Reconciliation gap={152} className={WIDE} /><Reconciliation gap={96} className={PHONE} /></>;
}

// Each stage keeps fewer posts than the last
const STAGES = [
  { x: 4, count: 48, name: 'Scrape', sub: '22 hashtags' },
  { x: 118, count: 30, name: 'Clean', sub: 'Unicode-safe' },
  { x: 232, count: 15, name: 'Filter', sub: 'bots and spam' },
];

const MARKET_LABEL = 'Posts from 22 hashtags are cleaned, filtered for bots and spam, then scored for sentiment';

function MarketWide() {
  return (
    <svg viewBox="0 0 440 239.4" role="img" aria-label={MARKET_LABEL} className={WIDE}>
      {STAGES.map((stage, s) => (
        <g key={stage.name} textAnchor="middle">
          <rect x={stage.x} y="20" width="96" height="142" rx="10" fill={NIGHT} />
          {Array.from({ length: stage.count }, (_, i) => (
            <circle
              key={i}
              cx={stage.x + 12 + ((i * 61 + s * 37) % 73)}
              cy={32 + ((i * 47 + s * 11) % 119)}
              r="3.2"
              fill={s === 2 ? LAMP : i % 4 === 0 ? EMBER : MIST}
            />
          ))}
          <path d={`M${stage.x + 98} 91h14`} stroke={LAMP} strokeWidth="2.4" />
          <text x={stage.x + 48} y="188" {...label}>{stage.name}</text>
          <text x={stage.x + 48} y="207" fontSize="14" fill={MIST}>{stage.sub}</text>
        </g>
      ))}
      <rect x="346" y="20" width="90" height="142" rx="10" fill={NIGHT} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5">
        <path d="M358 91h66" stroke={MIST} strokeWidth="1.5" />
        <path d="M391 76V40M379 52L391 40L403 52" stroke={LAMP} />
        <path d="M391 106V142M379 130L391 142L403 130" stroke={EMBER} />
      </g>
      <text x="391" y="188" textAnchor="middle" {...label}>Score</text>
      <text x="391" y="207" textAnchor="middle" fontSize="14" fill={MIST}>sentiment</text>
    </svg>
  );
}

function MarketPhone() {
  const row = (i: number) => 4 + i * 66;
  return (
    <svg viewBox="0 0 300 260" role="img" aria-label={MARKET_LABEL} className={PHONE}>
      {[0, 1, 2].map((i) => <path key={i} d={`M80 ${row(i) + 54}v12`} stroke={LAMP} strokeWidth="2.4" />)}
      {STAGES.map((stage, s) => (
        <g key={stage.name}>
          <rect x="4" y={row(s)} width="152" height="54" rx="10" fill={NIGHT} />
          {Array.from({ length: stage.count }, (_, i) => (
            <circle
              key={i}
              cx={15 + ((i * 47 + s * 11) % 131)}
              cy={row(s) + 10 + ((i * 23 + s * 7) % 35)}
              r="2.8"
              fill={s === 2 ? LAMP : i % 4 === 0 ? EMBER : MIST}
            />
          ))}
          <text x="172" y={row(s) + 24} {...label}>{stage.name}</text>
          <text x="172" y={row(s) + 43} fontSize="14" fill={MIST}>{stage.sub}</text>
        </g>
      ))}
      <rect x="4" y={row(3)} width="152" height="54" rx="10" fill={NIGHT} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4.5">
        <path d={`M80 ${row(3) + 10}v34`} stroke={MIST} strokeWidth="1.5" />
        <path d={`M42 ${row(3) + 42}v-29m-10 10l10 -10l10 10`} stroke={LAMP} />
        <path d={`M118 ${row(3) + 12}v29m-10 -10l10 10l10 -10`} stroke={EMBER} />
      </g>
      <text x="172" y={row(3) + 24} {...label}>Score</text>
      <text x="172" y={row(3) + 43} fontSize="14" fill={MIST}>sentiment</text>
    </svg>
  );
}

export function MarketDiagram() {
  return <><MarketWide /><MarketPhone /></>;
}
