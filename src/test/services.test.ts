import emailjs from '@emailjs/browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sendPrivateLetterEmail } from '../services/emailService';
import { fetchUnseenQuote } from '../services/quoteService';
import { selectNextUnseenItem } from '../utils/nonRepeating';

vi.mock('@emailjs/browser', () => ({
  default: {
    send: vi.fn(),
    sendForm: vi.fn(),
  },
}));

describe('emailService', () => {
  const testConfig = {
    serviceId: 'svc_123',
    templateId: 'tpl_456',
    publicKey: 'pub_789',
    habeebEmail: 'habeebpalanthodiyil0@gmail.com',
    nazneenEmail: 'fathimanazneenfazal@gmail.com',
  };

  beforeEach(() => {
    vi.mocked(emailjs.send).mockReset();
    vi.mocked(emailjs.sendForm).mockReset();
  });

  it("sends Nazneen's letter to Habeeb's env email without returning email addresses", async () => {
    vi.mocked(emailjs.send).mockResolvedValue({ status: 200, text: 'OK' });

    const result = await sendPrivateLetterEmail(
      {
        sender: 'nazneen',
        subject: 'Hello',
        message: 'Thinking of you.',
      },
      testConfig,
    );

    expect(result).toEqual({ ok: true, recipientName: 'Habeeb' });
    expect(emailjs.send).toHaveBeenCalledWith(
      'svc_123',
      'tpl_456',
      expect.objectContaining({
        to_email: 'habeebpalanthodiyil0@gmail.com',
        to_name: 'Habeeb',
        from_name: 'Nazneen',
        subject: 'Hello',
        message: 'Thinking of you.',
      }),
      { publicKey: 'pub_789' },
    );
  });

  it("sends Habeeb's letter to Nazneen's env email without returning email addresses", async () => {
    vi.mocked(emailjs.send).mockResolvedValue({ status: 200, text: 'OK' });

    const result = await sendPrivateLetterEmail(
      {
        sender: 'habeeb',
        subject: '',
        message: 'Hope today feels lighter.',
      },
      testConfig,
    );

    expect(result).toEqual({ ok: true, recipientName: 'Nazneen' });
    expect(emailjs.send).toHaveBeenCalledWith(
      'svc_123',
      'tpl_456',
      expect.objectContaining({
        to_email: 'fathimanazneenfazal@gmail.com',
        to_name: 'Nazneen',
        from_name: 'Habeeb',
        subject: 'A quiet note from Habeeb',
        message: 'Hope today feels lighter.',
      }),
      { publicKey: 'pub_789' },
    );
  });

  it('includes separate heading block and source_heading when sending from Quotes or Journal', async () => {
    vi.mocked(emailjs.send).mockResolvedValue({ status: 200, text: 'OK' });

    const result = await sendPrivateLetterEmail(
      {
        sender: 'nazneen',
        sourceHeading: 'From Quotes',
        subject: 'Shared from Quotes',
        message: '"Where there is love there is life." — Mahatma Gandhi',
      },
      testConfig,
    );

    expect(result).toEqual({ ok: true, recipientName: 'Habeeb' });
    expect(emailjs.send).toHaveBeenCalledWith(
      'svc_123',
      'tpl_456',
      expect.objectContaining({
        source_heading: 'From Quotes',
        subject: 'Shared from Quotes',
        title: 'Shared from Quotes',
        message:
          '[ From Quotes ]\n\n"Where there is love there is life." — Mahatma Gandhi',
      }),
      { publicKey: 'pub_789' },
    );
  });

  it('provides actionable diagnostic hints for EmailJS 404 and test-only template IDs without leaking emails', async () => {
    const testPlaceholderResult = await sendPrivateLetterEmail(
      {
        sender: 'habeeb',
        subject: 'Hi',
        message: 'Hello',
      },
      {
        ...testConfig,
        templateId: '__ejs-test-mail-service__',
      },
    );
    expect(testPlaceholderResult.ok).toBe(false);
    if (!testPlaceholderResult.ok) {
      expect(testPlaceholderResult.error).toContain('template_');
      expect(testPlaceholderResult.error).not.toContain(
        'habeebpalanthodiyil0@gmail.com',
      );
    }

    vi.mocked(emailjs.send).mockRejectedValue({
      status: 404,
      text: 'The template ID not found',
    });

    const result = await sendPrivateLetterEmail(
      {
        sender: 'habeeb',
        subject: 'Hi',
        message: 'Hello',
      },
      testConfig,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/404/);
      expect(result.error).toMatch(/template/i);
      expect(result.error).not.toContain('habeebpalanthodiyil0@gmail.com');
      expect(result.error).not.toContain('fathimanazneenfazal@gmail.com');
    }
  });

  it('uses emailjs.sendForm with my_file attachment inputs when photos are attached', async () => {
    vi.mocked(emailjs.sendForm).mockResolvedValue({ status: 200, text: 'OK' });

    const result = await sendPrivateLetterEmail(
      {
        sender: 'nazneen',
        subject: 'Sunset',
        message: 'Look at this sky',
        photos: [
          {
            id: 'p-1',
            name: 'sunset.png',
            type: 'image/png',
            size: 120,
            dataUrl: 'data:image/png;base64,aGVsbG8=',
          },
        ],
      },
      testConfig,
    );

    expect(result).toEqual({ ok: true, recipientName: 'Habeeb' });
    expect(emailjs.send).not.toHaveBeenCalled();
    expect(emailjs.sendForm).toHaveBeenCalledTimes(1);
    const [, , passedForm] = vi.mocked(emailjs.sendForm).mock.calls[0];
    const formEl = passedForm as HTMLFormElement;
    expect(
      formEl.querySelector<HTMLInputElement>('input[name="to_email"]')?.value,
    ).toBe('habeebpalanthodiyil0@gmail.com');
    expect(
      formEl.querySelector<HTMLInputElement>('input[name="my_file"]'),
    ).not.toBeNull();
  });

  it('rejects gracefully when EmailJS keys are missing without leaking credentials or emails', async () => {
    const result = await sendPrivateLetterEmail(
      {
        sender: 'nazneen',
        subject: 'Test',
        message: 'Body',
      },
      {
        ...testConfig,
        serviceId: '',
      },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).not.toContain('habeebpalanthodiyil0@gmail.com');
      expect(result.error).not.toContain('fathimanazneenfazal@gmail.com');
    }
    expect(emailjs.send).not.toHaveBeenCalled();
  });
});

describe('quoteService & nonRepeating', () => {
  it('skips already-displayed QuoteSlate IDs when quoteslate preference is selected', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          { id: 10, quote: 'Already seen', author: 'A', tags: ['peace'] },
          { id: 11, quote: 'Fresh quote', author: 'B', tags: ['peace'] },
        ],
      }),
    );

    const result = await fetchUnseenQuote(['qs-10'], {
      tag: 'peace',
      sourcePreference: 'quoteslate',
    });
    expect(result.quote.id).toBe('qs-11');
    expect(result.quote.quote).toBe('Fresh quote');
    expect(result.nextDisplayedIds).toEqual(['qs-10', 'qs-11']);
    expect(result.usedFallback).toBe(false);
  });

  it('fetches customizable love quotes from RandomAPI with tag, maxLength, and author filters and deduplicates via deterministic IDs', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            text: 'There is no charm equal to tenderness of heart.',
            author: 'Jane Austen',
            tags: ['love', 'happiness'],
          },
          {
            text: 'Love is composed of a single soul inhabiting two bodies.',
            author: 'Aristotle',
            tags: ['love'],
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const first = await fetchUnseenQuote([], {
      tag: 'love',
      maxLength: 100,
      author: 'Austen',
      sourcePreference: 'randomapi',
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('https://randomapi.dev/api/quotes?'),
      expect.any(Object),
    );
    const requestedUrl = String(fetchMock.mock.calls[0][0]);
    expect(requestedUrl).toContain('tag=love');
    expect(requestedUrl).toContain('maxLength=100');
    expect(requestedUrl).toContain('author=Austen');

    expect(first.quote.source).toBe('randomapi');
    expect(first.quote.id).toMatch(/^rapi-[0-9a-f]{8}$/);
    expect(first.quote.author).toBe('Jane Austen');

    // Second call with first quote ID already displayed should pick the second unseen quote
    const second = await fetchUnseenQuote(first.nextDisplayedIds, {
      tag: 'love',
      maxLength: 100,
      sourcePreference: 'randomapi',
    });

    expect(second.quote.id).not.toBe(first.quote.id);
    expect(second.quote.author).toBe('Aristotle');
  });

  it('does not call quoteslate in default auto mode and falls back from RandomAPI to DummyJSON', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            id: 472,
            quote: 'Silence is golden when you cannot think of a good answer.',
            author: 'Muhammad Ali',
          },
        ],
      });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchUnseenQuote([], {
      tag: 'all',
      sourcePreference: 'auto',
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0][0])).toContain('randomapi.dev');
    expect(String(fetchMock.mock.calls[1][0])).toContain('dummyjson.com');
    expect(result.usedFallback).toBe(false);
    expect(result.quote.id).toBe('dj-472');
  });

  it('falls back to RandomAPI when QuoteSlate returns HTTP 429', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [
            {
              text: 'To love and be loved is to feel the sun from both sides.',
              author: 'David Viscott',
              tags: ['love'],
            },
          ],
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchUnseenQuote([], {
      tag: 'all',
      sourcePreference: 'quoteslate',
    });

    expect(result.usedFallback).toBe(false);
    expect(result.quote.source).toBe('randomapi');
    expect(result.quote.author).toBe('David Viscott');
  });

  it('falls back to curated quotes cleanly when QuoteSlate fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Network unavailable')),
    );

    const result = await fetchUnseenQuote(['curated-1'], 'all');
    expect(result.usedFallback).toBe(true);
    expect(result.quote.id).not.toBe('curated-1');
    expect(result.nextDisplayedIds).toContain('curated-1');
    expect(result.nextDisplayedIds).toContain(result.quote.id);
  });

  it('cycles gracefully only after all pool items are seen without repeating the last item', () => {
    const pool = [{ id: 'a' }, { id: 'b' }];
    const first = selectNextUnseenItem(pool, []);
    expect(first.item?.id).toBe('a');

    const second = selectNextUnseenItem(pool, first.nextDisplayedIds, 'a');
    expect(second.item?.id).toBe('b');

    const wrapped = selectNextUnseenItem(pool, second.nextDisplayedIds, 'b');
    expect(wrapped.didCycleDeck).toBe(true);
    expect(wrapped.item?.id).toBe('a');
  });
});
