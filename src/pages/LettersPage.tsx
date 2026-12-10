import { CheckCircle2, Send, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSessionData } from '../context/SessionDataContext';
import { sendPrivateLetterEmail } from '../services/emailService';

export function LettersPage() {
  const { currentUser, userProfile } = useAuth();
  const {
    letterSourceHeading,
    setLetterSourceHeading,
    letterSubject,
    setLetterSubject,
    letterBody,
    setLetterBody,
    clearLetterDraft,
  } = useSessionData();

  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!currentUser || !userProfile) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSendError(null);
    setSuccessMessage(null);
    setIsSending(true);

    const result = await sendPrivateLetterEmail({
      sender: currentUser,
      sourceHeading: letterSourceHeading,
      subject: letterSubject,
      message: letterBody,
    });

    setIsSending(false);

    if (result.ok) {
      clearLetterDraft();
      setSuccessMessage(
        `Your letter has been delivered to ${result.recipientName}, and the draft has been cleared.`,
      );
      return;
    }

    setSendError(result.error);
  };

  const hasDraft = Boolean(
    letterSourceHeading.trim() || letterSubject.trim() || letterBody.trim(),
  );

  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="page-eyebrow">Private Letters</span>
        <h1 className="page-title">
          Write a letter to {userProfile.partnerName}
        </h1>
        <p className="page-subtitle">
          Unsent drafts stay safely kept while you refresh or explore other
          rooms. Once sent by email, the draft is cleared and nothing is saved
          inside this space.
        </p>
      </header>

      <section className="paper-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '1.1rem',
            paddingBottom: '0.85rem',
            borderBottom: '1px solid var(--border-warm)',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '0.82rem',
                color: 'var(--ink-muted)',
                display: 'block',
              }}
            >
              Recipient
            </span>
            <strong style={{ fontSize: '1.05rem', color: 'var(--ink-primary)' }}>
              To: {userProfile.partnerName}
            </strong>
          </div>

          <span className="tag-chip">From: {userProfile.displayName}</span>
        </div>

        {successMessage && (
          <div
            className="alert-success"
            role="status"
            style={{
              marginBottom: '1.15rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.55rem',
            }}
          >
            <CheckCircle2
              size={18}
              style={{ flexShrink: 0, marginTop: '0.15rem' }}
              aria-hidden="true"
            />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div style={{ marginBottom: '1rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                marginBottom: '0.4rem',
              }}
            >
              <label
                htmlFor="letter-source-heading"
                className="field-label"
                style={{ marginBottom: 0 }}
              >
                Email heading section (optional)
              </label>

              {letterSourceHeading && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '0.2rem 0.55rem', fontSize: '0.76rem' }}
                  onClick={() => setLetterSourceHeading('')}
                  aria-label="Remove section heading"
                >
                  <X size={12} aria-hidden="true" />
                  Remove heading
                </button>
              )}
            </div>

            <input
              id="letter-source-heading"
              type="text"
              className="text-input"
              value={letterSourceHeading}
              onChange={(event) => {
                setLetterSourceHeading(event.target.value);
                if (sendError) setSendError(null);
                if (successMessage) setSuccessMessage(null);
              }}
              placeholder="e.g., From Quotes, From Journal, or your own section title..."
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="letter-subject" className="field-label">
              Subject (optional)
            </label>
            <input
              id="letter-subject"
              type="text"
              className="text-input"
              value={letterSubject}
              onChange={(event) => {
                setLetterSubject(event.target.value);
                if (sendError) setSendError(null);
                if (successMessage) setSuccessMessage(null);
              }}
              placeholder={`A little note for ${userProfile.partnerName}...`}
            />
          </div>

          <div>
            <label htmlFor="letter-body" className="field-label">
              Your letter
            </label>
            <textarea
              id="letter-body"
              className="text-area"
              rows={9}
              value={letterBody}
              onChange={(event) => {
                setLetterBody(event.target.value);
                if (sendError) setSendError(null);
                if (successMessage) setSuccessMessage(null);
              }}
              placeholder={`Dear ${userProfile.partnerName},`}
            />
          </div>

          {sendError && (
            <div className="alert-gentle" role="alert">
              {sendError}
            </div>
          )}

          <div
            style={{
              marginTop: '1.15rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                clearLetterDraft();
                setSendError(null);
              }}
              disabled={!hasDraft || isSending}
            >
              <Trash2 size={14} aria-hidden="true" />
              Clear draft
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSending || !letterBody.trim()}
            >
              <Send size={15} aria-hidden="true" />
              {isSending ? 'Sending...' : 'Send Email'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
