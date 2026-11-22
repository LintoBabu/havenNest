import { USERNAME_COLLATION } from "../users/user.model.js";

/** Both login and recovery use the same account matching rules. */
export function accountIdentity(identifier: string) {
  return identifier.includes("@")
    ? { filter: { email: identifier }, options: {} }
    : { filter: { username: identifier }, options: { collation: USERNAME_COLLATION } };
}
