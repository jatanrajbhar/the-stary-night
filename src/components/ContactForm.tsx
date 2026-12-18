import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import SendButton, { ABDUCTION_MS, DEPARTURE_MS, type SendStatus } from './SendButton';
import { EMAIL } from '@/lib/profile';

const INTENTS = [
  { value: 'recruiter', label: 'I’m hiring', organisation: 'Company', placeholder: 'The role, the team, and what I’d be working on' },
  { value: 'collaborator', label: 'I want to collaborate', organisation: 'Project or organisation', placeholder: 'What you’re building and where you’d like help' },
  { value: 'other', label: 'Just saying hello', organisation: 'Company', placeholder: 'Anything at all' },
] as const;

type FieldName = 'name' | 'email' | 'organisation' | 'message';
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;
type Result = { ok: true } | { ok: false; fields?: Errors; text: string; offerEmail?: boolean };

const FIELDS: FieldName[] = ['name', 'email', 'organisation', 'message'];
const EMPTY: Values = { name: '', email: '', organisation: '', message: '' };

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = 'Please add your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = 'Please add an email address I can reply to.';
  if (values.message.trim().length < 10) errors.message = 'Please write at least a sentence.';
  return errors;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function postEnquiry(payload: Record<string, string>): Promise<Result> {
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    // Only an explicit ok counts, so an HTML fallback page can't look like success
    const body = await response.json().catch(() => null);
    if (response.ok && body?.ok === true) return { ok: true };
    if (response.status === 422 && body?.fields) {
      const fields: Errors = {};
      for (const key of FIELDS) {
        if (body.fields[key]?.[0]) fields[key] = body.fields[key][0];
      }
      if (Object.keys(fields).length) return { ok: false, fields, text: 'Please check the highlighted fields.' };
    }
    if (response.status === 429) return { ok: false, text: 'That’s a few messages in a row. Please wait ten minutes and try again.' };
  } catch {
    // Offline, blocked or timed out: same advice as a server failure
  }
  return { ok: false, text: 'Your message didn’t send, but it’s still here. Try again, or', offerEmail: true };
}

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1.5 text-base text-destructive">{error}</p>}
    </div>
  );
}

const SKY: [number, number][] = [[40, 150], [96, 92], [150, 128], [205, 70], [60, 40], [340, 160], [370, 60], [180, 190], [120, 24]];

function Delivered({ name, onReset }: { name: string; onReset: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The form was taller than this panel, so on phones it can land off screen
    panel.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    heading.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <motion.div ref={panel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex scroll-my-6 flex-col justify-end sm:min-h-[34rem] [@media(max-height:500px)]:min-h-0">
      <svg aria-hidden="true" viewBox="0 0 400 220" className="mb-8 w-full flex-1 overflow-visible [@media(max-height:500px)]:hidden">
        <g fill="hsl(var(--mist))">
          {SKY.map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 1.8 : 2.8} />)}
        </g>
        <motion.path
          d="M40 150L96 92L150 128L205 70L290 62"
          fill="none"
          stroke="hsl(var(--mist))"
          strokeOpacity="0.5"
          strokeWidth="1.2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay: 0.35 }}
        />
        {/* A new star where the UFO went */}
        {[46, 32, 20].map((r, i) => (
          <motion.circle
            key={r}
            cx="290"
            cy="62"
            r={r}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${r * 0.7} ${r * 0.35}`}
            initial={{ opacity: 0, scale: 0.2, rotate: 0 }}
            animate={{ opacity: 0.3 + i * 0.22, scale: 1, rotate: i % 2 ? -70 : 70 }}
            transition={{ duration: 1.1, delay: 0.08 * (3 - i), ease: 'easeOut' }}
          />
        ))}
        <motion.circle cx="290" cy="62" r="10" fill="hsl(47 100% 86%)" initial={{ scale: 0 }} animate={{ scale: [0, 1.8, 1] }} transition={{ duration: 0.6 }} />
      </svg>
      <h3 ref={heading} tabIndex={-1} className="break-words text-3xl leading-tight outline-none">
        Message delivered. Thank you, {name}.
      </h3>
      <p className="mt-3 text-lg text-muted-foreground">It’s on my phone now. I’ll reply to the email address you gave.</p>
      <button type="button" onClick={onReset} className="btn-quiet mt-6 self-start">Send another</button>
    </motion.div>
  );
}

export default function ContactForm() {
  const [intent, setIntent] = useState<(typeof INTENTS)[number]>(INTENTS[0]);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<SendStatus>('idle');
  const [failure, setFailure] = useState<{ text: string; offerEmail?: boolean } | null>(null);
  const [delivered, setDelivered] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const busy = status === 'sending' || status === 'sent';

  const showErrors = (next: Errors) => {
    setErrors(next);
    const first = FIELDS.find((key) => next[key]);
    if (first) form.current?.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    setFailure(null);
    const found = validate(values);
    if (Object.keys(found).length) {
      showErrors(found);
      return;
    }

    const gotcha = String(new FormData(event.currentTarget).get('_gotcha') ?? '');
    setErrors({});
    setStatus('sending');
    const [result] = await Promise.all([
      postEnquiry({ ...values, intent: intent.value, _gotcha: gotcha }),
      wait(ABDUCTION_MS),
    ]);

    if (result.ok === true) {
      setStatus('sent');
      await wait(DEPARTURE_MS);
      setDelivered(true);
      return;
    }
    setStatus('error');
    setFailure(result);
    if (result.fields) showErrors(result.fields);
  };

  const reset = () => {
    setValues(EMPTY);
    setStatus('idle');
    setDelivered(false);
  };

  const control = (name: FieldName) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    readOnly: busy,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
    onChange: (e: { target: { value: string } }) => {
      const { value } = e.target;
      setValues((current) => ({ ...current, [name]: value }));
      if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
    },
    className: 'field',
  });

  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(`Portfolio enquiry from ${values.name.trim()}`)}&body=${encodeURIComponent(values.message.trim().slice(0, 1500))}`;

  return (
    <div className="rounded-3xl border border-border bg-card p-5 sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {delivered ? (
          <Delivered key="delivered" name={values.name.trim().split(/\s+/)[0]} onReset={reset} />
        ) : (
          <motion.div key="form" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          <form ref={form} noValidate onSubmit={submit} className="relative space-y-5">
            <fieldset disabled={busy}>
              <legend className="mb-2 font-medium">What brings you here?</legend>
              <div className="flex flex-wrap gap-2">
                {INTENTS.map((option) => (
                  <label key={option.value} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="intent"
                      value={option.value}
                      checked={intent.value === option.value}
                      onChange={() => setIntent(option)}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-11 items-center rounded-full border border-input px-4 text-base font-medium transition-colors hover:border-mist peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="contact-name" label="Name" error={errors.name}>
                <input {...control('name')} type="text" autoComplete="name" maxLength={100} required />
              </Field>
              <Field id="contact-email" label="Email" error={errors.email}>
                <input {...control('email')} type="email" autoComplete="email" maxLength={200} required />
              </Field>
            </div>
            <Field id="contact-organisation" label={intent.organisation} optional error={errors.organisation}>
              <input {...control('organisation')} type="text" autoComplete="organization" maxLength={150} />
            </Field>
            <Field id="contact-message" label="Message" error={errors.message}>
              <textarea {...control('message')} rows={5} maxLength={3000} placeholder={intent.placeholder} required className="field resize-y" />
            </Field>

            {/* Only bots see and fill this in */}
            <div aria-hidden="true" className="sr-only">
              <label>Leave this empty<input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" /></label>
            </div>

            <SendButton status={status} />

            <p role="status" className={failure ? 'text-destructive' : 'sr-only'}>
              {status === 'sending' && 'Sending your message.'}
              {failure?.text}
              {failure?.offerEmail && (
                <> <a href={mailto} className="font-semibold underline underline-offset-4">email me instead</a>.</>
              )}
            </p>
          </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
