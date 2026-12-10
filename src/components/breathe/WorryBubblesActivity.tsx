import { Plus, RotateCcw, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useSessionData } from '../../context/SessionDataContext';

export function WorryBubblesActivity() {
  const {
    breatheActivities,
    popWorryBubble,
    addWorryBubble,
    resetWorryBubbles,
  } = useSessionData();
  const [customWorry, setCustomWorry] = useState('');

  const poppedCount = breatheActivities.bubbles.filter((b) => b.popped).length;

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customWorry.trim()) return;
    addWorryBubble(customWorry);
    setCustomWorry('');
  };

  return (
    <section className="paper-card" aria-label="Gentle worry bubbles">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.6rem',
          marginBottom: '0.45rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Sparkles
            size={17}
            style={{ color: 'var(--accent-rose)' }}
            aria-hidden="true"
          />
          <h2 style={{ fontSize: '1.42rem' }}>Gentle Worry Bubbles</h2>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={resetWorryBubbles}
        >
          <RotateCcw size={13} aria-hidden="true" />
          Fresh bubbles
        </button>
      </div>

      <p
        style={{
          color: 'var(--ink-secondary)',
          fontSize: '0.92rem',
          marginBottom: '1rem',
        }}
      >
        Tap any heavy thought below to softly pop it into a kind wish. Let go:{' '}
        <strong data-testid="popped-bubbles-count">{poppedCount}</strong> of{' '}
        {breatheActivities.bubbles.length}
      </p>

      <div className="bubble-grid">
        {breatheActivities.bubbles.map((bubble) => (
          <button
            key={bubble.id}
            type="button"
            className={`worry-bubble ${bubble.popped ? 'popped' : ''}`}
            aria-pressed={bubble.popped}
            onClick={() => popWorryBubble(bubble.id)}
          >
            <span className="worry-bubble-title">
              {bubble.popped ? 'Let go gently' : bubble.worry}
            </span>
            <span className="worry-bubble-sub">
              {bubble.popped ? bubble.wish : 'Tap to release'}
            </span>
          </button>
        ))}
      </div>

      <form
        onSubmit={handleAdd}
        style={{
          marginTop: '1.1rem',
          display: 'flex',
          gap: '0.6rem',
          flexWrap: 'wrap',
        }}
      >
        <input
          type="text"
          className="text-input"
          style={{ flex: 1, minWidth: '210px' }}
          value={customWorry}
          onChange={(event) => setCustomWorry(event.target.value)}
          placeholder="Add something on your mind to let go..."
          aria-label="Add your own worry bubble"
        />
        <button
          type="submit"
          className="btn btn-secondary btn-sm"
          disabled={!customWorry.trim()}
        >
          <Plus size={14} aria-hidden="true" />
          Add bubble
        </button>
      </form>
    </section>
  );
}
