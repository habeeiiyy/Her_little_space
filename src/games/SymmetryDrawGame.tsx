/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const SIZE = 6;
const HALF = SIZE / 2;
const COLORS = ['#EF4444', '#3B82F6', '#22C55E', '#FFD700'];

function generatePattern(): Array<Array<string | null>> {
  return Array.from({ length: SIZE }, () =>
    Array.from({ length: HALF }, () =>
      Math.random() > 0.35
        ? COLORS[Math.floor(Math.random() * COLORS.length)]
        : null,
    ),
  );
}

export function SymmetryDrawGame({ onComplete }: MiniGameProps) {
  const [pattern] = useState<Array<Array<string | null>>>(generatePattern);
  const [canvas, setCanvas] = useState<Array<Array<string | null>>>(() =>
    Array.from({ length: SIZE }, () => Array<string | null>(HALF).fill(null)),
  );
  const [color, setColor] = useState<string | null>(COLORS[0]);
  const [isDragging, setIsDragging] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const paint = useCallback(
    (r: number, c: number) => {
      setCanvas((prev) => {
        const next = prev.map((row) => [...row]);
        next[r][c] = color;
        return next;
      });
    },
    [color],
  );

  let match = 0;
  let total = 0;
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < HALF; c += 1) {
      const expected = pattern[r][HALF - 1 - c];
      if (expected) {
        total += 1;
        if (canvas[r][c] === expected) match += 1;
      }
    }
  }
  const accuracy = total > 0 ? Math.round((match / total) * 100) : 50;

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Mirror accuracy:{' '}
          <strong
            style={{
              color:
                accuracy > 80
                  ? '#64ffda'
                  : accuracy > 50
                    ? '#FFD700'
                    : '#FCA5A5',
            }}
          >
            {accuracy}%
          </strong>
        </span>
      </div>

      <div className="zeli-hint">
        Mirror the left pattern onto the right side
      </div>

      <div style={{ display: 'flex', alignItems: 'stretch' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${HALF}, 32px)`,
            gap: '2px',
            padding: '4px',
            borderRadius: '10px 0 0 10px',
            background: 'rgba(0,0,0,0.25)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRight: 'none',
          }}
        >
          {pattern.flat().map((c, i) => (
            <div
              key={i}
              style={{
                width: 32,
                height: 32,
                background: c || 'rgba(30,30,50,0.85)',
                borderRadius: '3px',
              }}
            />
          ))}
        </div>

        <div
          style={{
            width: 4,
            background:
              'linear-gradient(180deg, transparent, rgba(255,215,0,0.7), transparent)',
          }}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${HALF}, 32px)`,
            gap: '2px',
            padding: '4px',
            borderRadius: '0 10px 10px 0',
            background: 'rgba(0,0,0,0.25)',
            border: '2px solid rgba(255,215,0,0.2)',
            borderLeft: 'none',
          }}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          onMouseLeave={() => setIsDragging(false)}
        >
          {canvas.flat().map((c, i) => {
            const r = Math.floor(i / HALF);
            const col = i % HALF;
            return (
              <button
                key={i}
                type="button"
                onClick={() => paint(r, col)}
                onMouseEnter={() => {
                  if (isDragging) paint(r, col);
                }}
                aria-label={`Mirror cell ${r + 1},${col + 1}`}
                style={{
                  width: 32,
                  height: 32,
                  background: c || 'rgba(30,30,50,0.85)',
                  borderRadius: '3px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  cursor: 'crosshair',
                }}
              />
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setColor(c)}
            aria-label={`Select color ${c}`}
            style={{
              width: 30,
              height: 30,
              borderRadius: '8px',
              background: c,
              border:
                color === c ? '3px solid white' : '2px solid rgba(255,255,255,0.2)',
            }}
          />
        ))}
        <button
          type="button"
          onClick={() => setColor(null)}
          aria-label="Eraser"
          style={{
            width: 30,
            height: 30,
            borderRadius: '8px',
            background: '#1a1a2e',
            border:
              color === null
                ? '3px solid white'
                : '2px solid rgba(255,255,255,0.2)',
            color: 'white',
            fontSize: '13px',
          }}
        >
          ✕
        </button>
      </div>

      <button
        type="button"
        className="zeli-chip-btn active"
        onClick={() => {
          setSubmitted(true);
          onComplete(accuracy);
        }}
      >
        {submitted ? `Completed (${accuracy}%)` : `Finish drawing (${accuracy}%)`}
      </button>
    </div>
  );
}
