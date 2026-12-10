/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const SIZE = 4;

const TILE_COLORS: Record<number, string> = {
  0: '#cdc1b4',
  2: '#eee4da',
  4: '#ede0c8',
  8: '#f2b179',
  16: '#f59563',
  32: '#f67c5f',
  64: '#f65e3b',
  128: '#edcf72',
  256: '#edcc61',
  512: '#edc850',
  1024: '#edc53f',
  2048: '#edc22e',
};

function emptyGrid(): number[][] {
  return Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
}

function addRandomTile(grid: number[][]): boolean {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return false;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  return true;
}

function mergeRow(row: number[]): { row: number[]; score: number } {
  const filtered = row.filter((v) => v !== 0);
  let score = 0;
  for (let i = 0; i < filtered.length - 1; i += 1) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      score += filtered[i];
      filtered.splice(i + 1, 1);
    }
  }
  while (filtered.length < SIZE) filtered.push(0);
  return { row: filtered, score };
}

function rotateGrid(grid: number[][]): number[][] {
  return Array.from({ length: SIZE }, (_, r) =>
    Array.from({ length: SIZE }, (_, c) => grid[SIZE - 1 - c][r]),
  );
}

export function Game2048({ onComplete }: MiniGameProps) {
  const [grid, setGrid] = useState<number[][]>(() => {
    const g = emptyGrid();
    addRandomTile(g);
    addRandomTile(g);
    return g;
  });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const getMaxTile = useCallback((g: number[][]) => Math.max(...g.flat()), []);

  const canMove = useCallback((g: number[][]) => {
    for (let r = 0; r < SIZE; r += 1) {
      for (let c = 0; c < SIZE; c += 1) {
        if (g[r][c] === 0) return true;
        if (c < SIZE - 1 && g[r][c] === g[r][c + 1]) return true;
        if (r < SIZE - 1 && g[r][c] === g[r + 1][c]) return true;
      }
    }
    return false;
  }, []);

  const move = useCallback(
    (dir: 'left' | 'up' | 'right' | 'down') => {
      if (gameOver || showGuide) return;
      let g = grid.map((r) => [...r]);
      const rotations = { left: 0, up: 1, right: 2, down: 3 };
      for (let i = 0; i < rotations[dir]; i += 1) g = rotateGrid(g);

      let moved = false;
      let gained = 0;
      const mergedGrid = g.map((row) => {
        const { row: merged, score: s } = mergeRow(row);
        gained += s;
        if (merged.some((v, idx) => v !== row[idx])) moved = true;
        return merged;
      });
      if (!moved) return;

      g = mergedGrid;
      for (let i = 0; i < (4 - rotations[dir]) % 4; i += 1) {
        g = rotateGrid(g);
      }

      addRandomTile(g);
      const nextScore = score + gained;
      setScore(nextScore);
      setGrid(g);

      if (!canMove(g)) {
        setGameOver(true);
        const maxTile = getMaxTile(g);
        const finalScore = Math.min(100, Math.round((maxTile / 2048) * 100));
        setTimeout(() => onComplete(finalScore), 500);
      }
    },
    [canMove, gameOver, getMaxTile, grid, onComplete, score, showGuide],
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      const map: Record<string, 'left' | 'right' | 'up' | 'down'> = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
      };
      if (map[e.key]) {
        e.preventDefault();
        move(map[e.key]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [move]);

  return (
    <div
      className="zeli-stage"
      onTouchStart={(e) => {
        touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        if (!touchRef.current) return;
        const dx = e.changedTouches[0].clientX - touchRef.current.x;
        const dy = e.changedTouches[0].clientY - touchRef.current.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      }}
    >
      <div className="zeli-hud">
        <span>
          Score: <strong className="zeli-gold">{score}</strong>
        </span>
        <span>
          Best tile: <strong className="zeli-mint">{getMaxTile(grid)}</strong>
        </span>
        <button
          type="button"
          className="zeli-chip-btn"
          onClick={() => setShowGuide((v) => !v)}
        >
          {showGuide ? 'Back to board' : 'How to play'}
        </button>
      </div>

      {showGuide ? (
        <div
          style={{
            maxWidth: 300,
            padding: '1rem',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.08)',
            fontSize: '0.88rem',
            lineHeight: 1.6,
            textAlign: 'center',
          }}
        >
          Use arrow keys, swipe on touch screens, or click the direction pad
          below to slide tiles. Matching numbers merge together (2 + 2 = 4) all
          the way up toward 2048!
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${SIZE}, 64px)`,
            gap: '6px',
            padding: '6px',
            background: '#bbada0',
            borderRadius: '8px',
            position: 'relative',
          }}
        >
          {grid.flat().map((val, idx) => (
            <div
              key={idx}
              style={{
                width: 64,
                height: 64,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: TILE_COLORS[val] || '#3c3a32',
                borderRadius: '4px',
                fontSize: val >= 1024 ? '18px' : val >= 128 ? '22px' : '24px',
                fontWeight: 'bold',
                color: val <= 4 ? '#776e65' : '#f9f6f2',
              }}
            >
              {val > 0 ? val : ''}
            </div>
          ))}
          {gameOver && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(0,0,0,0.55)',
                borderRadius: '8px',
                fontWeight: 'bold',
                color: '#FF6B6B',
              }}
            >
              Game Over! Best tile: {getMaxTile(grid)}
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: '6px' }}>
        <button type="button" className="zeli-dir-btn" onClick={() => move('left')} aria-label="Move left">
          ←
        </button>
        <button type="button" className="zeli-dir-btn" onClick={() => move('up')} aria-label="Move up">
          ↑
        </button>
        <button type="button" className="zeli-dir-btn" onClick={() => move('down')} aria-label="Move down">
          ↓
        </button>
        <button type="button" className="zeli-dir-btn" onClick={() => move('right')} aria-label="Move right">
          →
        </button>
      </div>

      <div className="zeli-hint">
        Slide with arrow keys, swipe, or buttons to combine matching tiles
      </div>
    </div>
  );
}
