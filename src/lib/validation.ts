export const MIN_PASSWORD_LENGTH = 6;

/** Emails are stored and compared trimmed and lowercased. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Returns the message to show the user, or null when the credentials are well-formed. */
export function validateCredentials(
  email: string,
  password: string,
): string | null {
  const trimmed = email.trim();
  if (!trimmed || !password) return "Email and password are required.";
  if (!trimmed.includes("@")) return "Enter a valid email address.";
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}
