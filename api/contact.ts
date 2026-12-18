import { z } from 'zod';

/**
 * POST /api/contact: forwards a portfolio enquiry to Telegram.
 *
 * Runs as a Vercel Function in production and through the dev middleware in
 * vite.config.ts locally. The bot token stays on the server; never give it a
 * VITE_ prefix, which would ship it to every visitor.
 */

const INTENTS = {
  recruiter: 'Recruiter',
  collaborator: 'Collaborator',
  other: 'Saying hello',
} as const;

const enquiry = z.object({
  intent: z.enum(['recruiter', 'collaborator', 'other']),
  name: z.string().trim().min(1, 'Please add your name.').max(100, 'Please keep your name under 100 characters.'),
  email: z.string().trim().max(200).email('That email address doesn’t look right.'),
  organisation: z.string().trim().max(150, 'Please keep this under 150 characters.').optional().default(''),
  message: z.string().trim().min(10, 'Please write at least a sentence.').max(3000, 'Please keep your message under 3,000 characters.'),
  // Hidden from people; only bots fill it in
  _gotcha: z.string().optional().default(''),
});

// Best effort: each warm server instance keeps its own count
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function isRateLimited(ip: string, now = Date.now()) {
  for (const [key, times] of recent) {
    if (now - times[times.length - 1] > WINDOW_MS) recent.delete(key);
  }
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

export async function POST(request: Request): Promise<Response> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return reply(415, { ok: false, error: 'bad_request' });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return reply(400, { ok: false, error: 'bad_request' });
  }

  const parsed = enquiry.safeParse(body);
  if (!parsed.success) {
    return reply(422, { ok: false, error: 'invalid', fields: parsed.error.flatten().fieldErrors });
  }
  const data = parsed.data;
  if (data._gotcha) return reply(200, { ok: true });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error('[contact] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set');
    return reply(503, { ok: false, error: 'not_configured' });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (isRateLimited(ip)) return reply(429, { ok: false, error: 'rate_limited' });

  // Sent as plain text (no parse_mode), so visitors can't inject formatting
  const text = [
    `🛸 New portfolio message (${INTENTS[data.intent]})`,
    '',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    ...(data.organisation ? [`From: ${data.organisation}`] : []),
    '',
    data.message,
  ].join('\n');

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      const detail = await response.json().catch(() => null);
      console.error('[contact] Telegram refused the message:', response.status, detail?.description);
      return reply(502, { ok: false, error: 'delivery_failed' });
    }
  } catch (error) {
    // Log the name only: some fetch errors include the URL, which holds the token
    console.error('[contact] Could not reach Telegram:', error instanceof Error ? error.name : 'unknown error');
    return reply(502, { ok: false, error: 'delivery_failed' });
  }

  return reply(200, { ok: true });
}
