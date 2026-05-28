import { motion } from 'framer-motion';

const skillGroups = [
  { category: 'Languages', skills: ['Python', 'SQL', 'C++', 'JavaScript'] },
  { category: 'Backend', skills: ['Node.js', 'Express.js', 'REST APIs'] },
  { category: 'Frontend', skills: ['React.js', 'Tailwind CSS', 'HTML5', 'CSS3'] },
  { category: 'Database', skills: ['MySQL', 'Data Modeling'] },
  { category: 'Tools', skills: ['MS Excel (VBA)', 'Power BI', 'Git'] },
  { category: 'Libraries', skills: ['Pandas', 'PDF.js', 'pdf-lib'] },
];

export default function SkillsSection() {
  return (
    <section id="skills" className="py-14 px-6 bg-transparent">
      <div className="max-w-5xl mx-auto">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-mono text-xs tracking-widest text-primary uppercase mb-4"
        >
          Skills
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold tracking-tight mb-16"
        >
          Tech stack.
        </motion.h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {skillGroups.map((group, gi) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: gi * 0.08 }}
            >
              <h3 className="font-mono text-xs text-primary uppercase tracking-wider mb-4">
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 text-sm rounded-md border border-border bg-secondary/60 backdrop-blur-sm text-secondary-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/10 transition-all duration-300 cursor-default"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
