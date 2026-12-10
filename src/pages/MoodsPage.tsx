import { ArrowRight, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ComfortingMessagePanel } from '../components/ComfortingMessagePanel';
import { useSessionData } from '../context/SessionDataContext';
import { BREATHING_PATTERN_BY_ID } from '../data/breathingPatterns';
import { MOODS, MOOD_BY_ID } from '../data/moods';

export function MoodsPage() {
  const {
    selectedMood,
    selectMood,
    selectBreathingPattern,
    displayedMessageIds,
  } = useSessionData();

  const activeMood = MOOD_BY_ID[selectedMood];
  const recommendedBreathing =
    BREATHING_PATTERN_BY_ID[activeMood.recommendedPatternId];

  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="page-eyebrow">Mood Experiences</span>
        <h1 className="page-title">Meet yourself gently where you are</h1>
        <p className="page-subtitle">
          Pick the mood closest to your moment. Comforting notes stay fresh and
          never repeat during your visit—even if you refresh the page.
        </p>
      </header>

      <section className="mood-grid" aria-label="Mood choices">
        {MOODS.map((mood) => {
          const isSelected = mood.id === selectedMood;
          return (
            <button
              key={mood.id}
              type="button"
              className={`mood-tile ${isSelected ? 'selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => selectMood(mood.id)}
              style={{
                backgroundColor: isSelected ? mood.toneBg : undefined,
                borderColor: isSelected ? mood.toneDot : undefined,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  marginBottom: '0.35rem',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '9px',
                    height: '9px',
                    borderRadius: '50%',
                    backgroundColor: mood.toneDot,
                  }}
                />
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: '0.96rem',
                    color: isSelected ? mood.toneText : 'var(--ink-primary)',
                  }}
                >
                  {mood.label}
                </span>
              </div>
              <p
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--ink-secondary)',
                }}
              >
                {mood.subtitle}
              </p>
            </button>
          );
        })}
      </section>

      <ComfortingMessagePanel />

      <div className="two-col-grid">
        <section className="paper-card">
          <span className="page-eyebrow">Grounding Cue</span>
          <h2 style={{ fontSize: '1.5rem', margin: '0.35rem 0 0.55rem' }}>
            One small anchor
          </h2>
          <p style={{ color: 'var(--ink-secondary)' }}>
            {activeMood.groundingPrompt}
          </p>
          <p
            style={{
              marginTop: '0.85rem',
              fontSize: '0.8rem',
              color: 'var(--ink-muted)',
            }}
          >
            Comforting notes read during this visit:{' '}
            {displayedMessageIds.length}
          </p>
        </section>

        <section className="paper-card">
          <span className="page-eyebrow">Suggested Rhythm</span>
          <h2 style={{ fontSize: '1.5rem', margin: '0.35rem 0 0.55rem' }}>
            {recommendedBreathing.name}
          </h2>
          <p
            style={{
              color: 'var(--ink-secondary)',
              marginBottom: '1rem',
            }}
          >
            {recommendedBreathing.description}
          </p>
          <Link
            to="/breathe"
            className="btn btn-secondary btn-sm"
            onClick={() => selectBreathingPattern(recommendedBreathing.id)}
          >
            <Wind size={14} aria-hidden="true" />
            Try this breathing rhythm
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
