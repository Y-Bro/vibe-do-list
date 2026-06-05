import { sign, verify } from "hono/jwt";
import { unauthorized } from "../errors.js";

/**
 * Stateless JWT issuing/verification. Wraps hono/jwt so callers depend on a
 * small domain interface rather than the library directly.
 */
export class TokenService {
  constructor(private readonly secret: string) {}

  async issue(userId: string): Promise<string> {
    // 7-day expiry; `sub` carries the user id.
    const now = Math.floor(Date.now() / 1000);
    return sign(
      { sub: userId, iat: now, exp: now + 60 * 60 * 24 * 7 },
      this.secret,
    );
  }

  async verifyUserId(token: string): Promise<string> {
    try {
      const payload = await verify(token, this.secret, "HS256");
      const sub = payload.sub;
      if (typeof sub !== "string") throw new Error("missing sub");
      return sub;
    } catch {
      throw unauthorized("Invalid or expired token");
    }
  }
}
