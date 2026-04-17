import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const projects = [
  {
    title: 'GST 2B Reconciliation Tool',
    tech: 'Python · Pandas · Tkinter',
    description: 'Portable desktop app for automated GST and E-Invoice reconciliation, validating transactions across multiple document types.',
    year: '2026',
    link: 'https://github.com/jatanrajbhar/GST_Reconciliation_Application',
    linkLabel: 'GitHub',
  },
  {
    title: 'Office Management Portal',
    tech: 'Node.js · Express · MySQL',
    description: 'SPA for internal office management — task tracking, calendar events, leave requests, and team dashboards via REST API.',
    year: '2026',
    link: 'https://jatanofficeportal.vercel.app/',
    linkLabel: 'Live Demo',
  },
  {
    title: 'PDF Redact & Merge Tool',
    tech: 'PDF.js · pdf-lib · Tailwind CSS',
    description: 'Fully client-side browser app for PDF redaction and merging with zero server uploads, ensuring data privacy.',
    year: '2025',
    link: 'https://redact-and-merge-tool.vercel.app/',
    linkLabel: 'Live Demo',
  },
  {
    title: 'Zepto & OLA Data Analytics',
    tech: 'SQL · Data Cleaning · BI',
    description: 'End-to-end analytics on real-world e-commerce and ride-hailing datasets with advanced SQL queries.',
    year: '2024',
    link: 'https://github.com/jatanrajbhar/Data_Analyst_Portfolio_Project_On_Zepto',
    linkLabel: 'GitHub',
  },
];

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 11.5L11.5 2.5M11.5 2.5H5.5M11.5 2.5V8.5" />
    </svg>
  );
}

function ProjectCard({ project, index }: { project: typeof projects[0]; index: number }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);

  return (
    <motion.div
      ref={ref}
      style={{ y, opacity }}
      className="group relative p-6 md:p-8 rounded-lg border border-border bg-card/60 backdrop-blur-sm hover:border-primary/50 hover:animate-glow-pulse transition-colors duration-500 flex flex-col"
    >
      <div className="flex items-baseline justify-between mb-4">
        <span className="font-mono text-xs text-primary">{String(index + 1).padStart(2, '0')}</span>
        <span className="font-mono text-xs text-muted-foreground">{project.year}</span>
      </div>
      <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
        {project.title}
      </h3>
      <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1">{project.description}</p>
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-muted-foreground">{project.tech}</p>
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          {project.linkLabel}
          <ArrowIcon />
        </a>
      </div>
    </motion.div>
  );
}

export default function ProjectsSection() {
  return (
    <section id="projects" className="py-14 px-6 bg-transparent">
      <div className="max-w-5xl mx-auto">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-mono text-xs tracking-widest text-primary uppercase mb-4"
        >
          Projects
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold tracking-tight mb-16"
        >
          Selected work.
        </motion.h2>

        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
