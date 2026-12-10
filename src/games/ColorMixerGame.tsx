/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

type RGB = [number, number, number];

function randColor(): RGB {
  return [
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
  ];
}

function colorDist(a: RGB, b: RGB): number {
  return Math.sqrt(a.reduce((sum, val, idx) => sum + (val - b[idx]) ** 2, 0));
}

function toCss(c: RGB): string {
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

const ROUNDS = 5;
const LABELS = ['R', 'G', 'B'] as const;
const SLIDER_COLORS = ['#EF4444', '#22C55E', '#3B82F6'] as const;

export function ColorMixerGame({ onComplete }: MiniGameProps) {
  const [target, setTarget] = useState<RGB>(randColor);
  const [mix, setMix] = useState<RGB>([128, 128, 128]);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ dist: number; pts: number } | null>(
    null,
  );

  const handleSubmit = useCallback(() => {
    if (feedback) return;
    const dist = colorDist(mix, target);
    const pts = Math.max(0, Math.round(20 - dist / 20));
    const newScore = score + pts;
    setScore(newScore);
    setFeedback({ dist: Math.round(dist), pts });

    window.setTimeout(() => {
      const nextRound = round + 1;
      if (nextRound >= ROUNDS) {
        onComplete(Math.min(100, Math.round((newScore / (ROUNDS * 20)) * 100)));
      } else {
        setRound(nextRound);
        setTarget(randColor());
        setMix([128, 128, 128]);
        setFeedback(null);
      }
    }, 1000);
  }, [feedback, mix, onComplete, round, score, target]);

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Round:{' '}
          <strong className="zeli-gold">
            {round + 1}/{ROUNDS}
          </strong>
        </span>
        <span>
          Score: <strong className="zeli-mint">{score}</strong>
        </span>
      </div>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', opacity: 0.75, marginBottom: 4 }}>
            Target
          </div>
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: '16px',
              background: toCss(target),
              border: '3px solid rgba(255,255,255,0.22)',
            }}
          />
        </div>

        <span style={{ fontSize: '20px', opacity: 0.7 }}>→</span>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', opacity: 0.75, marginBottom: 4 }}>
            Your mix
          </div>
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: '16px',
              background: toCss(mix),
              border: feedback
                ? feedback.dist < 50
                  ? '3px solid #64ffda'
                  : '3px solid #FFD700'
                : '3px solid rgba(255,255,255,0.22)',
            }}
          />
        </div>
      </div>

      {feedback && (
        <div
          style={{
            fontWeight: 600,
            color: feedback.dist < 50 ? '#64ffda' : '#FFD700',
          }}
        >
          {feedback.dist < 50
            ? 'Almost an exact match!'
            : feedback.dist < 100
              ? 'Very close!'
              : 'Good try!'}{' '}
          (+{feedback.pts} pts)
        </div>
      )}

      <div
        style={{
          width: 230,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {([0, 1, 2] as const).map((i) => (
          <div
            key={LABELS[i]}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span
              style={{
                width: 18,
                fontWeight: 'bold',
                color: SLIDER_COLORS[i],
              }}
            >
              {LABELS[i]}
            </span>
            <input
              type="range"
              min="0"
              max="255"
              value={mix[i]}
              disabled={Boolean(feedback)}
              aria-label={`${LABELS[i]} channel`}
              onChange={(e) => {
                const next: RGB = [...mix] as RGB;
                next[i] = Number(e.target.value);
                setMix(next);
              }}
              style={{ flex: 1, accentColor: SLIDER_COLORS[i] }}
            />
            <span
              style={{
                width: 30,
                fontSize: '12px',
                textAlign: 'right',
                color: SLIDER_COLORS[i],
              }}
            >
              {mix[i]}
            </span>
          </div>
        ))}
      </div>

      {!feedback && (
        <button
          type="button"
          className="zeli-chip-btn active"
          onClick={handleSubmit}
        >
          Check color match
        </button>
      )}
    </div>
  );
}
