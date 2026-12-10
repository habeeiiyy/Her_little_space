/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English
 * with Pass & Play two-player support added alongside Solo vs Computer.
 */
import { useCallback, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const SIZE = 9;
const EMPTY = 0;
const PLAYER_ONE = 1;
const PLAYER_TWO = 2;

type CellValue = typeof EMPTY | typeof PLAYER_ONE | typeof PLAYER_TWO;
type PlayMode = 'two-player' | 'vs-computer';

function createBoard(): CellValue[][] {
  return Array.from({ length: SIZE }, () => Array<CellValue>(SIZE).fill(EMPTY));
}

function checkFive(board: CellValue[][], player: CellValue): boolean {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      for (const [dr, dc] of dirs) {
        let count = 0;
        for (let i = 0; i < 5; i += 1) {
          const nr = r + dr * i;
          const nc = c + dc * i;
          if (
            nr >= 0 &&
            nr < SIZE &&
            nc >= 0 &&
            nc < SIZE &&
            board[nr][nc] === player
          ) {
            count += 1;
          }
        }
        if (count === 5) return true;
      }
    }
  }
  return false;
}

export function MiniGomokuGame({ onComplete }: MiniGameProps) {
  const [mode, setMode] = useState<PlayMode>('two-player');
  const [board, setBoard] = useState<CellValue[][]>(createBoard);
  const [turn, setTurn] = useState<typeof PLAYER_ONE | typeof PLAYER_TWO>(
    PLAYER_ONE,
  );
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState('');
  const [lastMove, setLastMove] = useState<[number, number] | null>(null);

  const resetBoard = (nextMode: PlayMode = mode) => {
    setMode(nextMode);
    setBoard(createBoard());
    setTurn(PLAYER_ONE);
    setGameOver(false);
    setMessage('');
    setLastMove(null);
  };

  const aiPlay = useCallback((b: CellValue[][]): [number, number] | null => {
    const dirs = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ];
    let best: [number, number] | null = null;
    let bestScore = -1;

    for (let r = 0; r < SIZE; r += 1) {
      for (let c = 0; c < SIZE; c += 1) {
        if (b[r][c] !== EMPTY) continue;
        let score = 4 - Math.abs(r - 4) + (4 - Math.abs(c - 4));
        for (const [dr, dc] of dirs) {
          let aiCount = 0;
          let pCount = 0;
          for (let i = -4; i <= 4; i += 1) {
            const nr = r + dr * i;
            const nc = c + dc * i;
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
              if (b[nr][nc] === PLAYER_TWO) aiCount += 1;
              if (b[nr][nc] === PLAYER_ONE) pCount += 1;
            }
          }
          score += aiCount * 3 + pCount * 2;
        }
        b[r][c] = PLAYER_TWO;
        if (checkFive(b, PLAYER_TWO)) score += 1000;
        b[r][c] = PLAYER_ONE;
        if (checkFive(b, PLAYER_ONE)) score += 500;
        b[r][c] = EMPTY;
        if (score > bestScore) {
          bestScore = score;
          best = [r, c];
        }
      }
    }
    return best;
  }, []);

  const playerOneLabel = mode === 'two-player' ? 'Nazneen' : 'You';
  const playerTwoLabel = mode === 'two-player' ? 'Habeeb' : 'Computer';

  const handleClick = useCallback(
    (r: number, c: number) => {
      if (gameOver || board[r][c] !== EMPTY) return;
      const nb = board.map((row) => [...row]);
      nb[r][c] = turn;
      setLastMove([r, c]);

      if (checkFive(nb, turn)) {
        setBoard(nb);
        setGameOver(true);
        const winnerName = turn === PLAYER_ONE ? playerOneLabel : playerTwoLabel;
        setMessage(`${winnerName} wins with five in a row!`);
        setTimeout(() => onComplete(100), 600);
        return;
      }

      if (mode === 'vs-computer') {
        const aiMove = aiPlay(nb);
        if (aiMove) {
          nb[aiMove[0]][aiMove[1]] = PLAYER_TWO;
          setLastMove(aiMove);
          if (checkFive(nb, PLAYER_TWO)) {
            setBoard(nb);
            setGameOver(true);
            setMessage('Computer made five in a row!');
            setTimeout(() => onComplete(35), 600);
            return;
          }
        }
      } else {
        setTurn(turn === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE);
      }

      setBoard(nb);
      if (nb.every((row) => row.every((cell) => cell !== EMPTY))) {
        setGameOver(true);
        setMessage('Friendly draw!');
        setTimeout(() => onComplete(60), 600);
      }
    },
    [aiPlay, board, gameOver, mode, onComplete, playerOneLabel, playerTwoLabel, turn],
  );

  const cellSize = 34;
  const stoneCount = board.flat().filter((c) => c !== EMPTY).length;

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
          ⚫ {playerOneLabel} vs ⚪ {playerTwoLabel}{' '}
          <span style={{ opacity: 0.75 }}>({stoneCount} stones)</span>
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${SIZE}, ${cellSize}px)`,
          background: 'linear-gradient(135deg, #D4A574, #C4955A)',
          padding: '2px',
          borderRadius: '6px',
          border: gameOver ? '3px solid #FFD700' : '2px solid #B8925A',
        }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isLast =
              lastMove !== null && lastMove[0] === r && lastMove[1] === c;
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleClick(r, c)}
                aria-label={`Board cell ${r + 1}, ${c + 1}`}
                style={{
                  width: cellSize,
                  height: cellSize,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '0.5px solid #B8925A',
                  cursor: !gameOver && cell === EMPTY ? 'pointer' : 'default',
                  background: 'transparent',
                  padding: 0,
                }}
              >
                {cell !== EMPTY && (
                  <div
                    style={{
                      width: cellSize - 6,
                      height: cellSize - 6,
                      borderRadius: '50%',
                      background:
                        cell === PLAYER_ONE
                          ? 'radial-gradient(circle at 35% 35%, #444, #000)'
                          : 'radial-gradient(circle at 35% 35%, #fff, #ccc)',
                      boxShadow: isLast
                        ? '0 0 0 2px #FF6B6B'
                        : '0 1px 3px rgba(0,0,0,0.4)',
                    }}
                  />
                )}
              </button>
            );
          }),
        )}
      </div>

      {message ? (
        <div className="zeli-banner-win">{message}</div>
      ) : (
        <div className="zeli-hint">
          {turn === PLAYER_ONE
            ? `${playerOneLabel}'s turn (Black stone)`
            : `${playerTwoLabel}'s turn (White stone)`}{' '}
          — Place 5 stones in any row
        </div>
      )}
    </div>
  );
}
