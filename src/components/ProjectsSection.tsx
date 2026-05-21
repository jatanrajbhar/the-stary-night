import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const projects = [
  {
    title: 'GST 2B Reconciliation Tool',
    tech: ['Python', 'Pandas', 'Tkinter'],
    description:
      'Portable desktop app for automated GST and E-Invoice reconciliation, validating transactions across multiple document types.',
    year: '2026',
    link: 'https://github.com/jatanrajbhar/GST_Reconciliation_Application',
    linkLabel: 'GitHub',
  },
  {
    title: 'Office Management Portal',
    tech: ['Node.js', 'Express', 'MySQL'],
    description:
      'SPA for internal office management — task tracking, calendar events, leave requests, and team dashboards via REST API.',
    year: '2026',
    link: 'https://jatanofficeportal.vercel.app/',
    linkLabel: 'Live Demo',
  },
  {
    title: 'PDF Redact & Merge Tool',
    tech: ['PDF.js', 'pdf-lib', 'Tailwind CSS'],
    description:
      'Fully client-side browser app for PDF redaction and merging with zero server uploads, ensuring complete data privacy.',
    year: '2025',
    link: 'https://redact-and-merge-tool.vercel.app/',
    linkLabel: 'Live Demo',
  },
  {
    title: 'Zepto & OLA Data Analytics',
    tech: ['SQL', 'Data Cleaning', 'Power BI'],
    description:
      'End-to-end analytics on real-world e-commerce and ride-hailing datasets with advanced SQL queries and BI dashboards.',
    year: '2024',
    link: 'https://github.com/jatanrajbhar/Data_Analyst_Portfolio_Project_On_Zepto',
    linkLabel: 'GitHub',
  },
];

function ArrowUpRight() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 11L11 2M11 2H5M11 2V8" />
    </svg>
  );
}

function ProjectCard({ project, index }: { project: typeof projects[0]; index: number }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const y = useTransform(scrollYProgress, [0, 1], [50, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.45], [0, 1]);

  return (
    <motion.div
      ref={ref}
      style={{ y, opacity }}
      className="group relative flex flex-col rounded-xl border border-white/[0.07] bg-white/[0.025] backdrop-blur-sm p-6 md:p-7 hover:border-primary/30 hover:bg-primary/[0.02] transition-all duration-400 overflow-hidden"
    >
      {/* Top gradient accent line — appears on hover */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary/55 transition-all duration-500" />

      {/* Number + year */}
      <div className="flex items-center justify-between mb-5">
        <span className="font-mono text-xs text-primary/50 tabular-nums">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-mono text-xs text-muted-foreground/40">{project.year}</span>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold mb-3 group-hover:text-primary transition-colors duration-300 leading-snug">
        {project.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-6">
        {project.description}
      </p>

      {/* Footer: chips + link */}
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {project.tech.map((t) => (
            <span
              key={t}
              className="font-mono text-[10px] px-2 py-0.5 rounded border border-border/50 text-muted-foreground/70 bg-secondary/30"
            >
              {t}
            </span>
          ))}
        </div>
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-primary transition-colors shrink-0"
        >
          {project.linkLabel}
          <ArrowUpRight />
        </a>
      </div>
    </motion.div>
  );
}

export default function ProjectsSection() {
  return (
    <section id="projects" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <p className="font-mono text-xs tracking-widest text-primary uppercase mb-3">Projects</p>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Selected work.</h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-5">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
