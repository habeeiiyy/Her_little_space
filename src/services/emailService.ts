import emailjs from '@emailjs/browser';
import {
  getEmailServiceConfig,
  isEmailJsConfigured,
  resolveRecipientEmail,
  type EmailServiceConfig,
} from '../config/env';
import type {
  LetterPhotoAttachment,
  LetterSendResult,
  UserId,
} from '../types';
import { USER_PROFILES } from '../utils/auth';
import { dataUrlToFile } from '../utils/imageAttachment';

export interface SendLetterPayload {
  sender: UserId;
  sourceHeading?: string;
  subject: string;
  message: string;
  photos?: LetterPhotoAttachment[];
}

interface EmailJsErrorLike {
  status?: number;
  text?: string;
}

function sanitizeErrorSnippet(raw: string): string {
  // Never echo email addresses or secrets in UI diagnostics
  return raw.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]').trim();
}

function buildDiagnosticEmailError(
  err: unknown,
  hasAttachments = false,
): string {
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

  if (
    hasAttachments &&
    (status === 413 ||
      lowerText.includes('attachment') ||
      lowerText.includes('size') ||
      lowerText.includes('plan') ||
      lowerText.includes('upgrade'))
  ) {
    return `Photo attachment could not be delivered by the mail service${safeSnippet}. File attachments require a Personal or higher EmailJS plan (500 KB max) with Form File Attachment "my_file" configured in your template—or remove the photo to send text only.`;
  }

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

function buildAttachmentForm(
  params: Record<string, string>,
  photos: LetterPhotoAttachment[],
): HTMLFormElement {
  const form = document.createElement('form');

  for (const [key, value] of Object.entries(params)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = value;
    form.appendChild(input);
  }

  photos.slice(0, 3).forEach((photo, index) => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.name = index === 0 ? 'my_file' : `my_file_${index + 1}`;
    if (typeof DataTransfer !== 'undefined') {
      const dt = new DataTransfer();
      dt.items.add(dataUrlToFile(photo));
      fileInput.files = dt.files;
    }
    form.appendChild(fileInput);
  });

  return form;
}

/**
 * Sends a private letter (and optional photo attachments) via EmailJS.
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
  const photos = payload.photos ?? [];
  const trimmedMessage = payload.message.trim();
  const trimmedHeading = payload.sourceHeading?.trim() ?? '';
  const recipientProfile =
    USER_PROFILES[USER_PROFILES[payload.sender].partnerId];
  const senderProfile = USER_PROFILES[payload.sender];

  if (!trimmedMessage && photos.length === 0) {
    return {
      ok: false,
      error: 'Write a few words or attach a photo before sending your letter.',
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
    : photos.length > 0 && !trimmedMessage
      ? `A photo from ${senderProfile.displayName}`
      : `A quiet note from ${senderProfile.displayName}`;
  const subjectLine = payload.subject.trim() || defaultSubject;

  const effectiveMessage =
    trimmedMessage || 'Shared a photo with you.';
  const formattedMessage = trimmedHeading
    ? `[ ${trimmedHeading} ]\n\n${effectiveMessage}`
    : effectiveMessage;

  const templateParams: Record<string, string> = {
    to_email: recipientEmail,
    to_name: recipientProfile.displayName,
    from_name: senderProfile.displayName,
    name: senderProfile.displayName,
    source_heading: trimmedHeading,
    subject: subjectLine,
    title: subjectLine,
    message: formattedMessage,
    sent_at: new Date().toLocaleString(),
  };
  if (senderEmail) {
    templateParams.reply_to = senderEmail;
  }

  try {
    if (photos.length > 0 && typeof document !== 'undefined') {
      const form = buildAttachmentForm(templateParams, photos);
      await emailjs.sendForm(config.serviceId, config.templateId, form, {
        publicKey: config.publicKey,
      });
    } else {
      await emailjs.send(
        config.serviceId,
        config.templateId,
        templateParams,
        {
          publicKey: config.publicKey,
        },
      );
    }

    return {
      ok: true,
      recipientName: recipientProfile.displayName,
    };
  } catch (err) {
    return {
      ok: false,
      error: buildDiagnosticEmailError(err, photos.length > 0),
    };
  }
}
