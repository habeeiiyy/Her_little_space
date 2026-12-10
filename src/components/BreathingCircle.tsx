import { Pause, Play, RotateCcw } from 'lucide-react';
import { useSessionData } from '../context/SessionDataContext';
import { BREATHING_PATTERN_BY_ID } from '../data/breathingPatterns';

export function BreathingCircle() {
  const { breathingState, toggleBreathingRunning, resetBreathing } =
    useSessionData();

  const pattern =
    BREATHING_PATTERN_BY_ID[breathingState.patternId] ??
    BREATHING_PATTERN_BY_ID['soft-exhale'];
  const currentPhase =
    pattern.phases[breathingState.phaseIndex] ?? pattern.phases[0];

  const visualScale = breathingState.isRunning ? currentPhase.scale : 1;

  return (
    <div className="paper-card breathing-stage">
      <div className="breathing-orb-wrap">
        <div
          className="breathing-orb-halo"
          style={{ transform: `scale(${visualScale})` }}
          aria-hidden="true"
        />
        <div
          className="breathing-orb"
          style={{ transform: `scale(${visualScale})` }}
        >
          <span className="breathing-phase-label">{currentPhase.label}</span>
          <span className="breathing-timer" data-testid="breathing-seconds">
            {breathingState.secondsRemaining}s
          </span>
        </div>
      </div>

      <p
        style={{
          color: 'var(--ink-secondary)',
          fontSize: '0.98rem',
          textAlign: 'center',
          maxWidth: '40ch',
        }}
      >
        {currentPhase.guidance}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={toggleBreathingRunning}
        >
          {breathingState.isRunning ? (
            <>
              <Pause size={15} aria-hidden="true" />
              Pause
            </>
          ) : (
            <>
              <Play size={15} aria-hidden="true" />
              Begin breathing
            </>
          )}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={resetBreathing}
        >
          <RotateCcw size={15} aria-hidden="true" />
          Reset
        </button>
      </div>

      <p
        style={{
          fontSize: '0.84rem',
          color: 'var(--ink-muted)',
        }}
        data-testid="breathing-cycles"
      >
        Completed breath cycles: {breathingState.cyclesCompleted}
      </p>
    </div>
  );
}
