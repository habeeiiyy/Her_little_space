/**
 * Adapted from hajunho/zeli-web-games (Apache-2.0 License) — translated to English.
 */
import { useCallback, useState } from 'react';
import type { MiniGameProps } from './MemoryMatchGame';

interface GradientTile {
  hsl: string;
  lightness: number;
  idx: number;
}

function generateGradient(): GradientTile[] {
  const hue = Math.floor(Math.random() * 360);
  const count = 8;
  const colors: GradientTile[] = Array.from({ length: count }, (_, i) => {
    const lightness = 20 + (i / (count - 1)) * 60;
    return { hsl: `hsl(${hue}, 70%, ${lightness}%)`, lightness, idx: i };
  });
  return [...colors].sort(() => Math.random() - 0.5);
}

export function GradientSortGame({ onComplete }: MiniGameProps) {
  const [tiles] = useState<GradientTile[]>(generateGradient);
  const [order, setOrder] = useState<number[]>(() => tiles.map((_, i) => i));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);

  const isSorted = useCallback(
    (ord: number[]) => {
      const lightnesses = ord.map((i) => tiles[i].lightness);
      return (
        lightnesses.every((l, i) => i === 0 || l >= lightnesses[i - 1]) ||
        lightnesses.every((l, i) => i === 0 || l <= lightnesses[i - 1])
      );
    },
    [tiles],
  );

  const handleClick = useCallback(
    (idx: number) => {
      if (done) return;
      if (selected === null) {
        setSelected(idx);
        return;
      }

      const nextOrder = [...order];
      [nextOrder[selected], nextOrder[idx]] = [nextOrder[idx], nextOrder[selected]];
      const nextMoves = moves + 1;
      setOrder(nextOrder);
      setMoves(nextMoves);
      setSelected(null);

      if (isSorted(nextOrder)) {
        setDone(true);
        const score = Math.max(30, 100 - moves * 5);
        setTimeout(() => onComplete(Math.min(100, score)), 400);
      }
    },
    [done, isSorted, moves, onComplete, order, selected],
  );

  return (
    <div className="zeli-stage">
      <div className="zeli-hud">
        <span>
          Swaps: <strong className="zeli-gold">{moves}</strong>
        </span>
        <span style={{ opacity: 0.8 }}>Arrange dark → light (or light → dark)</span>
      </div>

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {order.map((colorIdx, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleClick(i)}
            aria-label={`Color shade ${i + 1}`}
            style={{
              width: 36,
              height: 82,
              borderRadius: '8px',
              cursor: done ? 'default' : 'pointer',
              background: tiles[colorIdx].hsl,
              border:
                selected === i
                  ? '3px solid #ffffff'
                  : '2px solid rgba(255,255,255,0.18)',
              transform: selected === i ? 'translateY(-6px)' : 'none',
              transition: 'all 0.15s',
            }}
          />
        ))}
      </div>

      {done ? (
        <div className="zeli-banner-win">
          Smooth gradient complete in {moves} swaps!
        </div>
      ) : (
        <div className="zeli-hint">Click any two tiles to swap their places</div>
      )}
    </div>
  );
}
