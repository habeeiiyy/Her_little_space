import type { UserId } from '../types';

export interface EmailServiceConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
  habeebEmail: string;
  nazneenEmail: string;
}

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_emailjs_service_id',
  'your_emailjs_template_id',
  'your_emailjs_public_key',
]);

function readEnv(key: string): string {
  const raw = import.meta.env[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

export function getEmailServiceConfig(): EmailServiceConfig {
  return {
    serviceId: readEnv('VITE_EMAILJS_SERVICE_ID'),
    templateId: readEnv('VITE_EMAILJS_TEMPLATE_ID'),
    publicKey: readEnv('VITE_EMAILJS_PUBLIC_KEY'),
    habeebEmail: readEnv('VITE_HABEEB_EMAIL'),
    nazneenEmail: readEnv('VITE_NAZNEEN_EMAIL'),
  };
}

export function isEmailJsConfigured(config: EmailServiceConfig): boolean {
  return (
    !PLACEHOLDER_VALUES.has(config.serviceId) &&
    !PLACEHOLDER_VALUES.has(config.templateId) &&
    !PLACEHOLDER_VALUES.has(config.publicKey)
  );
}

/**
 * Resolves the recipient email address solely in memory from environment variables.
 * Never store email addresses in sessionStorage or expose them in the UI.
 */
export function resolveRecipientEmail(
  sender: UserId,
  config: EmailServiceConfig = getEmailServiceConfig(),
): string {
  return sender === 'nazneen' ? config.habeebEmail : config.nazneenEmail;
}
