import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { RESUME } from '@/lib/profile';

const links = [
  { label: 'About', id: 'about' },
  { label: 'Experience', id: 'experience' },
  { label: 'Projects', id: 'projects' },
  { label: 'Skills', id: 'skills' },
  { label: 'Contact', id: 'contact' },
];

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      {open ? <path d="M4 4L16 16M16 4L4 16" /> : <path d="M3 6H17M3 10H17M3 14H17" />}
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const line = window.innerHeight * 0.4;
      const passed = links.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);
      setActive(passed[passed.length - 1]?.id ?? '');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? 'bg-background' : 'bg-transparent'}`}>
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" onClick={() => setOpen(false)} aria-label="Jatan Rajbhar, back to top" className="-m-2 p-2 font-heading text-2xl">
          JR<span className="text-primary">.</span>
        </a>

        <div className="hidden items-center gap-1 rounded-full bg-background/70 py-1.5 pl-3 pr-1.5 md:flex">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              aria-current={active === link.id ? 'true' : undefined}
              className={`rounded-full px-3 py-1.5 text-base font-medium transition-colors hover:text-primary ${active === link.id ? 'text-primary' : 'text-foreground'}`}
            >
              {link.label}
            </a>
          ))}
          <a href={RESUME} target="_blank" rel="noopener noreferrer" className="ml-2 rounded-full bg-primary px-4 py-1.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-[hsl(47_100%_74%)]">
            Resume
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-background/60 md:hidden"
        >
          <HamburgerIcon open={open} />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto md:hidden"
          >
            <div className="flex flex-col px-5 pb-6 sm:px-8">
              {links.map((link) => (
                <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)} className="border-b border-border py-3.5 font-heading text-2xl">
                  {link.label}
                </a>
              ))}
              <a href={RESUME} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="btn-primary mt-5">
                Resume
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
