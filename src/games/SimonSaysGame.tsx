/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

const COLORS = [
  { name: 'Rose', bg: '#EF4444', glow: 'rgba(239,68,68,0.5)' },
  { name: 'Sky', bg: '#3B82F6', glow: 'rgba(59,130,246,0.5)' },
  { name: 'Sage', bg: '#22C55E', glow: 'rgba(34,197,94,0.5)' },
  { name: 'Gold', bg: '#FFD700', glow: 'rgba(255,215,0,0.5)' },
];

export function SimonSaysGame({ onComplete }: MiniGameProps) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSeq, setPlayerSeq] = useState<number[]>([]);
  const [activeColor, setActiveColor] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [level, setLevel] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const timeouts = useRef<number[]>([]);

  const playSequence = useCallback((seq: number[]) => {
    setIsPlaying(true);
    seq.forEach((colorIdx, i) => {
      const t1 = window.setTimeout(() => setActiveColor(colorIdx), i * 650);
      const t2 = window.setTimeout(() => setActiveColor(null), i * 650 + 360);
      timeouts.current.push(t1, t2);
    });
    const t3 = window.setTimeout(() => setIsPlaying(false), seq.length * 650);
    timeouts.current.push(t3);
  }, []);

  const nextRound = useCallback(
    (currentSequence: number[]) => {
      const newColor = Math.floor(Math.random() * 4);
      const nextSeq = [...currentSequence, newColor];
      setSequence(nextSeq);
      setPlayerSeq([]);
      setLevel((l) => l + 1);
      playSequence(nextSeq);
    },
    [playSequence],
  );

  useEffect(() => {
    const t = window.setTimeout(() => nextRound([]), 200);
    timeouts.current.push(t);
    return () => {
      timeouts.current.forEach((id) => window.clearTimeout(id));
      timeouts.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePress = useCallback(
    (idx: number) => {
      if (isPlaying || gameOver) return;
      setActiveColor(idx);
      const flash = window.setTimeout(() => setActiveColor(null), 180);
      timeouts.current.push(flash);

      const nextPlayerSeq = [...playerSeq, idx];
      setPlayerSeq(nextPlayerSeq);

      const currentStep = nextPlayerSeq.length - 1;
      if (nextPlayerSeq[currentStep] !== sequence[currentStep]) {
        setGameOver(true);
        window.setTimeout(() => onComplete(Math.min(100, level * 12)), 400);
        return;
      }

      if (nextPlayerSeq.length === sequence.length) {
        const nextT = window.setTimeout(() => nextRound(sequence), 650);
        timeouts.current.push(nextT);
      }
    },
    [gameOver, isPlaying, level, nextRound, onComplete, playerSeq, sequence],
  );

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Level: <strong className="zeli-gold">{level}</strong>
        </span>
        <span style={{ color: isPlaying ? '#cbd5e1' : '#64ffda' }}>
          {gameOver
            ? `Reached Level ${level}`
            : isPlaying
              ? 'Watch the pattern...'
              : 'Repeat the pattern!'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '5px' }}>
        {sequence.map((_, i) => (
          <div
            key={i}
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background:
                i < playerSeq.length ? '#64ffda' : 'rgba(255,255,255,0.2)',
            }}
          />
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
        }}
      >
        {COLORS.map((color, idx) => (
          <button
            key={color.name}
            type="button"
            onClick={() => handlePress(idx)}
            disabled={isPlaying || gameOver}
            aria-label={color.name}
            style={{
              width: 96,
              height: 82,
              borderRadius: '16px',
              background: activeColor === idx ? color.bg : `${color.bg}33`,
              border: `3px solid ${activeColor === idx ? color.bg : `${color.bg}66`}`,
              boxShadow:
                activeColor === idx ? `0 0 22px ${color.glow}` : 'none',
              cursor: isPlaying || gameOver ? 'default' : 'pointer',
              color: 'white',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            {color.name}
          </button>
        ))}
      </div>

      {gameOver && (
        <div style={{ color: '#FCA5A5', fontWeight: 600, fontSize: '0.95rem' }}>
          Nice focus — reached Level {level}!
        </div>
      )}
    </div>
  );
}
