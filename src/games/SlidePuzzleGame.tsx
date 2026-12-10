/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useEffect, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const SIZE = 3;
const GOAL = Array.from({ length: SIZE * SIZE }, (_, i) => (i + 1) % (SIZE * SIZE));

function shuffleTiles(): number[] {
  const arr = [...GOAL];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  let inv = 0;
  for (let i = 0; i < arr.length; i += 1) {
    for (let j = i + 1; j < arr.length; j += 1) {
      if (arr[i] && arr[j] && arr[i] > arr[j]) inv += 1;
    }
  }
  if (inv % 2 !== 0) [arr[0], arr[1]] = [arr[1], arr[0]];
  if (arr.every((v, i) => v === GOAL[i])) {
    [arr[7], arr[8]] = [arr[8], arr[7]];
  }
  return arr;
}

export function SlidePuzzleGame({ onComplete }: MiniGameProps) {
  const [tiles, setTiles] = useState<number[]>(shuffleTiles);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [done]);

  const blankIdx = tiles.indexOf(0);
  const isComplete = useCallback(
    (t: number[]) => t.every((v, i) => v === GOAL[i]),
    [],
  );

  const canSwap = useCallback(
    (idx: number) => {
      const bRow = Math.floor(blankIdx / SIZE);
      const bCol = blankIdx % SIZE;
      const tRow = Math.floor(idx / SIZE);
      const tCol = idx % SIZE;
      return Math.abs(bRow - tRow) + Math.abs(bCol - tCol) === 1;
    },
    [blankIdx],
  );

  const handleClick = useCallback(
    (idx: number) => {
      if (done || !canSwap(idx)) return;
      const nextTiles = [...tiles];
      [nextTiles[blankIdx], nextTiles[idx]] = [
        nextTiles[idx],
        nextTiles[blankIdx],
      ];
      const nextMoves = moves + 1;
      setTiles(nextTiles);
      setMoves(nextMoves);

      if (isComplete(nextTiles)) {
        setDone(true);
        const moveScore = Math.max(0, 100 - (nextMoves - 10) * 3);
        const timeScore = Math.max(0, 100 - elapsed * 2);
        setTimeout(
          () => onComplete(Math.min(100, Math.round((moveScore + timeScore) / 2))),
          400,
        );
      }
    },
    [blankIdx, canSwap, done, elapsed, isComplete, moves, onComplete, tiles],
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
      const map: Record<string, number> = {
        ArrowUp: SIZE,
        ArrowDown: -SIZE,
        ArrowLeft: 1,
        ArrowRight: -1,
      };
      const offset = map[e.key];
      if (offset !== undefined) {
        const targetIdx = blankIdx + offset;
        if (targetIdx >= 0 && targetIdx < SIZE * SIZE && canSwap(targetIdx)) {
          e.preventDefault();
          handleClick(targetIdx);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [blankIdx, canSwap, handleClick]);

  const correctCount = tiles.filter((v, i) => v !== 0 && v === GOAL[i]).length;

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Moves: <strong className="zeli-gold">{moves}</strong>
        </span>
        <span>
          Time: <strong className="zeli-mint">{elapsed}s</strong>
        </span>
        <span>
          In place: <strong style={{ color: '#c084fc' }}>{correctCount}/8</strong>
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${SIZE}, 72px)`,
          gap: '5px',
          padding: '8px',
          borderRadius: '12px',
          background: 'rgba(10,10,30,0.65)',
          border: done
            ? '2px solid #64ffda'
            : '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {tiles.map((val, idx) => {
          const isCorrect = val !== 0 && val === GOAL[idx];
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleClick(idx)}
              disabled={val === 0 || done}
              aria-label={val === 0 ? 'Empty slot' : `Tile ${val}`}
              style={{
                width: 72,
                height: 72,
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '26px',
                fontWeight: 'bold',
                background:
                  val === 0
                    ? 'rgba(255,255,255,0.03)'
                    : isCorrect
                      ? 'linear-gradient(135deg, rgba(100,255,218,0.22), rgba(100,255,218,0.08))'
                      : 'linear-gradient(135deg, #0cbfff, #7c3aed)',
                border:
                  val === 0
                    ? '1px dashed rgba(255,255,255,0.12)'
                    : isCorrect
                      ? '2px solid rgba(100,255,218,0.4)'
                      : '1px solid rgba(255,255,255,0.15)',
                color: 'white',
              }}
            >
              {val > 0 ? val : ''}
            </button>
          );
        })}
      </div>

      {done ? (
        <div className="zeli-banner-win">Puzzle solved in {moves} moves!</div>
      ) : (
        <div className="zeli-hint">
          Click a tile beside the empty slot (or use arrow keys)
        </div>
      )}
    </div>
  );
}
