/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const GRID = 15;
const CELL = 20;
const SPEED = 135;

interface Point {
  x: number;
  y: number;
}

function spawnFood(snake: Point[]): Point {
  let food: Point;
  do {
    food = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
  } while (snake.some((seg) => seg.x === food.x && seg.y === food.y));
  return food;
}

export function SnakeGame({ onComplete }: MiniGameProps) {
  const [snake, setSnake] = useState<Point[]>([{ x: 7, y: 7 }]);
  const [food, setFood] = useState<Point>({ x: 10, y: 10 });
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const scoreRef = useRef(0);

  const handleDir = useCallback((dx: number, dy: number) => {
    const d = dirRef.current;
    if (dx !== -d.x || dy !== -d.y) {
      dirRef.current = { x: dx, y: dy };
    }
  }, []);

  useEffect(() => {
    if (!started || gameOver) return;
    const kd = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      const d = dirRef.current;
      if (e.key === 'ArrowUp' && d.y !== 1) {
        e.preventDefault();
        dirRef.current = { x: 0, y: -1 };
      } else if (e.key === 'ArrowDown' && d.y !== -1) {
        e.preventDefault();
        dirRef.current = { x: 0, y: 1 };
      } else if (e.key === 'ArrowLeft' && d.x !== 1) {
        e.preventDefault();
        dirRef.current = { x: -1, y: 0 };
      } else if (e.key === 'ArrowRight' && d.x !== -1) {
        e.preventDefault();
        dirRef.current = { x: 1, y: 0 };
      }
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [gameOver, started]);

  useEffect(() => {
    if (!started || gameOver) return;
    const loop = window.setInterval(() => {
      setSnake((prev) => {
        const d = dirRef.current;
        const head = { x: prev[0].x + d.x, y: prev[0].y + d.y };
        if (
          head.x < 0 ||
          head.x >= GRID ||
          head.y < 0 ||
          head.y >= GRID ||
          prev.some((s) => s.x === head.x && s.y === head.y)
        ) {
          setGameOver(true);
          window.setTimeout(
            () => onComplete(Math.min(100, Math.round(scoreRef.current * 10))),
            350,
          );
          return prev;
        }
        const nextSnake = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          scoreRef.current += 1;
          setScore(scoreRef.current);
          setFood(spawnFood(nextSnake));
        } else {
          nextSnake.pop();
        }
        return nextSnake;
      });
    }, SPEED);
    return () => window.clearInterval(loop);
  }, [food, gameOver, onComplete, started]);

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Apples: <strong className="zeli-mint">{score}</strong>
        </span>
        {!started && !gameOver && (
          <button
            type="button"
            className="zeli-chip-btn active"
            onClick={() => setStarted(true)}
          >
            Start Snake
          </button>
        )}
      </div>

      <div
        style={{
          width: GRID * CELL,
          height: GRID * CELL,
          borderRadius: '10px',
          position: 'relative',
          background: 'linear-gradient(135deg, #0a1628, #0a0a1e)',
          border: '2px solid rgba(100,255,218,0.16)',
        }}
      >
        {snake.map((seg, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: seg.x * CELL + 1,
              top: seg.y * CELL + 1,
              width: CELL - 2,
              height: CELL - 2,
              borderRadius: i === 0 ? '6px' : '4px',
              background:
                i === 0
                  ? 'linear-gradient(135deg, #64ffda, #22c55e)'
                  : `rgba(34,197,94,${1 - (i / snake.length) * 0.45})`,
            }}
          />
        ))}

        <div
          style={{
            position: 'absolute',
            left: food.x * CELL,
            top: food.y * CELL,
            width: CELL,
            height: CELL,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
          }}
        >
          🍎
        </div>

        {gameOver && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0,0,0,0.55)',
              borderRadius: '8px',
            }}
          >
            <div style={{ fontWeight: 'bold', color: '#FF6B6B' }}>
              Game Over!
            </div>
            <div style={{ color: '#FFD700', fontSize: '0.9rem' }}>
              Apples collected: {score}
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        <button
          type="button"
          className="zeli-dir-btn"
          onClick={() => handleDir(0, -1)}
          aria-label="Up"
        >
          ▲
        </button>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            className="zeli-dir-btn"
            onClick={() => handleDir(-1, 0)}
            aria-label="Left"
          >
            ◀
          </button>
          <button
            type="button"
            className="zeli-dir-btn"
            onClick={() => handleDir(0, 1)}
            aria-label="Down"
          >
            ▼
          </button>
          <button
            type="button"
            className="zeli-dir-btn"
            onClick={() => handleDir(1, 0)}
            aria-label="Right"
          >
            ▶
          </button>
        </div>
      </div>

      <div className="zeli-hint">Use arrow keys or buttons to guide the snake</div>
    </div>
  );
}
