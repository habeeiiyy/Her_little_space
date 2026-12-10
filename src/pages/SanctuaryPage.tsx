import { ArrowRight, Feather, Mail, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ComfortingMessagePanel } from '../components/ComfortingMessagePanel';
import { QuotePanel } from '../components/QuotePanel';
import { WelcomeBanner } from '../components/WelcomeBanner';
import { useAuth } from '../context/AuthContext';
import { useSessionData } from '../context/SessionDataContext';
import { MOODS, MOOD_BY_ID } from '../data/moods';

export function SanctuaryPage() {
  const { userProfile } = useAuth();
  const {
    selectedMood,
    selectMood,
    checkInNote,
    setCheckInNote,
    setBreatheActiveTab,
  } = useSessionData();

  const currentMood = MOOD_BY_ID[selectedMood];

  return (
    <div className="page-stack">
      <WelcomeBanner />

      <header className="page-header">
        <span className="page-eyebrow">Sanctuary</span>
        <h1 className="page-title">
          How is your heart feeling today, {userProfile?.displayName}?
        </h1>
        <p className="page-subtitle">
          Choose whatever fits this moment best. Everything you choose or jot
          down here is held softly just for your visit.
        </p>
      </header>

      <section className="paper-card" aria-label="Quick mood check-in">
        <div className="mood-pill-list" role="group" aria-label="Select your mood">
          {MOODS.map((mood) => (
            <button
              key={mood.id}
              type="button"
              className={`mood-pill ${
                selectedMood === mood.id ? 'active' : ''
              }`}
              aria-pressed={selectedMood === mood.id}
              onClick={() => selectMood(mood.id)}
            >
              {mood.label}
            </button>
          ))}
        </div>

        <p
          style={{
            marginTop: '0.9rem',
            color: 'var(--ink-secondary)',
            fontSize: '0.93rem',
          }}
        >
          {currentMood.description}
        </p>

        <div style={{ marginTop: '1rem' }}>
          <label htmlFor="quick-checkin-note" className="field-label">
            A quick thought for right now (optional)
          </label>
          <input
            id="quick-checkin-note"
            type="text"
            className="text-input"
            value={checkInNote}
            onChange={(event) => setCheckInNote(event.target.value)}
            placeholder="e.g., Drinking warm tea and slowing down..."
          />
        </div>
      </section>

      <div className="two-col-grid">
        <ComfortingMessagePanel />
        <QuotePanel />
      </div>

      <section className="two-col-grid" aria-label="Quick sanctuary rooms">
        <Link
          to="/breathe"
          className="paper-card"
          style={{ display: 'block' }}
          onClick={() => setBreatheActiveTab('breathing')}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '0.4rem',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontWeight: 600,
                color: 'var(--accent-sage)',
              }}
            >
              <Wind size={17} aria-hidden="true" />
              Breathe &amp; Play
            </span>
            <ArrowRight size={16} color="var(--ink-muted)" />
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
            Guided breathing, quiet timer, worry bubbles, cozy prompts, and 13
            mini games for two.
          </p>
        </Link>

        <div className="two-col-grid" style={{ gap: '1rem' }}>
          <Link to="/journal" className="paper-card" style={{ display: 'block' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.4rem',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontWeight: 600,
                  color: 'var(--ink-primary)',
                }}
              >
                <Feather size={16} aria-hidden="true" />
                Journal
              </span>
              <ArrowRight size={15} color="var(--ink-muted)" />
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              Quiet pages you can forward on WhatsApp or turn into a letter.
            </p>
          </Link>

          <Link to="/letters" className="paper-card" style={{ display: 'block' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.4rem',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontWeight: 600,
                  color: 'var(--accent-rose)',
                }}
              >
                <Mail size={16} aria-hidden="true" />
                Write a Letter
              </span>
              <ArrowRight size={15} color="var(--ink-muted)" />
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              Send a private email to {userProfile?.partnerName}.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
