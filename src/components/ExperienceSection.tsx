import { motion } from 'framer-motion';
import Reveal from './Reveal';
import ArrowIcon from './ArrowIcon';

const bars = [
  { label: 'By hand', time: '4 hours', width: 100, color: 'bg-cobalt' },
  { label: 'With the engine', time: 'under 20 minutes', width: (20 / 240) * 100, color: 'bg-primary' },
];

/** 4 hours against 20 minutes, drawn to scale. */
function BeforeAfter() {
  return (
    <figure className="rounded-2xl bg-card/90 p-6 sm:p-8">
      <figcaption className="font-heading text-2xl leading-snug">Time to reconcile GST and <span className="whitespace-nowrap">e-invoices</span></figcaption>
      <div className="mt-6 space-y-5">
        {bars.map((bar, i) => (
          <div key={bar.label}>
            <div className="mb-2 flex flex-wrap justify-between gap-x-4">
              <span className="text-muted-foreground">{bar.label}</span>
              <span className="font-semibold">{bar.time}</span>
            </div>
            <motion.div
              className={`h-5 rounded-full ${bar.color}`}
              style={{ width: `${bar.width}%`, originX: 0 }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.2 + i * 0.25, ease: [0.2, 0.7, 0.2, 1] }}
            />
          </div>
        ))}
      </div>
    </figure>
  );
}

export default function ExperienceSection() {
  return (
    <section id="experience" className="section">
      <Reveal>
        <h2 className="section-title">Experience</h2>
      </Reveal>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal>
          <h3 className="text-2xl leading-snug">GSC Intime Services Pvt. Ltd.</h3>
          <p className="mt-1 text-lg">Software Developer</p>
          <p className="text-muted-foreground">January 2026 to present, Mumbai</p>
          <div className="mt-8"><BeforeAfter /></div>
        </Reveal>
        <Reveal delay={0.1}>
          <ul className="divide-y divide-border text-lg text-muted-foreground [&>li:first-child]:pt-0 [&>li]:py-5 [&_strong]:font-semibold [&_strong]:text-foreground">
            <li>
              <strong>Reconciliation engine.</strong> Designed and shipped the company-wide GST 2B and <span className="whitespace-nowrap">e-invoice</span> pipeline in Python and Pandas. It cross-validates 10,000+ records per session.
            </li>
            <li>
              <strong>Office Management Portal.</strong> Built and deployed it with Node.js, Express and MySQL for 15+ internal users, replacing 4 separate tools with one platform and real-time dashboards.{' '}
              <a href="https://jatanofficeportal.vercel.app" target="_blank" rel="noopener noreferrer" className="link">Open the portal <ArrowIcon /></a>
            </li>
            <li>
              <strong>Financial reporting.</strong> Automated recurring reports with Excel VBA, cutting monthly turnaround by about 60% and removing repetitive data entry.
            </li>
            <li>
              <strong>Requirements to rollout.</strong> Turned compliance rules into technical specifications with finance stakeholders, then owned rollout, onboarding and improvements from production feedback.
            </li>
          </ul>
        </Reveal>
      </div>

      <Reveal className="mt-14 grid gap-4 border-t border-border pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h3 className="text-2xl leading-snug">Jet Stream Solutions</h3>
          <p className="mt-1 text-lg">System Analyst Intern, part-time</p>
          <p className="text-muted-foreground">June 2022 to October 2023, Mumbai</p>
        </div>
        <p className="text-lg text-muted-foreground">
          Analysed and documented inefficiencies across internal workflows, producing the requirement specifications used to scope and prioritise development work.
        </p>
      </Reveal>
    </section>
  );
}
