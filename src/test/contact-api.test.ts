// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../api/contact';

const valid = { intent: 'recruiter', name: 'Asha', email: 'asha@example.com', organisation: 'Acme', message: 'We have a backend role open.' };

let visitor = 0;
const send = (body: unknown, ip = `10.0.0.${++visitor}`) =>
  POST(new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }));

const telegram = vi.fn();

beforeEach(() => {
  telegram.mockReset().mockImplementation(async () => Response.json({ ok: true }));
  vi.stubGlobal('fetch', telegram);
  vi.stubEnv('TELEGRAM_BOT_TOKEN', 'test-token');
  vi.stubEnv('TELEGRAM_CHAT_ID', '42');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('POST /api/contact', () => {
  it('forwards a valid enquiry to Telegram', async () => {
    const response = await send(valid);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });

    const [url, init] = telegram.mock.calls[0];
    const payload = JSON.parse(init.body);
    expect(url).toBe('https://api.telegram.org/bottest-token/sendMessage');
    expect(payload.chat_id).toBe('42');
    expect(payload.parse_mode).toBeUndefined();
    for (const text of ['Recruiter', 'Asha', 'asha@example.com', 'Acme', valid.message]) expect(payload.text).toContain(text);
  });

  it('reports invalid fields without calling Telegram', async () => {
    const response = await send({ ...valid, email: 'nope', message: 'hi' });
    expect(response.status).toBe(422);
    expect(Object.keys((await response.json()).fields)).toEqual(['email', 'message']);
    expect(telegram).not.toHaveBeenCalled();
  });

  it('rejects malformed JSON', async () => {
    expect((await send('{oops')).status).toBe(400);
  });

  it('quietly drops submissions that fill the hidden field', async () => {
    expect((await send({ ...valid, _gotcha: 'spam' })).status).toBe(200);
    expect(telegram).not.toHaveBeenCalled();
  });

  it('does not claim success when Telegram is not configured', async () => {
    vi.stubEnv('TELEGRAM_BOT_TOKEN', '');
    expect((await send(valid)).status).toBe(503);
  });

  it('does not claim success when Telegram refuses or is unreachable, and never logs the token', async () => {
    telegram.mockImplementationOnce(async () => Response.json({ ok: false, description: 'chat not found' }, { status: 400 }));
    expect((await send(valid)).status).toBe(502);
    telegram.mockRejectedValueOnce(new Error('failed https://api.telegram.org/bottest-token/sendMessage'));
    expect((await send(valid)).status).toBe(502);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('test-token');
  });

  it('limits one visitor to five messages in ten minutes', async () => {
    for (let i = 0; i < 5; i++) expect((await send(valid, '10.9.9.9')).status).toBe(200);
    expect((await send(valid, '10.9.9.9')).status).toBe(429);
    expect((await send(valid, '10.9.9.8')).status).toBe(200);
  });
});
