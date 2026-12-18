import { motion, useReducedMotion, type TargetAndTransition } from 'framer-motion';

export type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

const LABEL = 'Send message';

/** Time the UFO needs to lift every letter. The form waits at least this long. */
export const ABDUCTION_MS = 1500;

/** Time the UFO needs to leave once the message is delivered. */
export const DEPARTURE_MS = 950;

// Letters leave out of order, the last one at about 1.4s
const liftDelay = (i: number) => 0.32 + ((i * 5) % LABEL.length) * 0.045;

function Ufo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 56" className="block w-full overflow-visible">
      <path d="M38 27C38 8 82 8 82 27Z" fill="hsl(205 75% 74% / 0.8)" stroke="hsl(205 90% 90%)" strokeWidth="1.2" />
      <path d="M46 22C47 15 52 13 57 12" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="60" cy="32" rx="57" ry="13" fill="#3c4f86" />
      <path d="M3 32C3 25 28 19 60 19S117 25 117 32C104 27 84 25 60 25S16 27 3 32Z" fill="#8ea6d8" />
      <ellipse cx="60" cy="42" rx="24" ry="4" fill="hsl(45 90% 61%)" />
      {[16, 38, 60, 82, 104].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={[31, 33, 34, 33, 31][i]}
          r="3"
          fill={i % 2 ? 'hsl(14 95% 68%)' : 'hsl(47 100% 78%)'}
          className="ufo-light"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </svg>
  );
}

// Parked on the edge of the button, then overhead while sending, then away
const FLIGHT: Record<SendStatus, TargetAndTransition> = {
  idle: { x: 78, y: 12, scale: 0.62, rotate: 8, opacity: 1, transition: { type: 'spring', stiffness: 70, damping: 13 } },
  sending: { x: 0, y: -34, scale: 1, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 130, damping: 13 } },
  sent: {
    x: [0, -34, 120],
    y: [-34, -22, -430],
    scale: [1, 1.06, 0.06],
    rotate: [0, -10, 24],
    opacity: [1, 1, 0.9],
    transition: { duration: DEPARTURE_MS / 1000, times: [0, 0.28, 1], ease: ['easeOut', 'easeIn'] },
  },
  error: {
    x: [0, -14, 14, -10, 10, 78],
    y: [-34, -34, -34, -34, -34, 12],
    scale: [1, 1, 1, 1, 1, 0.62],
    rotate: [0, -12, 12, -8, 8, 8],
    opacity: 1,
    transition: { duration: 1.1 },
  },
};

/**
 * Submit button that gets its label abducted. A UFO beams the letters up while
 * the request is in flight, leaves with them once it succeeds, and drops them
 * back into place if it fails.
 */
export default function SendButton({ status }: { status: SendStatus }) {
  const reduced = useReducedMotion();
  const lifted = status === 'sending' || status === 'sent';
  const letters = LABEL.split('');
  const middle = (letters.length - 1) / 2;

  if (reduced) {
    return (
      <button type="submit" aria-disabled={lifted} className="btn-primary w-full">
        {status === 'sending' ? 'Sending…' : status === 'sent' ? 'Sent' : LABEL}
      </button>
    );
  }

  return (
    <div className="relative pt-14">
      <button
        type="submit"
        aria-label={status === 'sending' ? 'Sending message' : LABEL}
        aria-disabled={lifted}
        className={`relative flex h-14 w-full items-center justify-center rounded-full text-lg font-semibold transition-colors duration-500 ${
          lifted
            ? 'cursor-default bg-secondary text-foreground'
            : 'bg-primary text-primary-foreground hover:bg-[hsl(47_100%_74%)]'
        }`}
      >
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center text-base font-medium"
          initial={false}
          animate={{ opacity: status === 'sending' ? 1 : 0 }}
          transition={{ delay: status === 'sending' ? ABDUCTION_MS / 1000 - 0.1 : 0, duration: 0.3 }}
        >
          Sending…
        </motion.span>
      </button>

      {/* Tractor beam */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[18px] -ml-[120px] h-[90px] w-[240px]"
        style={{
          originY: 0,
          clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)',
          background: 'linear-gradient(hsl(47 100% 80% / 0.75), hsl(45 90% 61% / 0.12))',
        }}
        initial={false}
        animate={
          status === 'sending'
            ? {
                opacity: [0.6, 1],
                scaleY: 1,
                transition: {
                  scaleY: { delay: 0.2, duration: 0.25 },
                  opacity: { delay: 0.2, duration: 0.5, repeat: Infinity, repeatType: 'mirror' },
                },
              }
            : { opacity: 0, scaleY: 0, transition: { duration: 0.18 } }
        }
      />

      {/* The label sits above the beam so the letters stay bright as they rise */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex h-14 items-center justify-center whitespace-pre text-lg font-semibold">
        {letters.map((letter, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={false}
            animate={
              lifted
                ? {
                    x: (middle - i) * 8,
                    y: -78,
                    rotate: (i % 2 ? 1 : -1) * (50 + i * 9),
                    scale: 0.4,
                    opacity: [1, 1, 0],
                    color: '#ffe699',
                    transition: {
                      duration: 0.62,
                      delay: liftDelay(i),
                      ease: 'easeIn',
                      opacity: { duration: 0.62, delay: liftDelay(i), times: [0, 0.82, 1] },
                      color: { duration: 0.25 },
                    },
                  }
                : {
                    x: 0,
                    y: 0,
                    rotate: 0,
                    scale: 1,
                    opacity: 1,
                    color: '#0a1024',
                    transition: { type: 'spring', stiffness: 260, damping: 14, delay: status === 'error' ? 0.1 + i * 0.025 : 0 },
                  }
            }
          >
            {letter}
          </motion.span>
        ))}
      </span>

      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-2 -ml-[52px] w-[104px]">
        <motion.div initial={false} animate={FLIGHT[status]}>
          <div className="ufo-bob"><Ufo /></div>
        </motion.div>
      </div>
    </div>
  );
}
