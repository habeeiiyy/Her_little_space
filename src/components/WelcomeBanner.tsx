import { Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSessionData } from '../context/SessionDataContext';

export function WelcomeBanner() {
  const { userProfile } = useAuth();
  const { welcomeDismissed, dismissWelcome } = useSessionData();

  if (!userProfile || welcomeDismissed) {
    return null;
  }

  return (
    <section
      className="welcome-banner"
      aria-label="Personal welcome message"
      data-testid="welcome-banner"
    >
      <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
        <span
          aria-hidden="true"
          style={{
            marginTop: '0.2rem',
            color: 'var(--accent-rose)',
            flexShrink: 0,
          }}
        >
          <Sparkles size={20} />
        </span>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
            {userProfile.welcomeHeadline}
          </h2>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
            {userProfile.welcomeMessage}
          </p>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={dismissWelcome}
        aria-label="Dismiss welcome message"
      >
        <X size={15} />
      </button>
    </section>
  );
}
