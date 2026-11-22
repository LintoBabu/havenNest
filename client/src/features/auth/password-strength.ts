export type Strength = { score: 0 | 1 | 2 | 3 | 4; label: string };

/** A simple, transparent strength estimate: length plus variety of character types. */
export function passwordStrength(password: string): Strength {
  if (!password) return { score: 0, label: "" };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  if (password.length < 6) score = 0;
  const clamped = Math.min(Math.max(score, password.length >= 6 ? 1 : 0), 4) as Strength["score"];
  return { score: clamped, label: ["Too short", "Weak", "Fair", "Good", "Strong"][clamped]! };
}
