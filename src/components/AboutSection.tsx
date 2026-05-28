import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

export default function AboutSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [80, -80]);

  return (
    <section id="about" ref={ref} className="relative py-14 px-6 bg-transparent">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
        <motion.div style={{ y }}>
          <p className="font-mono text-xs tracking-widest text-primary uppercase mb-4">About</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
            Building tools that<br />
            <span className="text-muted-foreground">matter.</span>
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Results-driven B.Sc. IT graduate currently developing Python automation tools
            to streamline chartered accountant workflows at a fintech firm. Proficient in
            SQL, Python, JavaScript, and modern web technologies.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Beyond code, I'm a state-level powerlifting medalist — discipline and consistency
            drive everything I do.
          </p>
        </motion.div>

        <motion.div
          style={{ y: useTransform(scrollYProgress, [0, 1], [-40, 40]) }}
          className="space-y-4"
        >
          {[
            { label: 'Location', value: 'Mumbai, India' },
            { label: 'Education', value: 'B.Sc. IT, Mumbai University' },
            { label: 'Current Role', value: 'Developer @ GSC Intime Services' },
            { label: 'Focus', value: 'Automation · Full-Stack · Data' },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex justify-between items-baseline border-b border-border/60 pb-3 hover:border-primary/40 transition-colors duration-300"
            >
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">{item.label}</span>
              <span className="text-sm font-medium">{item.value}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
