import { Heart, Mail, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSessionData } from '../../context/SessionDataContext';
import { TWO_PERSON_COZY_PROMPTS } from '../../data/breatheActivities';

export function CozyPromptsActivity() {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const {
    breatheActivities,
    cycleCozyPrompt,
    setCozyPromptAnswer,
    prepareLetterFromSource,
  } = useSessionData();

  const currentPrompt =
    TWO_PERSON_COZY_PROMPTS[
      breatheActivities.promptIndex % TWO_PERSON_COZY_PROMPTS.length
    ];

  const handleSendAnswer = () => {
    const answer = breatheActivities.promptAnswer.trim();
    if (!answer) return;

    prepareLetterFromSource({
      sourceHeading: 'From Cozy Prompts',
      defaultSubject: 'Shared from Cozy Prompts',
      content: `${currentPrompt}\n\n${answer}`,
    });
    navigate('/letters');
  };

  return (
    <section className="paper-card" aria-label="Cozy prompts for two">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.6rem',
          marginBottom: '0.75rem',
        }}
      >
        <span
          className="page-eyebrow"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
        >
          <Heart size={13} aria-hidden="true" />
          Cozy Prompts for Two · Card{' '}
          {(breatheActivities.promptIndex % TWO_PERSON_COZY_PROMPTS.length) + 1}{' '}
          of {TWO_PERSON_COZY_PROMPTS.length}
        </span>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => cycleCozyPrompt(TWO_PERSON_COZY_PROMPTS.length)}
        >
          <RefreshCw size={13} aria-hidden="true" />
          Next card
        </button>
      </div>

      <p
        data-testid="cozy-prompt-question"
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.55rem',
          lineHeight: 1.32,
          marginBottom: '1rem',
        }}
      >
        {currentPrompt}
      </p>

      <label htmlFor="cozy-prompt-answer" className="field-label">
        Your playful answer or tiny note for {userProfile?.partnerName}
      </label>
      <textarea
        id="cozy-prompt-answer"
        className="text-area"
        rows={4}
        style={{ minHeight: '110px' }}
        value={breatheActivities.promptAnswer}
        onChange={(event) => setCozyPromptAnswer(event.target.value)}
        placeholder="Jot down your answer and send it when you smile..."
      />

      <div
        style={{
          marginTop: '0.85rem',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!breatheActivities.promptAnswer.trim()}
          onClick={handleSendAnswer}
        >
          <Mail size={14} aria-hidden="true" />
          Share answer in a letter
        </button>
      </div>
    </section>
  );
}
