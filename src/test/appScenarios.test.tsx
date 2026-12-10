import emailjs from '@emailjs/browser';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

vi.mock('@emailjs/browser', () => ({
  default: {
    send: vi.fn(),
    sendForm: vi.fn(),
  },
}));

function renderApp(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>,
  );
}

async function loginAs(
  user: ReturnType<typeof userEvent.setup>,
  choiceLabel: "I'm Nazneen." | "I'm Habeeb.",
  passphrase: string,
) {
  await user.click(screen.getByRole('button', { name: choiceLabel }));
  await user.type(screen.getByLabelText(/enter your passphrase/i), passphrase);
  await user.click(
    screen.getByRole('button', { name: /enter our little space/i }),
  );
}

describe('Her Little Space — full requirement scenarios', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Offline test environment')),
    );
    vi.stubEnv('VITE_HABEEB_EMAIL', 'habeebpalanthodiyil0@gmail.com');
    vi.stubEnv('VITE_NAZNEEN_EMAIL', 'fathimanazneenfazal@gmail.com');
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 'service_test');
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 'template_test');
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'public_test');
  });

  it("Scenario 1: Nazneen logs in using Habeeb's name (case-insensitive & trimmed)", async () => {
    const user = userEvent.setup();
    renderApp();

    expect(
      screen.getByText('Who is entering our little space?'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Personal gate note/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/static website/i)).not.toBeInTheDocument();

    await loginAs(user, "I'm Nazneen.", '  HaBeEb  ');

    expect(
      screen.getByText('Welcome to our little space, Nazneen.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('nav-current-user')).toHaveTextContent(
      'Nazneen',
    );
    expect(window.sessionStorage.getItem('hls:session:user')).toBe('"nazneen"');
    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toBeInTheDocument();
    });
  });

  it("Scenario 2: Habeeb logs in using Nazneen's name (case-insensitive & trimmed)", async () => {
    const user = userEvent.setup();
    renderApp();

    await loginAs(user, "I'm Habeeb.", ' NAZNEEN ');

    expect(
      screen.getByText('Welcome to our little space, Habeeb.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('nav-current-user')).toHaveTextContent(
      'Habeeb',
    );
    expect(window.sessionStorage.getItem('hls:session:user')).toBe('"habeeb"');
    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toBeInTheDocument();
    });
  });

  it('Scenario 3: Incorrect passwords are rejected without revealing the expected password', async () => {
    const user = userEvent.setup();
    renderApp();

    await loginAs(user, "I'm Nazneen.", 'wrong-guess');

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert.textContent?.toLowerCase()).not.toContain('habeeb');
    expect(alert.textContent?.toLowerCase()).not.toContain('nazneen');
    expect(
      screen.getByText('Who is entering our little space?'),
    ).toBeInTheDocument();
    expect(window.sessionStorage.getItem('hls:session:user')).toBeNull();
  });

  it('Scenario 4: Refreshing the page preserves the logged-in session', async () => {
    const user = userEvent.setup();
    const firstMount = renderApp();

    await loginAs(user, "I'm Nazneen.", 'habeeb');
    expect(screen.getByTestId('nav-current-user')).toHaveTextContent(
      'Nazneen',
    );

    // Simulate browser page refresh by unmounting React tree while keeping sessionStorage
    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toBeInTheDocument();
    });
    firstMount.unmount();

    renderApp();
    expect(screen.getByTestId('nav-current-user')).toHaveTextContent(
      'Nazneen',
    );
    expect(
      screen.queryByText('Who is entering our little space?'),
    ).not.toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toBeInTheDocument();
    });
  });

  it('Scenario 5: Refreshing preserves unsent letters; sending clears draft, hides email addresses, and leaves no permanent copy', async () => {
    const user = userEvent.setup();
    vi.mocked(emailjs.send).mockResolvedValue({
      status: 200,
      text: 'OK',
    });

    const firstMount = renderApp(['/letters']);
    await loginAs(user, "I'm Nazneen.", 'habeeb');

    expect(screen.getByText('To: Habeeb')).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(
      'habeebpalanthodiyil0@gmail.com',
    );
    expect(document.body.textContent).not.toContain(
      'fathimanazneenfazal@gmail.com',
    );

    await user.type(
      screen.getByLabelText(/subject/i),
      'Thinking of you tonight',
    );
    await user.type(
      screen.getByLabelText(/your letter/i),
      'Just wanted to say hello across the miles.',
    );

    // Navigate away and back between React routes
    await user.click(screen.getByRole('link', { name: /journal/i }));
    await user.click(screen.getByRole('link', { name: /letters/i }));
    expect(screen.getByLabelText(/subject/i)).toHaveValue(
      'Thinking of you tonight',
    );
    expect(screen.getByLabelText(/your letter/i)).toHaveValue(
      'Just wanted to say hello across the miles.',
    );

    // Simulate full page refresh on /letters
    firstMount.unmount();
    renderApp(['/letters']);

    expect(screen.getByLabelText(/subject/i)).toHaveValue(
      'Thinking of you tonight',
    );
    expect(screen.getByLabelText(/your letter/i)).toHaveValue(
      'Just wanted to say hello across the miles.',
    );

    // Submit via EmailJS
    await user.click(screen.getByRole('button', { name: /send email/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        /delivered to Habeeb/i,
      );
    });

    expect(emailjs.send).toHaveBeenCalledWith(
      'service_test',
      'template_test',
      expect.objectContaining({
        to_email: 'habeebpalanthodiyil0@gmail.com',
        to_name: 'Habeeb',
        from_name: 'Nazneen',
        subject: 'Thinking of you tonight',
        message: 'Just wanted to say hello across the miles.',
      }),
      { publicKey: 'public_test' },
    );

    // Draft cleared from sessionStorage and UI; no sent history or credentials stored
    expect(screen.getByLabelText(/subject/i)).toHaveValue('');
    expect(screen.getByLabelText(/your letter/i)).toHaveValue('');
    expect(
      window.sessionStorage.getItem('hls:nazneen:letterSubject'),
    ).toBeNull();
    expect(window.sessionStorage.getItem('hls:nazneen:letterBody')).toBeNull();

    const serializedSessionStorage = JSON.stringify(window.sessionStorage);
    expect(serializedSessionStorage).not.toContain('service_test');
    expect(serializedSessionStorage).not.toContain('public_test');
    expect(serializedSessionStorage).not.toContain(
      'habeebpalanthodiyil0@gmail.com',
    );
    expect(serializedSessionStorage).not.toContain(
      'Just wanted to say hello across the miles.',
    );
    expect(document.body.textContent).not.toContain(
      'habeebpalanthodiyil0@gmail.com',
    );
  });

  it('Scenario 6: Refreshing the page does not repeat previously displayed comforting messages or quotes', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            text: 'Quote one for quiet moments.',
            author: 'Author One',
            tags: ['peace'],
          },
          {
            text: 'Quote two for quiet moments.',
            author: 'Author Two',
            tags: ['peace'],
          },
          {
            text: 'Quote three for quiet moments.',
            author: 'Author Three',
            tags: ['peace'],
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const firstMount = renderApp(['/moods']);
    await loginAs(user, "I'm Nazneen.", 'habeeb');

    const firstMessageId = screen
      .getByTestId('comforting-message-content')
      .getAttribute('data-message-id');
    expect(firstMessageId).toBeTruthy();

    await user.click(screen.getByRole('link', { name: /quotes/i }));
    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toBeInTheDocument();
    });
    const firstQuoteId = screen
      .getByTestId('quote-content')
      .getAttribute('data-quote-id');
    expect(firstQuoteId).toMatch(/^rapi-/);

    // Simulate page refresh on /moods and verify comforting note does not repeat
    firstMount.unmount();
    const secondMount = renderApp(['/moods']);

    const secondMessageId = screen
      .getByTestId('comforting-message-content')
      .getAttribute('data-message-id');
    expect(secondMessageId).toBeTruthy();
    expect(secondMessageId).not.toBe(firstMessageId);

    await user.click(screen.getByRole('link', { name: /quotes/i }));
    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toBeInTheDocument();
    });
    const secondQuoteId = screen
      .getByTestId('quote-content')
      .getAttribute('data-quote-id');
    expect(secondQuoteId).toMatch(/^rapi-/);
    expect(secondQuoteId).not.toBe(firstQuoteId);

    // One more refresh directly on /quotes to confirm multi-refresh non-repetition
    secondMount.unmount();
    renderApp(['/quotes']);

    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toBeInTheDocument();
    });
    const thirdQuoteId = screen
      .getByTestId('quote-content')
      .getAttribute('data-quote-id');
    expect(thirdQuoteId).toMatch(/^rapi-/);
    expect(thirdQuoteId).not.toBe(firstQuoteId);
    expect(thirdQuoteId).not.toBe(secondQuoteId);
  });

  it('Scenario 7: Habeeb and Nazneen maintain completely separate temporary data namespaces', async () => {
    const user = userEvent.setup();

    // Seed pre-existing temporary data for Habeeb in sessionStorage
    window.sessionStorage.setItem('hls:habeeb:selectedMood', '"grateful"');
    window.sessionStorage.setItem(
      'hls:habeeb:journalContent',
      '"Habeeb private session note"',
    );
    window.sessionStorage.setItem(
      'hls:habeeb:letterBody',
      '"Habeeb unsent draft to Nazneen"',
    );

    const nazneenMount = renderApp(['/journal']);
    await loginAs(user, "I'm Nazneen.", 'habeeb');

    // Nazneen starts with her own clean journal & writes her own temporary data
    expect(screen.getByLabelText(/temporary journal page/i)).toHaveValue('');
    await user.type(
      screen.getByLabelText(/temporary journal page/i),
      'Nazneen quiet thought',
    );
    expect(window.sessionStorage.getItem('hls:nazneen:journalContent')).toBe(
      '"Nazneen quiet thought"',
    );

    // Logging out as Nazneen clears ONLY Nazneen's namespace, leaving Habeeb's intact
    await user.click(screen.getByRole('button', { name: /log out/i }));
    expect(
      window.sessionStorage.getItem('hls:nazneen:journalContent'),
    ).toBeNull();
    expect(window.sessionStorage.getItem('hls:habeeb:journalContent')).toBe(
      '"Habeeb private session note"',
    );

    nazneenMount.unmount();

    // Habeeb logs in and sees his own preserved data
    renderApp(['/journal']);
    await loginAs(user, "I'm Habeeb.", 'nazneen');
    expect(screen.getByLabelText(/temporary journal page/i)).toHaveValue(
      'Habeeb private session note',
    );

    await user.click(screen.getByRole('link', { name: /letters/i }));
    expect(screen.getByText('To: Nazneen')).toBeInTheDocument();
    expect(screen.getByLabelText(/your letter/i)).toHaveValue(
      'Habeeb unsent draft to Nazneen',
    );
  });

  it('Scenario 8: Logging out clears the authenticated session and all temporary user data', async () => {
    const user = userEvent.setup();
    renderApp(['/breathe']);

    await loginAs(user, "I'm Nazneen.", 'habeeb');

    await user.type(
      screen.getByLabelText(/gentle intention/i),
      'Settle down before sleep',
    );
    await user.click(screen.getByRole('link', { name: /letters/i }));
    await user.type(screen.getByLabelText(/your letter/i), 'Unsent draft');

    expect(window.sessionStorage.getItem('hls:session:user')).toBe('"nazneen"');
    expect(window.sessionStorage.getItem('hls:nazneen:letterBody')).toBe(
      '"Unsent draft"',
    );
    expect(window.sessionStorage.getItem('hls:nazneen:breathingState')).toContain(
      'Settle down before sleep',
    );

    await user.click(screen.getByRole('button', { name: /log out/i }));

    expect(
      screen.getByText('Who is entering our little space?'),
    ).toBeInTheDocument();
    expect(window.sessionStorage.getItem('hls:session:user')).toBeNull();
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      expect(window.sessionStorage.key(i)).not.toMatch(/^hls:nazneen:/);
    }
  });

  it('Scenario 9: Ending the browser tab session removes all temporary data and never touches localStorage', async () => {
    const user = userEvent.setup();
    const storageSetSpy = vi.spyOn(Storage.prototype, 'setItem');

    const mount = renderApp(['/journal']);
    await loginAs(user, "I'm Habeeb.", 'nazneen');

    await user.type(
      screen.getByLabelText(/temporary journal page/i),
      'Session only words',
    );
    const localStorageWrites = storageSetSpy.mock.instances.filter(
      (instance) => instance === window.localStorage,
    );
    expect(localStorageWrites).toHaveLength(0);
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBeGreaterThan(0);

    // Simulate browser tab session ending (browser clears sessionStorage)
    mount.unmount();
    window.sessionStorage.clear();

    renderApp(['/journal']);
    expect(
      screen.getByText('Who is entering our little space?'),
    ).toBeInTheDocument();

    await loginAs(user, "I'm Habeeb.", 'nazneen');
    expect(screen.getByLabelText(/temporary journal page/i)).toHaveValue('');
  });

  it('Scenario 10: Customizable love quotes persist preferences in sessionStorage, avoid repeats across refreshes, and carry into letters', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      const target = String(url);
      if (target.includes('randomapi.dev')) {
        if (target.includes('tag=love')) {
          return {
            ok: true,
            json: async () => ({
              data: [
                {
                  text: 'There is no charm equal to tenderness of heart.',
                  author: 'Jane Austen',
                  tags: ['love'],
                },
                {
                  text: 'Where there is love there is life.',
                  author: 'Mahatma Gandhi',
                  tags: ['love'],
                },
              ],
            }),
          };
        }
        return {
          ok: true,
          json: async () => ({
            data: [
              {
                text: 'Adopt the pace of nature: her secret is patience.',
                author: 'Ralph Waldo Emerson',
                tags: ['wisdom'],
              },
              {
                text: 'Little by little, one travels far.',
                author: 'J.R.R. Tolkien',
                tags: ['courage'],
              },
            ],
          }),
        };
      }
      return { ok: false, status: 429 };
    });
    vi.stubGlobal('fetch', fetchMock);

    const firstMount = renderApp(['/quotes']);
    await loginAs(user, "I'm Nazneen.", 'habeeb');

    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toBeInTheDocument();
    });

    // Switch to Love quotes mode & enter personal dedication + maxLength
    await user.type(
      screen.getByLabelText(/personal dedication line/i),
      'For Habeeb —',
    );
    await user.selectOptions(
      screen.getByLabelText(/quote length/i),
      '100',
    );
    await user.click(screen.getByRole('button', { name: /love quotes mode/i }));

    await waitFor(() => {
      expect(screen.getByTestId('quote-source-label')).toHaveTextContent(
        'Love & Warmth',
      );
      expect(screen.getByTestId('quote-content')).toHaveTextContent(
        'There is no charm equal to tenderness of heart.',
      );
    });
    expect(screen.getByTestId('quote-dedication')).toHaveTextContent(
      'For Habeeb —',
    );
    const firstQuoteId = screen
      .getByTestId('quote-content')
      .getAttribute('data-quote-id');
    expect(firstQuoteId).toMatch(/^rapi-/);

    // Refresh page: dedication & length stay restored, and quote does NOT repeat
    firstMount.unmount();
    renderApp(['/quotes']);

    await waitFor(() => {
      expect(screen.getByTestId('quote-content')).toHaveTextContent(
        'Where there is love there is life.',
      );
    });
    expect(screen.getByLabelText(/personal dedication line/i)).toHaveValue(
      'For Habeeb —',
    );
    expect(screen.getByLabelText(/quote length/i)).toHaveValue('100');
    const secondQuoteId = screen
      .getByTestId('quote-content')
      .getAttribute('data-quote-id');
    expect(secondQuoteId).not.toBe(firstQuoteId);

    // Carry customized quote directly into a private letter with separate heading
    await user.click(
      screen.getByRole('button', { name: /send in a letter/i }),
    );
    expect(screen.getByLabelText(/email heading section/i)).toHaveValue(
      'From Quotes',
    );
    expect(screen.getByLabelText(/subject/i)).toHaveValue('Shared from Quotes');
    expect(screen.getByLabelText(/your letter/i)).toHaveValue(
      'For Habeeb —\n"Where there is love there is life." — Mahatma Gandhi',
    );
  });

  it('Scenario 11: Journal carry-over includes From Journal heading, supports WhatsApp forwarding, and keeps UI free of technical jargon', async () => {
    const user = userEvent.setup();
    renderApp(['/journal']);
    await loginAs(user, "I'm Habeeb.", 'nazneen');

    expect(document.body.textContent?.toLowerCase()).not.toContain(
      'sessionstorage',
    );
    expect(
      screen.getByRole('button', { name: /share on whatsapp/i }),
    ).toBeDisabled();

    await user.type(
      screen.getByLabelText(/temporary journal page/i),
      'Quietly thinking about our next coffee together.',
    );

    const whatsappLink = screen.getByRole('link', {
      name: /share on whatsapp/i,
    });
    expect(whatsappLink).toHaveAttribute(
      'href',
      `https://wa.me/?text=${encodeURIComponent(
        'Quietly thinking about our next coffee together.',
      )}`,
    );
    expect(whatsappLink).toHaveAttribute('target', '_blank');

    await user.click(
      screen.getByRole('button', { name: /continue as a letter/i }),
    );

    expect(screen.getByLabelText(/email heading section/i)).toHaveValue(
      'From Journal',
    );
    expect(screen.getByLabelText(/subject/i)).toHaveValue(
      'Shared from Journal',
    );
    expect(screen.getByLabelText(/your letter/i)).toHaveValue(
      'Quietly thinking about our next coffee together.',
    );
  });

  it('Scenario 12: Breathe activities (timer, worry bubbles, grounding, cozy prompts) work and persist across refreshes', async () => {
    const user = userEvent.setup();
    const firstMount = renderApp(['/breathe']);
    await loginAs(user, "I'm Nazneen.", 'habeeb');

    // Calm timer preset selection
    await user.click(screen.getByRole('button', { name: '5 min' }));
    expect(screen.getByTestId('calm-timer-display')).toHaveTextContent('05:00');

    // Worry bubbles activity
    await user.click(screen.getByRole('button', { name: /worry bubbles/i }));
    await user.click(
      screen.getByRole('button', { name: /overthinking tomorrow/i }),
    );
    expect(screen.getByTestId('popped-bubbles-count')).toHaveTextContent('1');

    // Cozy prompts for two activity
    await user.click(
      screen.getByRole('button', { name: /cozy prompts for two/i }),
    );
    await user.type(
      screen.getByLabelText(/playful answer/i),
      'Rainy evening walk with chai.',
    );

    // Refresh page and confirm active tab, answer, and timer selection survive
    firstMount.unmount();
    renderApp(['/breathe']);

    expect(screen.getByLabelText(/playful answer/i)).toHaveValue(
      'Rainy evening walk with chai.',
    );
    await user.click(
      screen.getByRole('button', { name: /breathing & timer/i }),
    );
    expect(screen.getByTestId('calm-timer-display')).toHaveTextContent('05:00');
  });

  it('Scenario 13: Mini games live inside Breathe & Play, support Two-Player Connect Four, persist across refreshes, and toggle mobile menu cleanly', async () => {
    const user = userEvent.setup();
    const firstMount = renderApp(['/breathe']);
    await loginAs(user, "I'm Nazneen.", 'habeeb');

    // Test mobile menu toggle & auto-close behavior
    const menuBtn = screen.getByRole('button', { name: /open menu/i });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(menuBtn);
    expect(
      screen.getByRole('button', { name: /close menu/i }),
    ).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('link', { name: /breathe & play/i }));
    expect(screen.getByRole('button', { name: /open menu/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );

    // Open Mini Games tab inside Breathe & Play
    await user.click(screen.getByRole('button', { name: /mini games/i }));
    expect(document.body.textContent).not.toMatch(
      /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/,
    );

    // Connect Four Two-Player drop
    expect(
      screen.getByText(/Turn: Nazneen \(Red\)/i),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: /Row 1 Column 1/i }),
    );
    expect(
      screen.getByText(/Turn: Habeeb \(Gold\)/i),
    ).toBeInTheDocument();

    // Switch to 2048 and confirm both Mini Games tab and active game survive page refresh
    await user.click(screen.getByRole('button', { name: /^2048/i }));
    expect(screen.getByTestId('active-game-card')).toHaveTextContent('2048');

    firstMount.unmount();
    renderApp(['/breathe']);

    expect(screen.getByTestId('active-game-card')).toHaveTextContent('2048');
    await user.click(
      screen.getByRole('button', { name: /send in a letter/i }),
    );
    expect(screen.getByLabelText(/email heading section/i)).toHaveValue(
      'From Mini Games',
    );
  });

  it('Scenario 14: Navigating to /games redirects into Breathe & Play with Mini Games active', async () => {
    const user = userEvent.setup();
    renderApp(['/games']);
    await loginAs(user, "I'm Habeeb.", 'nazneen');

    await waitFor(() => {
      expect(screen.getByTestId('active-game-card')).toBeInTheDocument();
    });
  });

  it('Scenario 15: Attaching photos on Letters persists across refreshes, sends via sendForm, and clears after delivery', async () => {
    const user = userEvent.setup();
    vi.mocked(emailjs.sendForm).mockResolvedValue({ status: 200, text: 'OK' });

    const firstMount = renderApp(['/letters']);
    await loginAs(user, "I'm Nazneen.", 'habeeb');

    const fileInput = document.getElementById(
      'letter-photo-upload',
    ) as HTMLInputElement;
    const photoFile = new File(['hello-image'], 'memory.png', {
      type: 'image/png',
    });

    await user.upload(fileInput, photoFile);

    await waitFor(() => {
      expect(screen.getByText('memory.png')).toBeInTheDocument();
    });

    // Simulate page refresh and verify photo preview survives in sessionStorage
    firstMount.unmount();
    renderApp(['/letters']);

    expect(screen.getByText('memory.png')).toBeInTheDocument();
    expect(
      window.sessionStorage.getItem('hls:nazneen:letterPhotos'),
    ).toContain('memory.png');

    await user.click(screen.getByRole('button', { name: /send email/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        /delivered to Habeeb/i,
      );
    });

    expect(emailjs.sendForm).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('memory.png')).not.toBeInTheDocument();
    expect(
      window.sessionStorage.getItem('hls:nazneen:letterPhotos'),
    ).toBeNull();
  });
});
