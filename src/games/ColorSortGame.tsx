/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const COLORS_MAP = {
  R: '#FF6B6B',
  G: '#64ffda',
  B: '#0cbfff',
  Y: '#FFD700',
} as const;

type ColorKey = keyof typeof COLORS_MAP;

const COLOR_NAMES: Record<ColorKey, string> = {
  R: 'Coral',
  G: 'Mint',
  B: 'Sky',
  Y: 'Sun',
};

const MAX_HEIGHT = 4;

function generatePuzzle(): ColorKey[][] {
  const colors = Object.keys(COLORS_MAP) as ColorKey[];
  const segments: ColorKey[] = [];
  colors.forEach((c) => {
    for (let i = 0; i < MAX_HEIGHT; i += 1) segments.push(c);
  });
  for (let i = segments.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [segments[i], segments[j]] = [segments[j], segments[i]];
  }
  const tubes: ColorKey[][] = [];
  for (let i = 0; i < 4; i += 1) {
    tubes.push(segments.slice(i * MAX_HEIGHT, (i + 1) * MAX_HEIGHT));
  }
  tubes.push([]);
  tubes.push([]);
  return tubes;
}

export function ColorSortGame({ onComplete }: MiniGameProps) {
  const [tubes, setTubes] = useState<ColorKey[][]>(generatePuzzle);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);

  const isSorted = useCallback(
    (t: ColorKey[][]) =>
      t.every(
        (tube) =>
          tube.length === 0 ||
          (tube.length === MAX_HEIGHT && tube.every((c) => c === tube[0])),
      ),
    [],
  );

  const handleClick = useCallback(
    (idx: number) => {
      if (done) return;
      if (selected === null) {
        if (tubes[idx].length > 0) setSelected(idx);
        return;
      }

      if (selected === idx) {
        setSelected(null);
        return;
      }

      const from = tubes[selected];
      const to = tubes[idx];

      if (to.length >= MAX_HEIGHT) {
        setSelected(null);
        return;
      }

      const topFrom = from[from.length - 1];
      const topTo = to.length > 0 ? to[to.length - 1] : null;

      if (topTo !== null && topTo !== topFrom) {
        setSelected(null);
        return;
      }

      const nextTubes = tubes.map((t) => [...t]);
      nextTubes[selected].pop();
      nextTubes[idx].push(topFrom);
      setTubes(nextTubes);
      setSelected(null);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (isSorted(nextTubes)) {
        setDone(true);
        const score = Math.max(50, 100 - (nextMoves - 8) * 3);
        setTimeout(() => onComplete(Math.min(100, score)), 400);
      }
    },
    [done, isSorted, moves, onComplete, selected, tubes],
  );

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Pours: <strong className="zeli-gold">{moves}</strong>
        </span>
      </div>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', flexWrap: 'wrap', justifyContent: 'center' }}>
        {tubes.map((tube, idx) => {
          const isTubeDone =
            tube.length === MAX_HEIGHT && tube.every((c) => c === tube[0]);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleClick(idx)}
              aria-label={`Bottle ${idx + 1} with ${tube.length} layers`}
              style={{
                width: 44,
                minHeight: 128,
                border:
                  selected === idx
                    ? '2px solid #FFD700'
                    : isTubeDone
                      ? '2px solid #64ffda'
                      : '2px solid rgba(255,255,255,0.2)',
                borderRadius: '0 0 12px 12px',
                borderTop: 'none',
                padding: '4px',
                display: 'flex',
                flexDirection: 'column-reverse',
                alignItems: 'center',
                gap: '2px',
                background: isTubeDone
                  ? 'rgba(100,255,218,0.06)'
                  : 'rgba(255,255,255,0.03)',
              }}
            >
              {tube.map((color, si) => (
                <div
                  key={si}
                  style={{
                    width: 32,
                    height: 27,
                    borderRadius: '4px',
                    background: COLORS_MAP[color],
                  }}
                />
              ))}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {(Object.keys(COLOR_NAMES) as ColorKey[]).map((key) => (
          <span key={key} style={{ fontSize: '11px', color: COLORS_MAP[key] }}>
            ● {COLOR_NAMES[key]}
          </span>
        ))}
      </div>

      {done ? (
        <div className="zeli-banner-win">All colors sorted cleanly!</div>
      ) : (
        <div className="zeli-hint">
          Group matching colors into their own bottle
        </div>
      )}
    </div>
  );
}
