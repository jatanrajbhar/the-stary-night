import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const stats = [
  { value: '2+', label: 'Years Experience' },
  { value: '4+', label: 'Projects Shipped' },
  { value: '1st', label: 'State Powerlifting' },
];

const info = [
  { label: 'Location',    value: 'Mumbai, India' },
  { label: 'Education',   value: 'B.Sc. IT, Mumbai University' },
  { label: 'Role',        value: 'Developer @ GSC Intime Services' },
  { label: 'Focus',       value: 'Automation · Full-Stack · Data' },
];

export default function AboutSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  return (
    <section id="about" ref={ref} className="relative py-24 px-6">
      {/* Section header */}
      <div className="max-w-5xl mx-auto mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-mono text-xs tracking-widest text-primary uppercase mb-3">About</p>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Building tools that{' '}
            <span className="text-muted-foreground">matter.</span>
          </h2>
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 md:gap-5 mb-14"
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="p-5 md:p-7 rounded-xl border border-white/[0.07] bg-white/[0.025] backdrop-blur-sm text-center"
            >
              <div className="text-3xl md:text-4xl font-bold text-gradient mb-1.5">{s.value}</div>
              <div className="font-mono text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest">{s.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bio + info grid */}
        <div className="grid md:grid-cols-2 gap-10 items-start">
          <motion.div style={{ y: y1 }}>
            <p className="text-muted-foreground leading-relaxed mb-5">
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
            style={{ y: y2 }}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="rounded-xl border border-white/[0.07] bg-white/[0.025] backdrop-blur-sm overflow-hidden"
          >
            {info.map((item, i) => (
              <div
                key={item.label}
                className={`flex items-center justify-between px-6 py-4 hover:bg-primary/[0.04] transition-colors${i < info.length - 1 ? ' border-b border-white/[0.06]' : ''}`}
              >
                <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">{item.label}</span>
                <span className="text-sm font-medium text-right">{item.value}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
