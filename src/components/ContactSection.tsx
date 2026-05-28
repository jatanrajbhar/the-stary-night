import { motion } from 'framer-motion';

export default function ContactSection() {
  return (
    <section id="contact" className="py-14 px-6 bg-transparent">
      <div className="max-w-3xl mx-auto text-center">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-mono text-xs tracking-widest text-primary uppercase mb-4"
        >
          Contact
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-5xl font-bold tracking-tight mb-6"
        >
          Let's build something<br />
          <span className="text-gradient">together.</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-muted-foreground mb-10"
        >
          Open to opportunities and collaborations.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 font-mono text-sm animate-float-slow"
        >
          <a
            href="mailto:jatanrajbhar34@gmail.com"
            className="px-6 py-3 rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            jatanrajbhar34@gmail.com
          </a>
          <a
            href="https://linkedin.com/in/jatanrajbhar"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-md border border-border hover:border-primary/30 transition-colors"
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/jatanrajbhar"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-md border border-border hover:border-primary/30 transition-colors"
          >
            GitHub
          </a>
          <a
            href="/resume.html"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-md border border-primary/40 text-primary hover:bg-primary/10 transition-colors"
          >
            Resume
          </a>
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto mt-32 pt-8 border-t border-border flex items-center justify-between font-mono text-xs text-muted-foreground">
        <span>© 2026 Jatan Rajbhar</span>
        <span>Mumbai, India</span>
      </div>
    </section>
  );
}
