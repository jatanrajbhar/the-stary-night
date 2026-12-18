import Reveal from './Reveal';

/** A loaded barbell, seen from the front. */
function Barbell() {
  const plates = [
    { offset: 0, height: 84, color: 'hsl(var(--primary))' },
    { offset: 17, height: 84, color: 'hsl(var(--primary))' },
    { offset: 34, height: 62, color: 'hsl(var(--ember))' },
    { offset: 51, height: 42, color: 'hsl(var(--foreground))' },
  ];
  return (
    <svg aria-hidden="true" viewBox="0 0 400 88" className="block w-full max-w-md">
      <rect x="4" y="40" width="392" height="8" rx="4" fill="hsl(var(--mist))" />
      {plates.map(({ offset, height, color }) => (
        <g key={offset} fill={color}>
          <rect x={87 - offset} y={44 - height / 2} width="13" height={height} rx="4" />
          <rect x={300 + offset} y={44 - height / 2} width="13" height={height} rx="4" />
        </g>
      ))}
    </svg>
  );
}

export default function BackgroundSection() {
  return (
    <section id="education" className="section grid gap-14 md:grid-cols-2 md:gap-16">
      <Reveal>
        <h2 className="text-3xl md:text-4xl">Education</h2>
        <h3 className="mt-6 text-2xl leading-snug">Sathaye College, University of Mumbai</h3>
        <p className="mt-1 text-lg">B.Sc. in Information Technology, CGPA 7.25</p>
        <p className="text-muted-foreground">2022 to 2025</p>
        <p className="mt-4 max-w-md text-muted-foreground">
          Coursework in data structures and algorithms, object-oriented programming, databases, operating systems, computer networks and software engineering.
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <h2 className="text-3xl md:text-4xl">Away from the keyboard</h2>
        <div className="mt-6"><Barbell /></div>
        <p className="mt-6 max-w-md text-lg">
          Silver medallist at the Maharashtra State Powerlifting Championship, 2024.
        </p>
        <p className="mt-2 max-w-md text-muted-foreground">
          I captained my college team in 2024–2025 and led it to second place at the State Inter-Collegiate Games.
        </p>
      </Reveal>
    </section>
  );
}
