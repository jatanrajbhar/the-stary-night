import { motion } from 'framer-motion';

const experiences = [
  {
    role: 'Developer',
    company: 'GSC Intime Services Pvt. Ltd.',
    period: 'Jan 2026 – Present',
    type: 'Full-time',
    points: [
      'Engineered Python automation tools reducing manual processing time for CAs',
      'Built full-stack Office Management Portal with Node.js, Express & MySQL',
      'Created advanced VBA macros for large financial dataset processing',
    ],
  },
  {
    role: 'System Analyst Intern',
    company: 'Jet Stream Solutions',
    period: 'Jun 2022 – Oct 2023',
    type: 'Internship',
    points: [
      'Identified system inefficiencies and designed targeted solutions',
      'Bridged communication between technical teams and business stakeholders',
    ],
  },
];

export default function ExperienceSection() {
  return (
    <section id="experience" className="py-24 px-6">
      <div className="max-w-4xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <p className="font-mono text-xs tracking-widest text-primary uppercase mb-3">Experience</p>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Where I've worked.</h2>
        </motion.div>

        {/* Timeline */}
        <div className="relative pl-7 md:pl-9">
          {/* Vertical line */}
          <div className="absolute left-0 top-2 bottom-2 w-px bg-gradient-to-b from-primary/50 via-border/60 to-transparent" />

          <div className="space-y-8">
            {experiences.map((exp, i) => (
              <motion.div
                key={exp.company}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="relative"
              >
                {/* Dot */}
                <div className="absolute -left-[29px] md:-left-[37px] top-[22px] w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-background" />

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] backdrop-blur-sm p-6 md:p-7 hover:border-primary/25 hover:bg-primary/[0.025] transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-5">
                    <div>
                      <h3 className="text-lg font-semibold mb-0.5">{exp.role}</h3>
                      <p className="text-sm text-primary/75 font-mono">{exp.company}</p>
                    </div>
                    <div className="flex sm:flex-col sm:items-end gap-2 shrink-0">
                      <span className="font-mono text-xs text-muted-foreground">{exp.period}</span>
                      <span className="inline-block font-mono text-[10px] px-2.5 py-0.5 rounded-full border border-primary/20 text-primary/65 bg-primary/[0.07]">
                        {exp.type}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {exp.points.map((point) => (
                      <li key={point} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <span className="mt-2 w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
