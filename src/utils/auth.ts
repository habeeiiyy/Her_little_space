import type { UserId } from '../types';

/**
 * LIGHTWEIGHT PERSONAL ACCESS GATE — NOT SECURE AUTHENTICATION
 *
 * Security Limitation Notice:
 * Because Her Little Space is a static React single-page application without a
 * backend server, the two-person access validation logic and expected names are
 * embedded in frontend code and can be inspected by anyone who reads the client
 * bundle or source code. This gate is intended purely as a gentle, personal
 * entry ritual between Nazneen and Habeeb — never treat it as production-grade
 * authentication or store sensitive secrets behind it.
 */

export interface UserProfile {
  id: UserId;
  displayName: string;
  partnerId: UserId;
  partnerName: string;
  welcomeHeadline: string;
  welcomeMessage: string;
}

export const USER_PROFILES: Record<UserId, UserProfile> = {
  nazneen: {
    id: 'nazneen',
    displayName: 'Nazneen',
    partnerId: 'habeeb',
    partnerName: 'Habeeb',
    welcomeHeadline: 'Welcome to our little space, Nazneen.',
    welcomeMessage:
      'Set everything heavy down at the door. Take a slow breath, read a gentle note, or write freely for as long as this tab stays open.',
  },
  habeeb: {
    id: 'habeeb',
    displayName: 'Habeeb',
    partnerId: 'nazneen',
    partnerName: 'Nazneen',
    welcomeHeadline: 'Welcome to our little space, Habeeb.',
    welcomeMessage:
      'A calm corner waiting softly for you both. Pause for a quiet breath, check in with your mood, or send a private letter.',
  },
};

export const GENTLE_PASSPHRASE_ERROR =
  "That didn't quite unlock our little space. Take a breath and try again.";

export function isValidUserId(value: unknown): value is UserId {
  return value === 'nazneen' || value === 'habeeb';
}

export function validateUserPassphrase(
  selectedUser: UserId,
  rawPassphrase: string,
): boolean {
  const normalizedInput = rawPassphrase.trim().toLowerCase();
  if (!normalizedInput) return false;
  const expectedPartnerName =
    USER_PROFILES[selectedUser].partnerName.toLowerCase();
  return normalizedInput === expectedPartnerName;
}
