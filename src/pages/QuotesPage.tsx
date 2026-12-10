import { Heart, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { type FormEvent } from 'react';
import { QuotePanel } from '../components/QuotePanel';
import { useAuth } from '../context/AuthContext';
import { useSessionData } from '../context/SessionDataContext';
import type { QuoteSourcePreference } from '../types';

const QUOTE_TAGS = [
  { id: 'all', label: 'All reflections' },
  { id: 'love', label: 'Love' },
  { id: 'peace', label: 'Peace' },
  { id: 'wisdom', label: 'Wisdom' },
  { id: 'mindfulness', label: 'Mindfulness' },
  { id: 'courage', label: 'Courage' },
  { id: 'happiness', label: 'Happiness' },
  { id: 'life', label: 'Life' },
];

const LENGTH_OPTIONS = [
  { value: '', label: 'Any length' },
  { value: '100', label: 'Short & sweet' },
  { value: '180', label: 'Balanced' },
  { value: '320', label: 'Long & poetic' },
];

export function QuotesPage() {
  const { userProfile } = useAuth();
  const {
    quoteTagFilter,
    setQuoteTagFilter,
    quoteCustomization,
    updateQuoteCustomization,
    resetQuoteCustomization,
    loadNextQuote,
    displayedQuoteIds,
  } = useSessionData();

  const handleApplyCustomization = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadNextQuote();
  };

  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="page-eyebrow">Love &amp; Reflections</span>
        <h1 className="page-title">Quiet words gathered for this moment</h1>
        <p className="page-subtitle">
          Gather gentle lines for love, warmth, and stillness—tailored by
          length, author, and your own personal dedication. Every quote stays
          fresh without repeating during your visit.
        </p>
      </header>

      <section className="paper-card" aria-label="Filter quotes by theme">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '0.65rem',
          }}
        >
          <span className="field-label" style={{ marginBottom: 0 }}>
            Choose a theme
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() =>
              updateQuoteCustomization(
                { tag: 'love', sourcePreference: 'randomapi' },
                true,
              )
            }
          >
            <Heart size={13} aria-hidden="true" />
            Love quotes mode
          </button>
        </div>

        <div
          className="mood-pill-list"
          role="group"
          aria-label="Quote theme filter"
        >
          {QUOTE_TAGS.map((tag) => (
            <button
              key={tag.id}
              type="button"
              className={`mood-pill ${
                quoteTagFilter === tag.id ? 'active' : ''
              }`}
              aria-pressed={quoteTagFilter === tag.id}
              onClick={() => setQuoteTagFilter(tag.id)}
            >
              {tag.label}
            </button>
          ))}
        </div>
      </section>

      <section className="paper-card" aria-label="Customize love quotes">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            marginBottom: '0.9rem',
          }}
        >
          <SlidersHorizontal
            size={16}
            style={{ color: 'var(--accent-rose)' }}
            aria-hidden="true"
          />
          <h2 style={{ fontSize: '1.35rem' }}>Customize Your Quote</h2>
        </div>

        <form onSubmit={handleApplyCustomization}>
          <div className="two-col-grid" style={{ gap: '1rem' }}>
            <div>
              <label htmlFor="quote-source-select" className="field-label">
                Quote collection
              </label>
              <select
                id="quote-source-select"
                className="select-input"
                value={quoteCustomization.sourcePreference}
                onChange={(event) =>
                  updateQuoteCustomization(
                    {
                      sourcePreference: event.target
                        .value as QuoteSourcePreference,
                    },
                    true,
                  )
                }
              >
                <option value="auto">Balanced mix (Love &amp; Reflections)</option>
                <option value="randomapi">Love &amp; Romance Collection</option>
                <option value="quoteslate">Classic Reflections</option>
              </select>
            </div>

            <div>
              <label htmlFor="quote-length-select" className="field-label">
                Quote length
              </label>
              <select
                id="quote-length-select"
                className="select-input"
                value={
                  quoteCustomization.maxLength
                    ? String(quoteCustomization.maxLength)
                    : ''
                }
                onChange={(event) => {
                  const val = event.target.value;
                  updateQuoteCustomization(
                    { maxLength: val ? Number(val) : null },
                    true,
                  );
                }}
              >
                {LENGTH_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="quote-author-input" className="field-label">
                Author filter (optional)
              </label>
              <input
                id="quote-author-input"
                type="text"
                className="text-input"
                value={quoteCustomization.author}
                onChange={(event) =>
                  updateQuoteCustomization({ author: event.target.value })
                }
                placeholder="e.g., Austen, Dickens, Rumi..."
              />
            </div>

            <div>
              <label htmlFor="quote-dedication-input" className="field-label">
                Personal dedication line (optional)
              </label>
              <input
                id="quote-dedication-input"
                type="text"
                className="text-input"
                value={quoteCustomization.dedication}
                onChange={(event) =>
                  updateQuoteCustomization({ dedication: event.target.value })
                }
                placeholder={`e.g., For ${userProfile?.partnerName ?? 'you'} —`}
              />
            </div>
          </div>

          <div
            style={{
              marginTop: '1rem',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '0.6rem',
            }}
          >
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={resetQuoteCustomization}
            >
              <RotateCcw size={13} aria-hidden="true" />
              Reset customization
            </button>

            <button type="submit" className="btn btn-primary btn-sm">
              Find customized quote
            </button>
          </div>
        </form>
      </section>

      <QuotePanel />

      <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
        Quotes enjoyed during this visit: {displayedQuoteIds.length}
      </p>
    </div>
  );
}
