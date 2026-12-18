import ContactForm from './ContactForm';
import Reveal from './Reveal';
import ArrowIcon from './ArrowIcon';
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '@/lib/profile';

const links = [
  { label: 'LinkedIn', href: LINKEDIN },
  { label: 'GitHub', href: GITHUB },
  { label: 'Resume (PDF)', href: RESUME },
];

export default function ContactSection() {
  return (
    <section id="contact" className="relative overflow-x-clip">
      {/* Quiets the paint behind the text, as in the hero */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-background/80 lg:bg-transparent lg:bg-[linear-gradient(to_right,hsl(var(--background)/0.84)_30%,hsl(var(--background)/0.15)_80%)] [mask-image:linear-gradient(transparent,black_10rem)]"
      />
      <div className="section grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28">
          <h2 className="section-title">Hiring, or building something?</h2>
          <p className="mt-5 max-w-md text-lg">
            Tell me about the role or the project. This form goes straight to my phone, so I’ll see your message quickly.
          </p>
          <p className="mt-8">
            <a href={`mailto:${EMAIL}`} className="link break-all text-lg">{EMAIL}</a>
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="link">
                  {link.label} <ArrowIcon />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
