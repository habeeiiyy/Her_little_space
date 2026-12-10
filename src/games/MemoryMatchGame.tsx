/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useState } from 'react';

export interface MiniGameProps {
  onComplete: (score: number) => void;
}

const EMOJIS = ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼'];

interface MemoryCard {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

function generateCards(): MemoryCard[] {
  return [...EMOJIS, ...EMOJIS]
    .map((emoji, index) => ({
      id: index,
      emoji,
      flipped: false,
      matched: false,
    }))
    .sort(() => Math.random() - 0.5);
}

export function MemoryMatchGame({ onComplete }: MiniGameProps) {
  const [cards, setCards] = useState<MemoryCard[]>(generateCards);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [locked, setLocked] = useState(false);

  const handleFlip = useCallback(
    (idx: number) => {
      if (locked || cards[idx].flipped || cards[idx].matched) return;

      const updated = cards.map((card, i) =>
        i === idx ? { ...card, flipped: true } : card,
      );
      setCards(updated);

      const nextFlipped = [...flippedIndices, idx];
      setFlippedIndices(nextFlipped);

      if (nextFlipped.length === 2) {
        const nextMoves = moves + 1;
        setMoves(nextMoves);
        setLocked(true);

        const [firstIdx, secondIdx] = nextFlipped;
        if (updated[firstIdx].emoji === updated[secondIdx].emoji) {
          const matchedCards = updated.map((card, i) =>
            i === firstIdx || i === secondIdx ? { ...card, matched: true } : card,
          );
          setCards(matchedCards);
          const nextMatches = matches + 1;
          setMatches(nextMatches);
          setFlippedIndices([]);
          setLocked(false);

          if (nextMatches >= EMOJIS.length) {
            setTimeout(() => onComplete(Math.max(30, 100 - moves * 5)), 400);
          }
        } else {
          setTimeout(() => {
            setCards((prev) =>
              prev.map((card, i) =>
                i === firstIdx || i === secondIdx
                  ? { ...card, flipped: false }
                  : card,
              ),
            );
            setFlippedIndices([]);
            setLocked(false);
          }, 750);
        }
      }
    },
    [cards, flippedIndices, locked, matches, moves, onComplete],
  );

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Moves: <strong className="zeli-gold">{moves}</strong>
        </span>
        <span>
          Matches: <strong className="zeli-mint">{matches}/6</strong>
        </span>
      </div>

      <div className="zeli-progress-track">
        <div
          className="zeli-progress-fill"
          style={{ width: `${(matches / 6) * 100}%` }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '8px',
        }}
      >
        {cards.map((card, idx) => (
          <button
            key={card.id}
            type="button"
            onClick={() => handleFlip(idx)}
            aria-label={
              card.flipped || card.matched ? card.emoji : `Card ${idx + 1}`
            }
            style={{
              width: 58,
              height: 64,
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: card.flipped || card.matched ? '26px' : '18px',
              background: card.matched
                ? 'rgba(100,255,218,0.16)'
                : card.flipped
                  ? 'rgba(255,255,255,0.1)'
                  : 'linear-gradient(135deg, rgba(167,139,250,0.28), rgba(124,58,237,0.12))',
              border: card.matched
                ? '2px solid rgba(100,255,218,0.45)'
                : card.flipped
                  ? '2px solid rgba(255,215,0,0.45)'
                  : '2px solid rgba(167,139,250,0.32)',
              color: 'white',
            }}
          >
            {card.flipped || card.matched ? card.emoji : '?'}
          </button>
        ))}
      </div>

      {matches >= 6 && (
        <div className="zeli-banner-win">
          All pairs matched in {moves} moves!
        </div>
      )}
    </div>
  );
}
