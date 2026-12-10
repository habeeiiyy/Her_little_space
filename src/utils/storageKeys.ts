import type { UserId } from '../types';

export const SESSION_USER_KEY = 'hls:session:user';

export type UserDataKey =
  | 'selectedMood'
  | 'displayedQuoteIds'
  | 'displayedMessageIds'
  | 'journalContent'
  | 'journalPromptIndex'
  | 'letterSourceHeading'
  | 'letterSubject'
  | 'letterBody'
  | 'letterPhotos'
  | 'breathingState'
  | 'breatheActivities'
  | 'gamesState'
  | 'welcomeDismissed'
  | 'checkInNote'
  | 'quoteTagFilter'
  | 'quoteCustomization';

export function getUserNamespacePrefix(user: UserId): string {
  return `hls:${user}:`;
}

export function getUserStorageKey(
  user: UserId | null,
  key: UserDataKey,
): string | null {
  if (!user) return null;
  return `${getUserNamespacePrefix(user)}${key}`;
}

function getSafeSessionStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function clearUserSessionData(user: UserId): void {
  const storage = getSafeSessionStorage();
  if (!storage) return;

  const prefix = getUserNamespacePrefix(user);
  const keysToRemove: string[] = [];

  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key && key.startsWith(prefix)) {
      keysToRemove.push(key);
    }
  }

  for (const key of keysToRemove) {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore storage access errors during cleanup
    }
  }
}

export function clearAuthenticatedSession(user: UserId | null): void {
  const storage = getSafeSessionStorage();
  if (storage) {
    try {
      storage.removeItem(SESSION_USER_KEY);
    } catch {
      // Ignore storage access errors during cleanup
    }
  }
  if (user) {
    clearUserSessionData(user);
  }
}
