import { motion } from 'framer-motion';

const skillGroups = [
  { category: 'Languages',  skills: ['Python', 'SQL', 'C++', 'JavaScript'] },
  { category: 'Backend',    skills: ['Node.js', 'Express.js', 'REST APIs'] },
  { category: 'Frontend',   skills: ['React.js', 'Tailwind CSS', 'HTML5', 'CSS3'] },
  { category: 'Database',   skills: ['MySQL', 'Data Modeling'] },
  { category: 'Tools',      skills: ['MS Excel (VBA)', 'Power BI', 'Git'] },
  { category: 'Libraries',  skills: ['Pandas', 'PDF.js', 'pdf-lib'] },
];

export default function SkillsSection() {
  return (
    <section id="skills" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <p className="font-mono text-xs tracking-widest text-primary uppercase mb-3">Skills</p>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Tech stack.</h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {skillGroups.map((group, gi) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: gi * 0.07 }}
              className="rounded-xl border border-white/[0.07] bg-white/[0.025] backdrop-blur-sm p-5"
            >
              <h3 className="font-mono text-[10px] text-primary uppercase tracking-widest mb-4">
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 text-xs rounded-lg border border-white/[0.07] bg-white/[0.03] text-muted-foreground hover:border-primary/35 hover:text-primary hover:bg-primary/[0.07] transition-all duration-200 cursor-default"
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
