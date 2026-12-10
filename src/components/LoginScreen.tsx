import { Heart, Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { UserId } from '../types';
import { USER_PROFILES } from '../utils/auth';
import { SecurityNotice } from './SecurityNotice';

export function LoginScreen() {
  const { login } = useAuth();
  const [selectedUser, setSelectedUser] = useState<UserId | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSelectUser = (user: UserId) => {
    setSelectedUser(user);
    setPassphrase('');
    setErrorMessage(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedUser) return;

    const result = login(selectedUser, passphrase);
    if (!result.ok) {
      setErrorMessage(result.error ?? 'Unable to enter right now.');
    }
  };

  return (
    <div className="login-backdrop">
      <main className="login-card" aria-labelledby="login-heading">
        <div className="login-emblem" aria-hidden="true">
          <Heart size={22} />
        </div>

        <h1 id="login-heading" className="login-title">
          Her Little Space
        </h1>
        <p className="login-prompt">Who is entering our little space?</p>

        <div
          className="user-choice-grid"
          role="group"
          aria-label="Choose who is entering"
        >
          <button
            type="button"
            className={`user-choice-btn ${
              selectedUser === 'nazneen' ? 'selected' : ''
            }`}
            aria-pressed={selectedUser === 'nazneen'}
            onClick={() => handleSelectUser('nazneen')}
          >
            I&apos;m Nazneen.
          </button>

          <button
            type="button"
            className={`user-choice-btn ${
              selectedUser === 'habeeb' ? 'selected' : ''
            }`}
            aria-pressed={selectedUser === 'habeeb'}
            onClick={() => handleSelectUser('habeeb')}
          >
            I&apos;m Habeeb.
          </button>
        </div>

        {selectedUser && (
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="space-passphrase" className="field-label">
              Enter your passphrase, {USER_PROFILES[selectedUser].displayName}
            </label>
            <input
              id="space-passphrase"
              type="password"
              className="text-input"
              value={passphrase}
              onChange={(event) => {
                setPassphrase(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Passphrase"
              autoComplete="off"
              autoFocus
            />

            {errorMessage && (
              <div className="alert-gentle" role="alert">
                {errorMessage}
              </div>
            )}

            <div
              style={{
                marginTop: '1rem',
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <button type="submit" className="btn btn-primary">
                <Lock size={15} />
                Enter our little space
              </button>
            </div>
          </form>
        )}

        <SecurityNotice />
      </main>
    </div>
  );
}
