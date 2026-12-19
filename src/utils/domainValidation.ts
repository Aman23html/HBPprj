import { ALLOWED_EMAIL_DOMAINS } from '../config/domain';

export function getEmailDomain(email: string): string | null {
  const normalizedEmail = email.trim().toLowerCase();
  const atIndex = normalizedEmail.lastIndexOf('@');

  if (atIndex <= 0 || atIndex === normalizedEmail.length - 1) {
    return null;
  }

  return normalizedEmail.slice(atIndex + 1);
}

export function isAllowedEmail(email: string | null | undefined): boolean {
  if (!email) {
    return false;
  }

  const domain = getEmailDomain(email);
  return domain !== null && ALLOWED_EMAIL_DOMAINS.includes(domain);
}
