import { hash, verify } from "@node-rs/argon2";

/**
 * Password hashing with Argon2id, the algorithm OWASP recommends.
 * The library's defaults follow those recommendations (19 MiB memory, 2 passes).
 */
export const hashPassword = (password: string) => hash(password);

export async function verifyPassword(hashed: string, password: string) {
  try {
    return await verify(hashed, password);
  } catch {
    return false; // malformed or legacy hash
  }
}
