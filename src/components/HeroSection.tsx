import { motion } from 'framer-motion';

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-transparent">
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-mono text-sm tracking-widest text-muted-foreground uppercase mb-4 animate-shimmer"
        >
          Developer · Builder · Athlete
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-none mb-6"
        >
          Jatan{' '}
          <span className="text-gradient">Rajbhar</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
        >
          Full-stack developer crafting automation tools, web applications, and data-driven solutions.
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex items-center justify-center gap-6 font-mono text-sm"
        >
          <a href="#projects" className="text-primary hover:underline underline-offset-4 transition-colors">
            View Work
          </a>
          <span className="text-border">—</span>
          <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">
            Get in Touch
          </a>
        </motion.div>

      </div>


    </section>
  );
}
