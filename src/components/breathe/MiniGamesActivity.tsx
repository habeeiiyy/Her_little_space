import { Gamepad2, Mail, RotateCcw, Trophy, Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSessionData } from '../../context/SessionDataContext';
import { GAME_BY_ID, GAMES_CATALOG } from '../../games/registry';
import type { GameCategory } from '../../types';

const GAME_CATEGORIES: Array<{ id: GameCategory; label: string }> = [
  { id: 'all', label: 'All games' },
  { id: 'two-player', label: 'Two Players' },
  { id: 'puzzle', label: 'Puzzles' },
  { id: 'creative', label: 'Creative' },
  { id: 'arcade-brain', label: 'Memory & Arcade' },
];

export function MiniGamesActivity() {
  const navigate = useNavigate();
  const {
    gamesState,
    selectGameCategory,
    selectActiveGame,
    recordGameScore,
    prepareLetterFromSource,
  } = useSessionData();

  const [roundKey, setRoundKey] = useState(0);
  const [lastScore, setLastScore] = useState<number | null>(null);

  const visibleGames =
    gamesState.selectedCategory === 'all'
      ? GAMES_CATALOG
      : GAMES_CATALOG.filter(
          (g) => g.category === gamesState.selectedCategory,
        );

  const activeGame =
    GAME_BY_ID[gamesState.selectedGameId] ?? GAMES_CATALOG[0];
  const ActiveComponent = activeGame.component;
  const bestForActive = gamesState.bestScores[activeGame.id];

  const handleSelectGame = (gameId: string) => {
    selectActiveGame(gameId);
    setLastScore(null);
    setRoundKey((k) => k + 1);
  };

  const handleComplete = (score: number) => {
    setLastScore(score);
    recordGameScore(activeGame.id, score);
  };

  const handleShareGameResult = () => {
    const scoreLine =
      lastScore !== null
        ? `Just played ${activeGame.title} and scored ${lastScore}!`
        : `Let's play ${activeGame.title} together tonight.`;
    prepareLetterFromSource({
      sourceHeading: 'From Mini Games',
      defaultSubject: `Played ${activeGame.title}`,
      content: scoreLine,
    });
    navigate('/letters');
  };

  return (
    <div className="page-stack">
      <div
        className="mood-pill-list"
        role="group"
        aria-label="Filter games by category"
      >
        {GAME_CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`mood-pill ${
              gamesState.selectedCategory === category.id ? 'active' : ''
            }`}
            aria-pressed={gamesState.selectedCategory === category.id}
            onClick={() => selectGameCategory(category.id)}
          >
            {category.label}
          </button>
        ))}
      </div>

      <section className="mood-grid" aria-label="Available mini games">
        {visibleGames.map((game) => {
          const isSelected = game.id === activeGame.id;
          const bestScore = gamesState.bestScores[game.id];
          return (
            <button
              key={game.id}
              type="button"
              className={`mood-tile ${isSelected ? 'selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => handleSelectGame(game.id)}
              style={{
                backgroundColor: isSelected
                  ? 'var(--accent-rose-soft)'
                  : undefined,
                borderColor: isSelected ? 'var(--accent-rose)' : undefined,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.4rem',
                  marginBottom: '0.25rem',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {game.title}
                </span>
                {game.supportsTwoPlayers && (
                  <span
                    className="tag-chip"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.72rem',
                    }}
                  >
                    <Users size={11} aria-hidden="true" />
                    2P
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                {game.description}
              </p>
              {bestScore !== undefined && (
                <p
                  style={{
                    marginTop: '0.4rem',
                    fontSize: '0.76rem',
                    color: 'var(--accent-sage)',
                    fontWeight: 600,
                  }}
                >
                  Best this visit: {bestScore}
                </p>
              )}
            </button>
          );
        })}
      </section>

      <section
        className="paper-card"
        aria-label={`Playing ${activeGame.title}`}
        data-testid="active-game-card"
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <span
              className="page-eyebrow"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <Gamepad2 size={13} aria-hidden="true" />
              Now Playing
            </span>
            <h2 style={{ fontSize: '1.6rem', marginTop: '0.15rem' }}>
              {activeGame.title}
            </h2>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            {bestForActive !== undefined && (
              <span
                className="tag-chip"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                <Trophy size={12} aria-hidden="true" />
                Best: {bestForActive}
              </span>
            )}

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setLastScore(null);
                setRoundKey((k) => k + 1);
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              Restart
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleShareGameResult}
            >
              <Mail size={13} aria-hidden="true" />
              Send in a letter
            </button>
          </div>
        </div>

        {lastScore !== null && (
          <div
            className="alert-success"
            role="status"
            style={{ marginBottom: '1rem' }}
          >
            Round finished! Score: <strong>{lastScore}</strong>
          </div>
        )}

        <div className="zeli-board-frame">
          <ActiveComponent
            key={`${activeGame.id}-${roundKey}`}
            onComplete={handleComplete}
          />
        </div>
      </section>
    </div>
  );
}
