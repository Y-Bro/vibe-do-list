import { Hono } from "hono";
import type { AppConfig } from "../config.js";
import type { AuthService } from "../services/authService.js";
import type { TokenService } from "../security/tokenService.js";
import {
  AuthResponseSchema,
  LoginSchema,
  MeResponseSchema,
  RegisterSchema,
} from "../schemas.js";
import { bearerAuth, type AuthVars } from "./authMiddleware.js";
import { parseOrThrow, validateResponse } from "./validation.js";

/** Routes for /auth/register, /auth/login, /auth/me. */
export function authRoutes(
  auth: AuthService,
  tokens: TokenService,
  config: AppConfig,
): Hono<{ Variables: AuthVars }> {
  const app = new Hono<{ Variables: AuthVars }>();

  app.post("/register", async (c) => {
    const body = parseOrThrow(RegisterSchema, await c.req.json().catch(() => ({})));
    const result = await auth.register(body);
    return c.json(validateResponse(AuthResponseSchema, result, config.isDev), 201);
  });

  app.post("/login", async (c) => {
    const body = parseOrThrow(LoginSchema, await c.req.json().catch(() => ({})));
    const result = await auth.login(body);
    return c.json(validateResponse(AuthResponseSchema, result, config.isDev));
  });

  app.get("/me", bearerAuth(tokens), (c) => {
    const user = auth.requireUser(c.get("userId"));
    return c.json(validateResponse(MeResponseSchema, { user }, config.isDev));
  });

  return app;
}
