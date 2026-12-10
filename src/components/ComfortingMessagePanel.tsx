import { RefreshCw, Sparkles } from 'lucide-react';
import { useSessionData } from '../context/SessionDataContext';
import { MOOD_BY_ID } from '../data/moods';

export function ComfortingMessagePanel() {
  const {
    selectedMood,
    activeMessage,
    didCycleMessages,
    showNextComfortingMessage,
  } = useSessionData();

  const mood = MOOD_BY_ID[selectedMood];

  return (
    <article
      className="paper-card"
      aria-label="Comforting message"
      data-testid="comforting-message-card"
      style={{
        backgroundColor: mood.toneBg,
        borderColor: mood.toneBorder,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '0.75rem',
        }}
      >
        <span
          className="page-eyebrow"
          style={{
            color: mood.toneText,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
        >
          <Sparkles size={13} aria-hidden="true" />
          For when you feel {mood.label.toLowerCase()}
        </span>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={showNextComfortingMessage}
        >
          <RefreshCw size={13} aria-hidden="true" />
          Another note
        </button>
      </div>

      {activeMessage ? (
        <div data-testid="comforting-message-content" data-message-id={activeMessage.id}>
          <h3
            style={{
              fontSize: '1.65rem',
              marginBottom: '0.55rem',
              color: mood.toneText,
            }}
          >
            {activeMessage.title}
          </h3>
          <p
            style={{
              fontSize: '1.02rem',
              color: 'var(--ink-primary)',
              lineHeight: 1.7,
              marginBottom: '0.85rem',
            }}
          >
            {activeMessage.body}
          </p>
          <p
            style={{
              fontSize: '0.84rem',
              fontStyle: 'italic',
              color: mood.toneText,
            }}
          >
            — {activeMessage.signature}
          </p>
        </div>
      ) : (
        <p style={{ color: 'var(--ink-secondary)' }}>
          Choosing a gentle note for you...
        </p>
      )}

      {didCycleMessages && (
        <p
          style={{
            marginTop: '0.85rem',
            fontSize: '0.78rem',
            color: 'var(--ink-muted)',
          }}
        >
          You&apos;ve visited every note in this mood for this session, so the
          deck has softly wrapped around.
        </p>
      )}
    </article>
  );
}
