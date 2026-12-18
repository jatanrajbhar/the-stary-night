/** Mumbai after dark: towers, the Gateway of India and the Bandra-Worli Sea Link. */

const FAR = '#14245a';
const NEAR = '#0a1024';
const LAMP = '#f5c842';

// x, width, height
const FAR_TOWERS = [
  [0, 46, 96], [52, 30, 138], [88, 54, 84], [150, 26, 160], [182, 44, 112], [236, 34, 146],
  [276, 60, 78], [344, 28, 124], [380, 40, 92], [744, 34, 104], [784, 26, 78], [1270, 30, 92],
  [1306, 44, 128], [1356, 28, 104], [1390, 50, 146],
];
const NEAR_TOWERS = [
  [-6, 58, 72], [58, 38, 112], [104, 60, 58], [172, 40, 128], [220, 52, 82], [282, 32, 104],
  [322, 66, 54], [398, 34, 90], [440, 56, 48], [1318, 40, 66], [1362, 36, 98], [1402, 48, 60],
];

const GROUND = 216;

// Deterministic "is anyone still up?" so the windows never change between renders
const lit = (a: number, b: number) => ((a * 73 + b * 179 + a * b * 31) % 97) / 97;

function Windows({ towers, dim = 1 }: { towers: number[][]; dim?: number }) {
  return (
    <g fill={LAMP} opacity={dim}>
      {towers.flatMap(([x, w, h]) => {
        const cols = Math.floor((w - 10) / 9);
        const rows = Math.floor((h - 14) / 12);
        return Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const chance = lit(x + c * 7 + 11, r * 5 + 3);
          if (chance > 0.42) return null;
          return (
            <rect
              key={`${x}-${i}`}
              x={x + 7 + c * 9}
              y={GROUND - h + 9 + r * 12}
              width="3.8"
              height="5.6"
              opacity={Math.min(1, 0.6 + chance)}
              className={chance < 0.05 ? 'window-flicker' : undefined}
              style={chance < 0.05 ? { animationDelay: `${-(x % 9)}s` } : undefined}
            />
          );
        });
      })}
    </g>
  );
}

function Gateway() {
  // Drawn around its own origin, base at y = 0
  return (
    <g transform={`translate(566 ${GROUND})`}>
      <path d="M50 -84 C50 -108 90 -108 90 -84Z" fill={FAR} />
      <path
        fillRule="evenodd"
        fill={NEAR}
        d="M0 0V-62H34V-84H106V-62H140V0Z
           M50 0V-42C50 -56 60 -64 70 -70C80 -64 90 -56 90 -42V0Z
           M11 0V-30C11 -38 16 -42 20 -45C24 -42 29 -38 29 -30V0Z
           M111 0V-30C111 -38 116 -42 120 -45C124 -42 129 -38 129 -30V0Z"
      />
      {[34, 46, 94, 106].map((x) => (
        <path key={x} fill={NEAR} d={`M${x - 4} -80V-98C${x - 5} -105 ${x - 2} -108 ${x} -113C${x + 2} -108 ${x + 5} -105 ${x + 4} -98V-80Z`} />
      ))}
      <rect x="-8" y="-5" width="156" height="5" fill={NEAR} />
      <g fill={LAMP} opacity="0.85">
        <circle cx="5" cy="-8" r="1.8" /><circle cx="40" cy="-8" r="1.8" />
        <circle cx="100" cy="-8" r="1.8" /><circle cx="135" cy="-8" r="1.8" />
      </g>
    </g>
  );
}

function SeaLink() {
  const deck = 186;
  const pylons = [930, 1140];
  return (
    <g stroke={NEAR} fill="none">
      <path d={`M780 ${GROUND}L826 ${deck}H1290L1330 ${GROUND}`} strokeWidth="6" strokeLinejoin="round" />
      {[850, 880, 985, 1035, 1085, 1195, 1230, 1262].map((x) => (
        <path key={x} d={`M${x} ${deck}V${GROUND + 4}`} strokeWidth="5" />
      ))}
      {pylons.map((x) => (
        <g key={x}>
          <path d={`M${x - 16} ${GROUND + 4}L${x - 12} ${deck - 6}C${x - 9} ${deck - 40} ${x - 2} ${deck - 58} ${x} ${deck - 84}V${deck - 138}V${deck - 84}C${x + 2} ${deck - 58} ${x + 9} ${deck - 40} ${x + 12} ${deck - 6}L${x + 16} ${GROUND + 4}`} strokeWidth="6" />
          {Array.from({ length: 11 }, (_, i) => {
            const y = deck - 134 + i * 5.5;
            const reach = 100 - i * 8;
            return <path key={i} d={`M${x - reach} ${deck}L${x} ${y}L${x + reach} ${deck}`} strokeWidth="1.1" />;
          })}
          <circle cx={x} cy={deck - 141} r="2.6" fill="#ff7a59" stroke="none" className="window-flicker" />
        </g>
      ))}
      <path d={`M832 ${deck - 5}H1286`} stroke={LAMP} strokeWidth="2.4" strokeDasharray="0.1 15" strokeLinecap="round" />
    </g>
  );
}

export default function MumbaiSkyline() {
  return (
    // Phones show units 360 to 1200 of 1440 (towers, Gateway and Sea Link) so the
    // city stays large enough to read; wider screens show all of it.
    <div aria-hidden="true" className="pointer-events-none relative -mb-px shrink-0 overflow-hidden sm:-mt-[2.5vw]">
      <svg viewBox="0 0 1440 248" className="ml-[-42.9%] block w-[171.4%] max-w-none sm:ml-0 sm:w-full">
        <g fill={FAR}>
          {FAR_TOWERS.map(([x, w, h]) => <rect key={x} x={x} y={GROUND - h} width={w} height={h} />)}
        </g>
        <Windows towers={FAR_TOWERS} dim={0.55} />
        <g fill={NEAR}>
          {NEAR_TOWERS.map(([x, w, h]) => <rect key={x} x={x} y={GROUND - h} width={w} height={h + 2} />)}
        </g>
        <Windows towers={NEAR_TOWERS} />
        <rect y={GROUND} width="1440" height="60" fill={NEAR} />
        <SeaLink />
        <Gateway />
        <g stroke={LAMP} strokeLinecap="round" strokeWidth="1.6" opacity="0.45">
          {Array.from({ length: 34 }, (_, i) => {
            const x = 800 + ((i * 137) % 500);
            const y = GROUND + 8 + ((i * 53) % 22);
            return <path key={i} d={`M${x} ${y}h${5 + ((i * 29) % 15)}`} opacity={1 - (y - GROUND) / 44} />;
          })}
        </g>
      </svg>
    </div>
  );
}
