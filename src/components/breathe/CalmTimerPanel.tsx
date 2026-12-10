import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useSessionData } from '../../context/SessionDataContext';
import { DEFAULT_TIMER_PRESETS_SECONDS } from '../../data/breatheActivities';

function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CalmTimerPanel() {
  const {
    breatheActivities,
    selectBreatheTimerDuration,
    toggleBreatheTimerRunning,
    resetBreatheTimer,
  } = useSessionData();

  const {
    timerDurationSeconds,
    timerRemainingSeconds,
    timerRunning,
    timerCompletedCount,
  } = breatheActivities;

  const isFinished = timerRemainingSeconds === 0;
  const progressPercent =
    timerDurationSeconds > 0
      ? Math.round(
          ((timerDurationSeconds - timerRemainingSeconds) /
            timerDurationSeconds) *
            100,
        )
      : 0;

  return (
    <section className="paper-card" aria-label="Quiet countdown timer">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.6rem',
          marginBottom: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Timer
            size={17}
            style={{ color: 'var(--accent-sage)' }}
            aria-hidden="true"
          />
          <h2 style={{ fontSize: '1.38rem' }}>Quiet Moment Timer</h2>
        </div>

        <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
          Finished moments: {timerCompletedCount}
        </span>
      </div>

      <div
        className="mood-pill-list"
        role="group"
        aria-label="Choose timer length"
        style={{ marginBottom: '1rem' }}
      >
        {DEFAULT_TIMER_PRESETS_SECONDS.map((seconds) => {
          const isSelected = timerDurationSeconds === seconds;
          return (
            <button
              key={seconds}
              type="button"
              className={`mood-pill ${isSelected ? 'active' : ''}`}
              aria-pressed={isSelected}
              onClick={() => selectBreatheTimerDuration(seconds)}
            >
              {seconds / 60} min
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div
            data-testid="calm-timer-display"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '2.5rem',
              fontWeight: 600,
              color: isFinished ? 'var(--accent-sage)' : 'var(--ink-primary)',
              lineHeight: 1.05,
            }}
          >
            {formatTimerClock(timerRemainingSeconds)}
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            {isFinished
              ? 'Time is softly up—carry this calm into the rest of your day.'
              : timerRunning
                ? 'Set everything else aside until the timer finishes.'
                : 'Choose a quiet span and let the clock hold it for you.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={toggleBreatheTimerRunning}
          >
            {timerRunning ? (
              <>
                <Pause size={14} aria-hidden="true" />
                Pause timer
              </>
            ) : (
              <>
                <Play size={14} aria-hidden="true" />
                {isFinished ? 'Start again' : 'Start timer'}
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={resetBreatheTimer}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        style={{
          marginTop: '0.95rem',
          height: '6px',
          borderRadius: '999px',
          background: 'var(--surface-soft)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPercent}%`,
            background: 'var(--accent-sage)',
            transition: 'width 0.4s ease',
          }}
        />
      </div>
    </section>
  );
}
