import { Hono } from "hono";
import { cors } from "hono/cors";
import type { AppConfig } from "./config.js";
import { createDb } from "./db.js";
import { HttpError } from "./errors.js";
import { UserRepository } from "./repositories/userRepository.js";
import { TodoRepository } from "./repositories/todoRepository.js";
import { PasswordHasher } from "./security/password.js";
import { TokenService } from "./security/tokenService.js";
import { AuthService } from "./services/authService.js";
import { TodoService } from "./services/todoService.js";
import { authRoutes } from "./http/authRoutes.js";
import { todoRoutes } from "./http/todoRoutes.js";

/**
 * Composition root: wires concrete implementations together (manual dependency
 * injection) and returns the configured Hono app. Nothing else constructs these
 * collaborators, so swapping any of them is a one-line change here.
 */
export function createApp(config: AppConfig): Hono {
  const db = createDb(config.dbFile);

  const users = new UserRepository(db);
  const todoRepo = new TodoRepository(db);
  const hasher = new PasswordHasher();
  const tokens = new TokenService(config.jwtSecret);

  const authService = new AuthService(users, hasher, tokens);
  const todoService = new TodoService(todoRepo);

  const app = new Hono();

  app.use("*", cors({ origin: config.corsOrigin }));

  // Central error boundary: domain errors become clean { error }; anything
  // unexpected is logged server-side and returned as a generic 500.
  app.onError((err, c) => {
    if (err instanceof HttpError) {
      return c.json({ error: err.message }, err.status);
    }
    console.error("[unexpected]", err);
    return c.json({ error: "Internal server error" }, 500);
  });

  app.get("/health", (c) => c.json({ ok: true }));
  app.route("/auth", authRoutes(authService, tokens, config));
  app.route("/todos", todoRoutes(todoService, tokens, config));

  app.notFound((c) => c.json({ error: "Not found" }, 404));

  return app;
}
