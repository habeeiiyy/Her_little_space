import { BookOpen, Heart, Mail, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSessionData } from '../context/SessionDataContext';
import type { QuoteItem } from '../types';

function getSourceLabel(quote: QuoteItem | null): string {
  if (!quote) {
    return 'Quiet Words';
  }
  if (quote.source === 'randomapi') {
    return 'Love & Warmth';
  }
  if (quote.source === 'quoteslate') {
    return 'Quiet Words';
  }
  return 'Handpicked Note';
}

export function QuotePanel() {
  const navigate = useNavigate();
  const {
    activeQuote,
    isLoadingQuote,
    quoteCustomization,
    loadNextQuote,
    prepareLetterFromSource,
  } = useSessionData();

  const dedication = quoteCustomization.dedication.trim();
  const sourceLabel = getSourceLabel(activeQuote);

  const handleCarryToLetter = () => {
    if (!activeQuote) return;
    const formattedQuote = [
      dedication ? dedication : null,
      `"${activeQuote.quote}" — ${activeQuote.author}`,
    ]
      .filter(Boolean)
      .join('\n');

    prepareLetterFromSource({
      sourceHeading: 'From Quotes',
      defaultSubject: 'Shared from Quotes',
      content: formattedQuote,
    });
    navigate('/letters');
  };

  return (
    <article
      className="paper-card"
      aria-label="Quote reflection"
      data-testid="quote-panel"
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '0.65rem',
        }}
      >
        <span
          className="page-eyebrow"
          data-testid="quote-source-label"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
        >
          {activeQuote?.source === 'randomapi' ? (
            <Heart size={13} aria-hidden="true" />
          ) : (
            <BookOpen size={13} aria-hidden="true" />
          )}
          {sourceLabel}
        </span>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {activeQuote && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleCarryToLetter}
            >
              <Mail size={13} aria-hidden="true" />
              Send in a letter
            </button>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => void loadNextQuote()}
            disabled={isLoadingQuote}
          >
            <RefreshCw size={13} aria-hidden="true" />
            {isLoadingQuote ? 'Finding quote...' : 'New quote'}
          </button>
        </div>
      </div>

      {dedication && (
        <p
          data-testid="quote-dedication"
          style={{
            fontSize: '0.9rem',
            fontStyle: 'italic',
            color: 'var(--accent-rose)',
            marginBottom: '0.35rem',
          }}
        >
          {dedication}
        </p>
      )}

      {isLoadingQuote && !activeQuote ? (
        <p style={{ color: 'var(--ink-secondary)', padding: '1rem 0' }}>
          Finding a quiet word for this moment...
        </p>
      ) : activeQuote ? (
        <div data-testid="quote-content" data-quote-id={activeQuote.id}>
          <blockquote className="quote-blockquote">
            &ldquo;{activeQuote.quote}&rdquo;
          </blockquote>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.6rem',
            }}
          >
            <span
              style={{
                fontWeight: 600,
                fontSize: '0.92rem',
                color: 'var(--ink-secondary)',
              }}
            >
              — {activeQuote.author}
            </span>

            {activeQuote.tags.length > 0 && (
              <div className="tag-row">
                {activeQuote.tags.map((tag) => (
                  <span key={tag} className="tag-chip">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <p style={{ color: 'var(--ink-secondary)' }}>
          Take a gentle breath while a quote arrives.
        </p>
      )}
    </article>
  );
}
