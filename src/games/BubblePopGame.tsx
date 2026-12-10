/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const COLS = 8;
const ROWS = 8;
const COLORS = ['#FF6B6B', '#6BCB77', '#4D96FF', '#FFD93D', '#9B59B6'];
const CELL = 34;

type BubbleBoard = Array<Array<string | null>>;

function createBoard(): BubbleBoard {
  const board: BubbleBoard = [];
  for (let r = 0; r < 5; r += 1) {
    const row: Array<string | null> = [];
    for (let c = 0; c < COLS; c += 1) {
      row.push(COLORS[Math.floor(Math.random() * COLORS.length)]);
    }
    board.push(row);
  }
  for (let r = 5; r < ROWS; r += 1) {
    board.push(Array<string | null>(COLS).fill(null));
  }
  return board;
}

function findCluster(
  board: BubbleBoard,
  r: number,
  c: number,
  color: string,
  visited: Set<string>,
): Array<[number, number]> {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return [];
  const key = `${r},${c}`;
  if (visited.has(key) || board[r][c] !== color) return [];
  visited.add(key);
  return [
    [r, c],
    ...findCluster(board, r - 1, c, color, visited),
    ...findCluster(board, r + 1, c, color, visited),
    ...findCluster(board, r, c - 1, color, visited),
    ...findCluster(board, r, c + 1, color, visited),
  ];
}

export function BubblePopGame({ onComplete }: MiniGameProps) {
  const [board, setBoard] = useState<BubbleBoard>(createBoard);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);

  const handleClick = useCallback(
    (r: number, c: number) => {
      if (done) return;
      const color = board[r][c];
      if (!color) return;

      const cluster = findCluster(board, r, c, color, new Set());
      if (cluster.length < 3) return;

      const nextBoard = board.map((row) => [...row]);
      cluster.forEach(([cr, cc]) => {
        nextBoard[cr][cc] = null;
      });

      for (let col = 0; col < COLS; col += 1) {
        let writeRow = ROWS - 1;
        for (let row = ROWS - 1; row >= 0; row -= 1) {
          if (nextBoard[row][col] !== null) {
            if (writeRow !== row) {
              nextBoard[writeRow][col] = nextBoard[row][col];
              nextBoard[row][col] = null;
            }
            writeRow -= 1;
          }
        }
      }

      const nextScore = score + cluster.length * 10;
      setBoard(nextBoard);
      setScore(nextScore);
      setMoves((m) => m + 1);

      const hasColors = nextBoard.some((row) => row.some((cell) => cell !== null));
      if (!hasColors) {
        setDone(true);
        window.setTimeout(() => onComplete(100), 400);
        return;
      }

      let hasValidMove = false;
      for (let rr = 0; rr < ROWS && !hasValidMove; rr += 1) {
        for (let cc = 0; cc < COLS && !hasValidMove; cc += 1) {
          const cellColor = nextBoard[rr][cc];
          if (cellColor) {
            const cl = findCluster(nextBoard, rr, cc, cellColor, new Set());
            if (cl.length >= 3) hasValidMove = true;
          }
        }
      }

      if (!hasValidMove) {
        setDone(true);
        const finalScore = Math.min(100, Math.floor(nextScore / 5) + 20);
        window.setTimeout(() => onComplete(finalScore), 400);
      }
    },
    [board, done, onComplete, score],
  );

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Score: <strong className="zeli-gold">{score}</strong>
        </span>
        <span>
          Moves: <strong className="zeli-mint">{moves}</strong>
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
          gap: '3px',
          padding: '8px',
          background: 'rgba(10,10,30,0.65)',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {board.flat().map((cell, idx) => {
          const r = Math.floor(idx / COLS);
          const c = idx % COLS;
          return (
            <button
              key={idx}
              type="button"
              disabled={!cell}
              onClick={() => handleClick(r, c)}
              aria-label={cell ? `Bubble row ${r + 1} col ${c + 1}` : 'Empty'}
              style={{
                width: CELL,
                height: CELL,
                borderRadius: '50%',
                background: cell || 'rgba(255,255,255,0.03)',
                cursor: cell ? 'pointer' : 'default',
                border: cell
                  ? `2px solid ${cell}99`
                  : '1px solid rgba(255,255,255,0.04)',
              }}
            />
          );
        })}
      </div>

      {done ? (
        <div className="zeli-banner-win">Board finished! Score: {score}</div>
      ) : (
        <div className="zeli-hint">
          Click any group of 3 or more connected matching bubbles
        </div>
      )}
    </div>
  );
}
