import { motion } from 'framer-motion';

const experiences = [
  {
    role: 'Developer',
    company: 'GSC Intime Services Pvt. Ltd.',
    period: 'Jan 2026 – Present',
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
    points: [
      'Identified system inefficiencies and designed targeted solutions',
      'Bridged communication between technical teams and business stakeholders',
    ],
  },
];

export default function ExperienceSection() {
  return (
    <section id="experience" className="py-14 px-6 bg-transparent">
      <div className="max-w-4xl mx-auto">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-mono text-xs tracking-widest text-primary uppercase mb-4"
        >
          Experience
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold tracking-tight mb-16"
        >
          Where I've worked.
        </motion.h2>

        <div className="space-y-16">
          {experiences.map((exp, i) => (
            <motion.div
              key={exp.company}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="line-accent pl-6"
            >
              <div className="flex flex-col md:flex-row md:items-baseline md:justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold">{exp.role}</h3>
                  <p className="text-muted-foreground text-sm">{exp.company}</p>
                </div>
                <span className="font-mono text-xs text-muted-foreground mt-1 md:mt-0">
                  {exp.period}
                </span>
              </div>
              <ul className="space-y-2">
                {exp.points.map((point) => (
                  <li key={point} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-1.5 shrink-0">›</span>
                    {point}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
