import emailjs from '@emailjs/browser';
import {
  getEmailServiceConfig,
  isEmailJsConfigured,
  resolveRecipientEmail,
  type EmailServiceConfig,
} from '../config/env';
import type { LetterSendResult, UserId } from '../types';
import { USER_PROFILES } from '../utils/auth';

export interface SendLetterPayload {
  sender: UserId;
  sourceHeading?: string;
  subject: string;
  message: string;
}

interface EmailJsErrorLike {
  status?: number;
  text?: string;
}

function sanitizeErrorSnippet(raw: string): string {
  // Never echo email addresses or secrets in UI diagnostics
  return raw.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]').trim();
}

function buildDiagnosticEmailError(err: unknown): string {
  const fallback =
    'Your letter could not be sent right now, so your draft is still safely kept here.';

  if (!err || typeof err !== 'object') {
    return fallback;
  }

  const { status, text } = err as EmailJsErrorLike;
  const lowerText = typeof text === 'string' ? text.toLowerCase() : '';
  const safeSnippet =
    typeof text === 'string' && text.trim()
      ? ` (${sanitizeErrorSnippet(text)})`
      : '';

  if (status === 404 || (status === 400 && lowerText.includes('template'))) {
    if (lowerText.includes('service')) {
      return `Mail service could not find your Service ID in EmailJS${safeSnippet}. Verify VITE_EMAILJS_SERVICE_ID in .env and restart the dev server.`;
    }
    if (lowerText.includes('account') || lowerText.includes('user')) {
      return `Mail service could not find your Public Key in EmailJS${safeSnippet}. Verify VITE_EMAILJS_PUBLIC_KEY in .env and restart the dev server.`;
    }
    return `Mail service returned 404 for the Email Template ID${safeSnippet}. Create a template under Email Templates in your EmailJS dashboard (starting with template_), put it in .env, and restart the dev server.`;
  }
  if (status === 422 || lowerText.includes('recipient')) {
    return 'The email template does not have a recipient field set yet. Set "To Email" to {{to_email}} in your email template settings.';
  }
  if (status === 412 || lowerText.includes('gmail') || lowerText.includes('grant')) {
    return 'Your connected Gmail service needs to be re-authorized inside your EmailJS dashboard.';
  }
  if (status === 401 || status === 403) {
    return 'Email delivery was rejected by the mail service. Check the Public Key and allowed domain settings in your EmailJS dashboard.';
  }
  if (status === 429) {
    return 'Too many email requests were sent too quickly. Wait a moment and try again.';
  }

  return fallback;
}

/**
 * Sends a private letter via EmailJS.
 *
 * Security & privacy guarantees:
 * - Reads recipient addresses and EmailJS keys strictly from environment variables.
 * - Never stores credentials or recipient addresses in sessionStorage.
 * - Never exposes raw email addresses in UI responses or errors.
 */
export async function sendPrivateLetterEmail(
  payload: SendLetterPayload,
  config: EmailServiceConfig = getEmailServiceConfig(),
): Promise<LetterSendResult> {
  const trimmedMessage = payload.message.trim();
  const trimmedHeading = payload.sourceHeading?.trim() ?? '';
  const recipientProfile =
    USER_PROFILES[USER_PROFILES[payload.sender].partnerId];
  const senderProfile = USER_PROFILES[payload.sender];

  if (!trimmedMessage) {
    return {
      ok: false,
      error: 'Write a few words before sending your letter.',
    };
  }

  const recipientEmail = resolveRecipientEmail(payload.sender, config);
  const senderEmail =
    payload.sender === 'nazneen' ? config.nazneenEmail : config.habeebEmail;

  if (!recipientEmail) {
    return {
      ok: false,
      error: 'Recipient mail configuration is missing.',
    };
  }

  if (!isEmailJsConfigured(config)) {
    return {
      ok: false,
      error:
        'Email delivery is not configured yet. Please check your mail service credentials.',
    };
  }

  if (config.templateId === '__ejs-test-mail-service__') {
    return {
      ok: false,
      error:
        '__ejs-test-mail-service__ is EmailJS’s internal service-test placeholder and returns 404 from browser apps. Create an Email Template in EmailJS (ID starts with template_), set VITE_EMAILJS_TEMPLATE_ID in .env, and restart the dev server.',
    };
  }

  const defaultSubject = trimmedHeading
    ? `${trimmedHeading} — from ${senderProfile.displayName}`
    : `A quiet note from ${senderProfile.displayName}`;
  const subjectLine = payload.subject.trim() || defaultSubject;

  const formattedMessage = trimmedHeading
    ? `[ ${trimmedHeading} ]\n\n${trimmedMessage}`
    : trimmedMessage;

  try {
    await emailjs.send(
      config.serviceId,
      config.templateId,
      {
        to_email: recipientEmail,
        reply_to: senderEmail || undefined,
        to_name: recipientProfile.displayName,
        from_name: senderProfile.displayName,
        name: senderProfile.displayName,
        source_heading: trimmedHeading,
        subject: subjectLine,
        title: subjectLine,
        message: formattedMessage,
        sent_at: new Date().toLocaleString(),
      },
      {
        publicKey: config.publicKey,
      },
    );

    return {
      ok: true,
      recipientName: recipientProfile.displayName,
    };
  } catch (err) {
    return {
      ok: false,
      error: buildDiagnosticEmailError(err),
    };
  }
}
