import { Check, Mail, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSessionData } from '../../context/SessionDataContext';

export function GroundingChecklistActivity() {
  const navigate = useNavigate();
  const {
    breatheActivities,
    updateGroundingStep,
    resetGroundingSteps,
    prepareLetterFromSource,
  } = useSessionData();

  const completedCount = breatheActivities.groundingSteps.filter(
    (step) => step.done,
  ).length;
  const wishStep = breatheActivities.groundingSteps.find(
    (step) => step.id === 'ground-1',
  );

  const handleSendWish = () => {
    const wishText = wishStep?.note.trim();
    if (!wishText) return;
    prepareLetterFromSource({
      sourceHeading: 'From Grounding Wish',
      defaultSubject: 'A quiet wish for you tonight',
      content: wishText,
    });
    navigate('/letters');
  };

  return (
    <section className="paper-card" aria-label="5-4-3-2-1 gentle grounding">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.6rem',
          marginBottom: '0.45rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.42rem' }}>5-4-3-2-1 Quiet Grounding</h2>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
            Come back into the room slowly—{completedCount} of{' '}
            {breatheActivities.groundingSteps.length} moments noticed.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={resetGroundingSteps}
        >
          <RotateCcw size={13} aria-hidden="true" />
          Clear check-in
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1rem' }}>
        {breatheActivities.groundingSteps.map((step) => (
          <div key={step.id} className="soft-panel" style={{ padding: '0.95rem 1.05rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginBottom: '0.45rem',
              }}
            >
              <label
                htmlFor={`grounding-note-${step.id}`}
                style={{ fontWeight: 600, fontSize: '0.93rem' }}
              >
                {step.count} · {step.label}
              </label>

              <button
                type="button"
                className={`btn btn-sm ${
                  step.done ? 'btn-primary' : 'btn-secondary'
                }`}
                aria-pressed={step.done}
                onClick={() =>
                  updateGroundingStep(step.id, { done: !step.done })
                }
              >
                <Check size={13} aria-hidden="true" />
                {step.done ? 'Noticed' : 'Mark'}
              </button>
            </div>

            <input
              id={`grounding-note-${step.id}`}
              type="text"
              className="text-input"
              value={step.note}
              onChange={(event) =>
                updateGroundingStep(step.id, { note: event.target.value })
              }
              placeholder={step.placeholder}
            />
          </div>
        ))}
      </div>

      {wishStep?.note.trim() && (
        <div
          style={{
            marginTop: '1rem',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleSendWish}
          >
            <Mail size={14} aria-hidden="true" />
            Send wish in a letter
          </button>
        </div>
      )}
    </section>
  );
}
