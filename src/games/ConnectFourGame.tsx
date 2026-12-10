/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English
 * with Pass & Play two-player support added alongside Solo vs Computer.
 */
import { useCallback, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const ROWS = 6;
const COLS = 7;

type Disc = '🔴' | '🟡' | null;
type PlayMode = 'two-player' | 'vs-computer';

function checkConnectWinner(board: Disc[][], player: Exclude<Disc, null>): string[] | null {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      if (board[r][c] !== player) continue;
      for (const [dr, dc] of dirs) {
        const cells: string[] = [];
        for (let i = 0; i < 4; i += 1) {
          const nr = r + dr * i;
          const nc = c + dc * i;
          if (
            nr < 0 ||
            nr >= ROWS ||
            nc < 0 ||
            nc >= COLS ||
            board[nr][nc] !== player
          ) {
            break;
          }
          cells.push(`${nr},${nc}`);
        }
        if (cells.length >= 4) return cells;
      }
    }
  }
  return null;
}

export function ConnectFourGame({ onComplete }: MiniGameProps) {
  const [mode, setMode] = useState<PlayMode>('two-player');
  const [board, setBoard] = useState<Disc[][]>(() =>
    Array.from({ length: ROWS }, () => Array<Disc>(COLS).fill(null)),
  );
  const [turn, setTurn] = useState<'🔴' | '🟡'>('🔴');
  const [winner, setWinner] = useState<'🔴' | '🟡' | 'draw' | null>(null);
  const [winCells, setWinCells] = useState<string[]>([]);
  const [aiThinking, setAiThinking] = useState(false);

  const resetBoard = (nextMode: PlayMode = mode) => {
    setMode(nextMode);
    setBoard(Array.from({ length: ROWS }, () => Array<Disc>(COLS).fill(null)));
    setTurn('🔴');
    setWinner(null);
    setWinCells([]);
    setAiThinking(false);
  };

  const dropInColumn = useCallback(
    (col: number) => {
      if (winner || aiThinking) return;

      const nextBoard = board.map((row) => [...row]);
      let row = -1;
      for (let r = ROWS - 1; r >= 0; r -= 1) {
        if (!nextBoard[r][col]) {
          row = r;
          break;
        }
      }
      if (row < 0) return;

      nextBoard[row][col] = turn;
      setBoard(nextBoard);

      const win = checkConnectWinner(nextBoard, turn);
      if (win) {
        setWinner(turn);
        setWinCells(win);
        setTimeout(() => onComplete(turn === '🔴' ? 100 : 80), 400);
        return;
      }

      if (nextBoard[0].every((cell) => cell !== null)) {
        setWinner('draw');
        setTimeout(() => onComplete(60), 400);
        return;
      }

      const nextTurn = turn === '🔴' ? '🟡' : '🔴';
      setTurn(nextTurn);

      if (mode === 'vs-computer' && nextTurn === '🟡') {
        setAiThinking(true);
        setTimeout(() => {
          const aiBoard = nextBoard.map((r) => [...r]);
          let bestCol = -1;

          for (let c = 0; c < COLS && bestCol < 0; c += 1) {
            for (let r = ROWS - 1; r >= 0; r -= 1) {
              if (!aiBoard[r][c]) {
                aiBoard[r][c] = '🟡';
                if (checkConnectWinner(aiBoard, '🟡')) bestCol = c;
                aiBoard[r][c] = null;
                break;
              }
            }
          }

          if (bestCol < 0) {
            for (let c = 0; c < COLS && bestCol < 0; c += 1) {
              for (let r = ROWS - 1; r >= 0; r -= 1) {
                if (!aiBoard[r][c]) {
                  aiBoard[r][c] = '🔴';
                  if (checkConnectWinner(aiBoard, '🔴')) bestCol = c;
                  aiBoard[r][c] = null;
                  break;
                }
              }
            }
          }

          if (bestCol < 0) {
            const openCols = Array.from({ length: COLS }, (_, i) => i).filter(
              (c) => aiBoard[0][c] === null,
            );
            bestCol = openCols[Math.floor(Math.random() * openCols.length)] ?? 0;
          }

          for (let r = ROWS - 1; r >= 0; r -= 1) {
            if (!aiBoard[r][bestCol]) {
              aiBoard[r][bestCol] = '🟡';
              setBoard(aiBoard);
              const aiWin = checkConnectWinner(aiBoard, '🟡');
              if (aiWin) {
                setWinner('🟡');
                setWinCells(aiWin);
                setTimeout(() => onComplete(35), 400);
              } else if (aiBoard[0].every((cell) => cell !== null)) {
                setWinner('draw');
                setTimeout(() => onComplete(60), 400);
              }
              break;
            }
          }

          setTurn('🔴');
          setAiThinking(false);
        }, 350);
      }
    },
    [aiThinking, board, mode, onComplete, turn, winner],
  );

  const playerOneLabel = mode === 'two-player' ? 'Nazneen' : 'You';
  const playerTwoLabel = mode === 'two-player' ? 'Habeeb' : 'Computer';

  return (
    <div className="zeli-stage">
      <div className="zeli-mode-row">
        <button
          type="button"
          className={`zeli-chip-btn ${mode === 'two-player' ? 'active' : ''}`}
          onClick={() => resetBoard('two-player')}
        >
          Two Players (Nazneen &amp; Habeeb)
        </button>
        <button
          type="button"
          className={`zeli-chip-btn ${mode === 'vs-computer' ? 'active' : ''}`}
          onClick={() => resetBoard('vs-computer')}
        >
          Solo vs Computer
        </button>
      </div>

      <div className="zeli-hud">
        <span>
          {winner === 'draw'
            ? "It's a draw!"
            : winner
              ? `${winner === '🔴' ? playerOneLabel : playerTwoLabel} wins!`
              : `Turn: ${turn === '🔴' ? `${playerOneLabel} (Red)` : `${playerTwoLabel} (Gold)`}`}
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gap: '4px',
          padding: '10px',
          borderRadius: '14px',
          background:
            'linear-gradient(135deg, rgba(59,130,246,0.32), rgba(59,130,246,0.15))',
          border: '2px solid rgba(96,165,250,0.45)',
        }}
      >
        {board.flat().map((cell, index) => {
          const r = Math.floor(index / COLS);
          const c = index % COLS;
          const isWin = winCells.includes(`${r},${c}`);
          return (
            <button
              key={index}
              type="button"
              onClick={() => dropInColumn(c)}
              aria-label={`Row ${r + 1} Column ${c + 1}${cell ? ` ${cell}` : ''}`}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                background: cell ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.1)',
                border: isWin
                  ? '2px solid #FFD700'
                  : '1px solid rgba(255,255,255,0.12)',
                cursor: winner || aiThinking ? 'default' : 'pointer',
              }}
            >
              {cell || ''}
            </button>
          );
        })}
      </div>

      <div className="zeli-hint">
        🔴 {playerOneLabel} · 🟡 {playerTwoLabel} — Click any column to drop a
        disc
      </div>
    </div>
  );
}
