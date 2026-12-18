import Reveal from './Reveal';

const facts = [
  { label: 'Now', value: 'Software Developer at GSC Intime Services' },
  { label: 'Based in', value: 'Mumbai, India' },
  { label: 'Degree', value: 'B.Sc. in Information Technology, University of Mumbai' },
  { label: 'Works in', value: 'TypeScript, Python, Node.js, PostgreSQL, React' },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative bg-gradient-to-b from-background to-transparent to-60%">
      <div className="section grid gap-12 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16">
        <Reveal>
          <h2 className="section-title">I build tools people use every working day.</h2>
          <div className="mt-6 max-w-[38rem] space-y-4 text-lg text-muted-foreground">
            <p>
              I have over a year of experience shipping production software: a reconciliation pipeline that checks 10,000+ records a session, an office platform with 15+ daily users, and a learning platform with 61 data models and 369 automated tests.
            </p>
            <p>
              I’m comfortable across the whole stack. I design the schema, write the API and build the interface, then stay for the rollout to fix what real use turns up.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <dl className="divide-y divide-border border-y border-border">
            {facts.map((fact) => (
              <div key={fact.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 py-4">
                <dt className="text-muted-foreground">{fact.label}</dt>
                <dd className="font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
