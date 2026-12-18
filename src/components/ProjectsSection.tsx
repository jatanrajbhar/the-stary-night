import type { ReactNode } from 'react';
import Reveal from './Reveal';
import ArrowIcon from './ArrowIcon';
import { AcademyDiagram, MarketDiagram, ReconciliationDiagram } from './ProjectDiagrams';

interface Project {
  title: string;
  stack: string;
  summary: string;
  details: string[];
  links: { label: string; href: string }[];
  diagram: ReactNode;
}

const academy: Project = {
  title: 'Webwright Academy',
  stack: 'TypeScript, Next.js, NestJS, PostgreSQL',
  summary: 'A production learning platform, built as one TypeScript monorepo: a public site, a student portal and an admin panel on a shared API.',
  details: [
    'Lecture quizzes, live classes, verifiable PDF certificates and Razorpay checkout with GST invoicing',
    'Role-based admin access with mandatory two-factor authentication',
    '369 automated tests, deployed with Docker on Vercel, Railway and Supabase',
  ],
  links: [
    { label: 'Visit the site', href: 'https://site-sooty-five-44.vercel.app/' },
    { label: 'GitHub', href: 'https://github.com/jatanrajbhar/Learning-management-system' },
  ],
  diagram: <AcademyDiagram />,
};

const others: Project[] = [
  {
    title: 'GST 2B Reconciliation Tool',
    stack: 'Python, Pandas, Streamlit, Tkinter',
    summary: 'Matches GSTR-2B returns, e-\u2060invoice JSON and purchase registers across 10,000+ rows a session. In daily production use.',
    details: [
      'Tolerance-based fuzzy matching on invoice numbers, dates and tax values',
      'Colour-coded reports, from a desktop client and a web app that share one core',
    ],
    links: [
      { label: 'Open the app', href: 'https://gstreconciliationweb-2uyaad7pked3f7opgmwvd2.streamlit.app/' },
      { label: 'GitHub', href: 'https://github.com/jatanrajbhar/E-Invoice-Reconciliation-Tool' },
    ],
    diagram: <ReconciliationDiagram />,
  },
  {
    title: 'Twitter Market Intel',
    stack: 'Python, Selenium, Pandas, scikit-learn',
    summary: 'Reads Indian stock-market discussion on X across 22 hashtags, without a paid API, and scores its sentiment.',
    details: [
      'Concurrent Selenium workers, with two-layer removal of bots and spam over Parquet storage',
      'Engagement-weighted TF-IDF sentiment with a negation-aware lexicon, at 95% confidence',
    ],
    links: [{ label: 'GitHub', href: 'https://github.com/jatanrajbhar/Twitter_market_intel' }],
    diagram: <MarketDiagram />,
  },
];

const earlier = [
  { title: 'PDF Redact & Merge', note: 'Redacts and merges PDFs entirely in the browser, with no uploads', href: 'https://redact-and-merge-tool.vercel.app/' },
  { title: 'Zepto & Ola data analysis', note: 'SQL analysis of e-commerce and ride-hailing datasets', href: 'https://github.com/jatanrajbhar/Data_Analyst_Portfolio_Project_On_Zepto' },
];

function Details({ project }: { project: Project }) {
  return (
    <>
      <h3 className="text-[1.75rem] leading-tight">{project.title}</h3>
      <p className="mt-2 text-mist">{project.stack}</p>
      <p className="mt-4 text-lg">{project.summary}</p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground marker:text-primary">
        {project.details.map((detail) => <li key={detail}>{detail}</li>)}
      </ul>
      <p className="mt-auto flex flex-wrap gap-x-7 gap-y-2 pt-6">
        {project.links.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.label}: ${project.title}`} className="link">
            {link.label} <ArrowIcon />
          </a>
        ))}
      </p>
    </>
  );
}

export default function ProjectsSection() {
  return (
    <section id="projects" className="section">
      <Reveal>
        <h2 className="section-title">Projects</h2>
      </Reveal>

      <Reveal className="mt-12">
        <article className="grid overflow-hidden rounded-3xl bg-card/95 lg:grid-cols-2">
          <div className="flex items-center bg-cobalt p-5 sm:p-10">{academy.diagram}</div>
          <div className="flex flex-col p-6 sm:p-10"><Details project={academy} /></div>
        </article>
      </Reveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {others.map((project, i) => (
          <Reveal key={project.title} delay={i * 0.1} className="h-full min-w-0">
            <article className="flex h-full flex-col rounded-3xl bg-card/95 p-6 sm:p-10">
              <div className="mb-8">{project.diagram}</div>
              <Details project={project} />
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-14">
        <h3 className="text-2xl">Earlier work</h3>
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {earlier.map((item) => (
            <li key={item.title}>
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="grid gap-x-8 py-4 transition-colors hover:text-primary md:grid-cols-[16rem_minmax(0,1fr)_auto] md:items-center">
                <span className="text-lg font-semibold">{item.title}</span>
                <span className="text-muted-foreground">{item.note}</span>
                <span className="hidden text-primary md:block"><ArrowIcon /></span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
