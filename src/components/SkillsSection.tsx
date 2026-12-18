import { motion } from 'framer-motion';
import Reveal from './Reveal';

type Point = [x: number, y: number];
type Line = [from: number, to: number]; // star indexes

interface Constellation {
  title: string;
  /** Core skills are drawn as bright stars */
  stars: { name: string; bright?: boolean }[];
  /** Placement on the shared 1200 x 620 chart for wide screens */
  wide: { title: Point; at: Point[]; lines: Line[] };
  /** Placement on this constellation's own 340-wide chart for phones and tablets */
  phone: { height: number; at: Point[]; lines?: Line[] };
}

const constellations: Constellation[] = [
  {
    title: 'Languages',
    stars: [{ name: 'Python', bright: true }, { name: 'SQL' }, { name: 'JavaScript' }, { name: 'TypeScript', bright: true }, { name: 'C++' }],
    wide: {
      title: [30, 46],
      at: [[70, 190], [130, 110], [215, 150], [190, 235], [70, 275]],
      lines: [[1, 0], [1, 2], [2, 3], [3, 0], [0, 4]],
    },
    phone: { height: 215, at: [[40, 110], [110, 30], [215, 68], [190, 160], [60, 195]] },
  },
  {
    title: 'Backend',
    stars: [{ name: 'Node.js', bright: true }, { name: 'Express.js' }, { name: 'NestJS' }, { name: 'REST APIs' }, { name: 'Prisma ORM' }, { name: 'BullMQ' }, { name: 'Socket.IO' }],
    wide: {
      title: [400, 46],
      at: [[430, 170], [490, 100], [545, 205], [615, 140], [630, 262], [715, 200], [460, 278]],
      lines: [[1, 0], [0, 2], [1, 3], [2, 3], [3, 5], [2, 4], [0, 6]],
    },
    phone: { height: 245, at: [[40, 110], [95, 30], [165, 145], [220, 72], [190, 225], [262, 172], [55, 208]] },
  },
  {
    title: 'Frontend',
    stars: [{ name: 'React.js', bright: true }, { name: 'Next.js' }, { name: 'Tailwind CSS' }, { name: 'HTML5' }, { name: 'CSS3' }],
    wide: {
      title: [860, 46],
      at: [[960, 120], [1070, 170], [1030, 250], [880, 195], [915, 278]],
      lines: [[0, 1], [1, 2], [0, 3], [3, 4], [4, 2]],
    },
    phone: { height: 210, at: [[130, 35], [240, 85], [205, 160], [40, 105], [75, 190]] },
  },
  {
    title: 'Databases and data',
    stars: [{ name: 'PostgreSQL', bright: true }, { name: 'MySQL' }, { name: 'Redis' }, { name: 'Schema design' }, { name: 'Query optimisation' }, { name: 'Pandas', bright: true }, { name: 'NumPy' }, { name: 'scikit-learn' }, { name: 'ETL' }],
    wide: {
      title: [30, 372],
      at: [[80, 440], [60, 525], [195, 490], [150, 585], [270, 420], [335, 505], [480, 455], [470, 545], [345, 590]],
      lines: [[0, 1], [0, 2], [1, 3], [2, 3], [0, 4], [4, 5], [5, 6], [5, 7], [5, 8]],
    },
    phone: {
      height: 365,
      at: [[40, 65], [35, 150], [185, 105], [110, 180], [180, 22], [80, 265], [230, 232], [210, 310], [55, 345]],
      lines: [[0, 1], [0, 2], [1, 3], [2, 3], [0, 4], [3, 5], [5, 6], [5, 7], [5, 8]],
    },
  },
  {
    title: 'Tools and practices',
    stars: [{ name: 'Git' }, { name: 'Docker' }, { name: 'CI/CD' }, { name: 'Linux' }, { name: 'Unit and integration testing' }, { name: 'Agile' }, { name: 'Selenium' }, { name: 'Power BI' }, { name: 'Excel VBA' }],
    wide: {
      title: [670, 372],
      at: [[690, 450], [790, 415], [760, 515], [875, 470], [700, 590], [970, 415], [985, 515], [1080, 455], [1060, 580]],
      lines: [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [3, 6], [5, 7], [6, 8]],
    },
    phone: { height: 310, at: [[35, 72], [115, 25], [80, 150], [185, 98], [45, 290], [265, 35], [205, 175], [262, 125], [228, 240]] },
  },
];

function Star({ x, y, name, bright, size }: { x: number; y: number; name: string; bright?: boolean; size: number }) {
  return (
    <g>
      {bright && <circle cx={x} cy={y} r="13" fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeDasharray="8 5.6" strokeLinecap="round" opacity="0.6" />}
      <circle cx={x} cy={y} r={bright ? 6.5 : 4} fill={bright ? 'hsl(var(--primary))' : 'hsl(var(--mist))'} />
      <text
        x={x + (bright ? 22 : 13)}
        y={y + 6}
        fontSize={bright ? size * 1.15 : size}
        fontWeight={bright ? 700 : 500}
        fill="hsl(var(--foreground))"
        stroke="hsl(var(--background))"
        strokeWidth="6"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {name}
      </text>
    </g>
  );
}

function Stars({ stars, at, lines, size, delay = 0 }: { stars: Constellation['stars']; at: Point[]; lines: Line[]; size: number; delay?: number }) {
  return (
    <>
      {lines.map(([a, b]) => (
        <motion.path
          key={`${a}-${b}`}
          d={`M${at[a][0]} ${at[a][1]}L${at[b][0]} ${at[b][1]}`}
          stroke="hsl(var(--mist))"
          strokeOpacity="0.45"
          strokeWidth="1.4"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: delay + a * 0.05 }}
        />
      ))}
      {stars.map((star, i) => <Star key={star.name} {...star} x={at[i][0]} y={at[i][1]} size={size} />)}
    </>
  );
}

export default function SkillsSection() {
  return (
    <section id="skills" className="section">
      <Reveal className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <h2 className="section-title">Skills</h2>
        <p className="max-w-md text-lg text-muted-foreground">The bright stars are the core of my stack. The rest I use around them.</p>
      </Reveal>

      {/* Wide screens: one chart */}
      <svg viewBox="0 0 1200 620" aria-hidden="true" className="star-chart mt-10 hidden w-full lg:block">
        {constellations.map(({ title, stars, wide }, i) => (
          <g key={title} className="constellation">
            <rect x={wide.title[0] - 20} y={wide.title[1] - 32} width={Math.max(...wide.at.map(([x]) => x)) - wide.title[0] + 130} height="290" fill="transparent" />
            <Stars stars={stars} at={wide.at} lines={wide.lines} size={17} delay={i * 0.12} />
            <text x={wide.title[0]} y={wide.title[1]} fontSize="24" fill="hsl(var(--primary))" className="font-heading">{title}</text>
          </g>
        ))}
      </svg>

      {/* Phones and tablets: a chart per constellation */}
      <div aria-hidden="true" className="mt-10 grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:hidden">
        {constellations.map(({ title, stars, wide, phone }) => (
          <div key={title}>
            <p className="font-heading text-2xl text-primary">{title}</p>
            <svg viewBox={`0 0 340 ${phone.height}`} className="mt-3 w-full max-w-md">
              <Stars stars={stars} at={phone.at} lines={phone.lines ?? wide.lines} size={16} />
            </svg>
          </div>
        ))}
      </div>

      {/* The same content as plain lists for screen readers */}
      <div className="sr-only">
        {constellations.map(({ title, stars }) => (
          <div key={title}>
            <h3>{title}</h3>
            <ul>{stars.map(({ name }) => <li key={name}>{name}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
