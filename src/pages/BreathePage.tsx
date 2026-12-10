import { Gamepad2, Heart, ListChecks, Sparkles, Wind } from 'lucide-react';
import { BreathingCircle } from '../components/BreathingCircle';
import { CalmTimerPanel } from '../components/breathe/CalmTimerPanel';
import { CozyPromptsActivity } from '../components/breathe/CozyPromptsActivity';
import { GroundingChecklistActivity } from '../components/breathe/GroundingChecklistActivity';
import { MiniGamesActivity } from '../components/breathe/MiniGamesActivity';
import { WorryBubblesActivity } from '../components/breathe/WorryBubblesActivity';
import { useSessionData } from '../context/SessionDataContext';
import { BREATHING_PATTERNS } from '../data/breathingPatterns';
import type { BreatheActivityTab } from '../types';

const ACTIVITY_TABS: Array<{
  id: BreatheActivityTab;
  label: string;
  icon: typeof Wind;
}> = [
  { id: 'breathing', label: 'Breathing & Timer', icon: Wind },
  { id: 'bubbles', label: 'Worry Bubbles', icon: Sparkles },
  { id: 'grounding', label: '5-4-3-2-1 Grounding', icon: ListChecks },
  { id: 'prompts-for-two', label: 'Cozy Prompts for Two', icon: Heart },
  { id: 'games', label: 'Mini Games', icon: Gamepad2 },
];

export function BreathePage() {
  const {
    breathingState,
    selectBreathingPattern,
    setBreathingIntention,
    breatheActivities,
    setBreatheActiveTab,
  } = useSessionData();

  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="page-eyebrow">Breathe &amp; Play</span>
        <h1 className="page-title">Slow down, breathe, and play together</h1>
        <p className="page-subtitle">
          Follow a soothing breathing rhythm, set a quiet timer, pop heavy
          worries, share playful prompts, or enjoy mini games made for two.
        </p>
      </header>

      <nav className="mood-pill-list" aria-label="Breathe and play activities">
        {ACTIVITY_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = breatheActivities.activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={`mood-pill ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
              onClick={() => setBreatheActiveTab(id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </nav>

      {breatheActivities.activeTab === 'breathing' && (
        <>
          <section className="paper-card" aria-label="Breathing rhythm choices">
            <span className="field-label">Choose a breathing pattern</span>
            <div
              className="mood-grid"
              role="group"
              aria-label="Breathing patterns"
            >
              {BREATHING_PATTERNS.map((pattern) => {
                const isSelected = breathingState.patternId === pattern.id;
                return (
                  <button
                    key={pattern.id}
                    type="button"
                    className={`mood-tile ${isSelected ? 'selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => selectBreathingPattern(pattern.id)}
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--accent-sage-soft)'
                        : undefined,
                      borderColor: isSelected ? 'var(--accent-sage)' : undefined,
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: '0.96rem',
                        marginBottom: '0.2rem',
                      }}
                    >
                      {pattern.name}
                    </div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--accent-sage)',
                        fontWeight: 600,
                        marginBottom: '0.35rem',
                      }}
                    >
                      {pattern.rhythmLabel}
                    </div>
                    <p
                      style={{
                        fontSize: '0.82rem',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {pattern.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <BreathingCircle />

          <CalmTimerPanel />

          <section className="paper-card">
            <label htmlFor="breathing-intention" className="field-label">
              Gentle intention for this moment
            </label>
            <input
              id="breathing-intention"
              type="text"
              className="text-input"
              value={breathingState.intention}
              onChange={(event) => setBreathingIntention(event.target.value)}
              placeholder="e.g., Let go of what I can't control tonight..."
            />
          </section>
        </>
      )}

      {breatheActivities.activeTab === 'bubbles' && <WorryBubblesActivity />}

      {breatheActivities.activeTab === 'grounding' && (
        <GroundingChecklistActivity />
      )}

      {breatheActivities.activeTab === 'prompts-for-two' && (
        <CozyPromptsActivity />
      )}

      {breatheActivities.activeTab === 'games' && <MiniGamesActivity />}
    </div>
  );
}
