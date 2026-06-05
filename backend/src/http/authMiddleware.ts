import type { MiddlewareHandler } from "hono";
import { unauthorized } from "../errors.js";
import type { TokenService } from "../security/tokenService.js";

/** Hono variables set by the auth middleware for downstream handlers. */
export interface AuthVars {
  userId: string;
}

/**
 * Requires a valid `Authorization: Bearer <jwt>` header. On success the verified
 * user id is stored in the context; otherwise a 401 is thrown.
 */
export function bearerAuth(tokens: TokenService): MiddlewareHandler<{
  Variables: AuthVars;
}> {
  return async (c, next) => {
    const header = c.req.header("Authorization");
    if (!header?.startsWith("Bearer ")) {
      throw unauthorized("Missing bearer token");
    }
    const token = header.slice("Bearer ".length).trim();
    const userId = await tokens.verifyUserId(token);
    c.set("userId", userId);
    await next();
  };
}
