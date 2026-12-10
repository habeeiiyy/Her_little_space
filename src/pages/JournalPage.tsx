import { Mail, MessageCircle, RefreshCw, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSessionData } from '../context/SessionDataContext';

const JOURNAL_PROMPTS = [
  'What feels heaviest right now, and what can safely wait until tomorrow?',
  'Describe one small moment today that brought even a flicker of warmth.',
  'If you could speak kindly to yourself the way you speak to someone you love, what would you say?',
  'What do you wish you could whisper across the distance tonight?',
  'Write down three things your mind can set down before you rest.',
];

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text.trim())}`;
}

export function JournalPage() {
  const navigate = useNavigate();
  const {
    journalContent,
    setJournalContent,
    clearJournalContent,
    journalPromptIndex,
    cycleJournalPrompt,
    prepareLetterFromSource,
  } = useSessionData();

  const currentPrompt =
    JOURNAL_PROMPTS[journalPromptIndex % JOURNAL_PROMPTS.length];
  const trimmedText = journalContent.trim();
  const wordCount = trimmedText ? trimmedText.split(/\s+/).length : 0;

  const handleCarryToLetter = () => {
    if (!trimmedText) return;
    prepareLetterFromSource({
      sourceHeading: 'From Journal',
      defaultSubject: 'Shared from Journal',
      content: journalContent,
    });
    navigate('/letters');
  };

  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="page-eyebrow">Temporary Journal</span>
        <h1 className="page-title">Unburden your thoughts on quiet paper</h1>
        <p className="page-subtitle">
          Write freely on quiet temporary paper. Your words stay with you if you
          refresh or explore other rooms, and gently disappear when you log out
          or close this tab.
        </p>
      </header>

      <section className="soft-panel" aria-label="Reflection prompt">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span className="page-eyebrow">Gentle Prompt</span>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.28rem',
                marginTop: '0.2rem',
              }}
            >
              {currentPrompt}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => cycleJournalPrompt(JOURNAL_PROMPTS.length)}
          >
            <RefreshCw size={13} aria-hidden="true" />
            Another prompt
          </button>
        </div>
      </section>

      <section className="paper-card">
        <label htmlFor="temporary-journal-textarea" className="field-label">
          Your temporary journal page
        </label>
        <textarea
          id="temporary-journal-textarea"
          className="text-area"
          rows={10}
          value={journalContent}
          onChange={(event) => setJournalContent(event.target.value)}
          placeholder="Let the words arrive without judging them..."
        />

        <div
          style={{
            marginTop: '0.9rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            {wordCount} {wordCount === 1 ? 'word' : 'words'} · Kept only for this
            visit
          </span>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={clearJournalContent}
              disabled={!journalContent}
            >
              <Trash2 size={14} aria-hidden="true" />
              Clear page
            </button>

            {trimmedText ? (
              <a
                href={buildWhatsAppShareUrl(trimmedText)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                title="Open WhatsApp to choose who to share this text with"
              >
                <MessageCircle size={14} aria-hidden="true" />
                Share on WhatsApp
              </a>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled
              >
                <MessageCircle size={14} aria-hidden="true" />
                Share on WhatsApp
              </button>
            )}

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCarryToLetter}
              disabled={!trimmedText}
            >
              <Mail size={14} aria-hidden="true" />
              Continue as a letter
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
