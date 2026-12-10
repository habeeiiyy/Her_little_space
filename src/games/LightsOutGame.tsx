/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const SIZE = 5;

function generateSolvableGrid(): boolean[][] {
  const grid = Array.from({ length: SIZE }, () =>
    Array<boolean>(SIZE).fill(false),
  );
  const toggleCount = 5 + Math.floor(Math.random() * 6);
  for (let i = 0; i < toggleCount; i += 1) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    grid[r][c] = !grid[r][c];
    if (r > 0) grid[r - 1][c] = !grid[r - 1][c];
    if (r < SIZE - 1) grid[r + 1][c] = !grid[r + 1][c];
    if (c > 0) grid[r][c - 1] = !grid[r][c - 1];
    if (c < SIZE - 1) grid[r][c + 1] = !grid[r][c + 1];
  }
  if (grid.flat().every((v) => !v)) grid[2][2] = true;
  return grid;
}

export function LightsOutGame({ onComplete }: MiniGameProps) {
  const [grid, setGrid] = useState<boolean[][]>(generateSolvableGrid);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);

  const litCount = grid.flat().filter(Boolean).length;
  const totalCells = SIZE * SIZE;

  const toggle = useCallback(
    (r: number, c: number) => {
      if (done) return;
      const nextGrid = grid.map((row) => [...row]);
      const flip = (rr: number, cc: number) => {
        if (rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE) {
          nextGrid[rr][cc] = !nextGrid[rr][cc];
        }
      };
      flip(r, c);
      flip(r - 1, c);
      flip(r + 1, c);
      flip(r, c - 1);
      flip(r, c + 1);

      const nextMoves = moves + 1;
      setGrid(nextGrid);
      setMoves(nextMoves);

      if (nextGrid.flat().every((v) => !v)) {
        setDone(true);
        const score = Math.max(30, Math.min(100, 110 - nextMoves * 3));
        setTimeout(() => onComplete(score), 400);
      }
    },
    [done, grid, moves, onComplete],
  );

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Moves: <strong className="zeli-gold">{moves}</strong>
        </span>
        <span>
          Lights left:{' '}
          <strong style={{ color: litCount === 0 ? '#64ffda' : '#FF6B6B' }}>
            {litCount}/{totalCells}
          </strong>
        </span>
      </div>

      <div className="zeli-progress-track">
        <div
          className="zeli-progress-fill"
          style={{ width: `${((totalCells - litCount) / totalCells) * 100}%` }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${SIZE}, 48px)`,
          gap: '5px',
          padding: '8px',
          background: 'rgba(10,10,30,0.6)',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {grid.flat().map((on, idx) => {
          const r = Math.floor(idx / SIZE);
          const c = idx % SIZE;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggle(r, c)}
              aria-label={`Light ${r + 1},${c + 1} ${on ? 'on' : 'off'}`}
              style={{
                width: 48,
                height: 48,
                borderRadius: '10px',
                background: on
                  ? 'linear-gradient(135deg, #FFD700, #FFA500)'
                  : 'rgba(255,255,255,0.06)',
                border: on
                  ? '1px solid rgba(255,215,0,0.4)'
                  : '1px solid rgba(255,255,255,0.08)',
                fontSize: '20px',
              }}
            >
              {on ? '💡' : ''}
            </button>
          );
        })}
      </div>

      {done ? (
        <div className="zeli-banner-win">All lights gently dimmed!</div>
      ) : (
        <div className="zeli-hint">
          Turn off every light — tapping toggles neighbors too
        </div>
      )}
    </div>
  );
}
