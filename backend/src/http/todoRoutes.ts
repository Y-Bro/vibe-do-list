import { Hono } from "hono";
import { z } from "zod";
import type { AppConfig } from "../config.js";
import type { TokenService } from "../security/tokenService.js";
import type { TodoService } from "../services/todoService.js";
import {
  BulkDeleteResultSchema,
  BulkDeleteSchema,
  BulkUpdateResultSchema,
  BulkUpdateSchema,
  CreateTodoSchema,
  ListQuerySchema,
  ReorderSchema,
  TodoListSchema,
  TodoSchema,
  UpdateTodoSchema,
} from "../schemas.js";
import { bearerAuth, type AuthVars } from "./authMiddleware.js";
import { parseOrThrow, validateResponse } from "./validation.js";

const OkSchema = z.object({ ok: z.literal(true) });
const IdParam = z.string().uuid();

/**
 * Routes for all /todos endpoints. Every route is behind bearer auth and scoped
 * to the authenticated user. Static collection routes (bulk, reorder) are
 * registered before the `:id` param route so they are never shadowed.
 */
export function todoRoutes(
  todos: TodoService,
  tokens: TokenService,
  config: AppConfig,
): Hono<{ Variables: AuthVars }> {
  const app = new Hono<{ Variables: AuthVars }>();
  app.use("*", bearerAuth(tokens));

  const body = async (c: { req: { json: () => Promise<unknown> } }) =>
    c.req.json().catch(() => ({}));

  app.get("/", (c) => {
    const userId = c.get("userId");
    const query = parseOrThrow(
      ListQuerySchema,
      c.req.query() as Record<string, string>,
    );
    const result = todos.list(userId, query);
    return c.json(validateResponse(TodoListSchema, result, config.isDev));
  });

  app.post("/", async (c) => {
    const input = parseOrThrow(CreateTodoSchema, await body(c));
    const todo = todos.create(c.get("userId"), input);
    return c.json(validateResponse(TodoSchema, todo, config.isDev), 201);
  });

  // --- collection-level mutations (must precede "/:id") ------------------

  app.patch("/bulk", async (c) => {
    const { ids, patch } = parseOrThrow(BulkUpdateSchema, await body(c));
    const updated = todos.bulkUpdate(c.get("userId"), ids, patch);
    return c.json(
      validateResponse(BulkUpdateResultSchema, { updated }, config.isDev),
    );
  });

  app.delete("/bulk", async (c) => {
    const { ids } = parseOrThrow(BulkDeleteSchema, await body(c));
    const deleted = todos.bulkDelete(c.get("userId"), ids);
    return c.json(
      validateResponse(BulkDeleteResultSchema, { deleted }, config.isDev),
    );
  });

  app.patch("/reorder", async (c) => {
    const { orderedIds } = parseOrThrow(ReorderSchema, await body(c));
    todos.reorder(c.get("userId"), orderedIds);
    return c.json(validateResponse(OkSchema, { ok: true } as const, config.isDev));
  });

  // --- single-resource routes -------------------------------------------

  app.get("/:id", (c) => {
    const id = parseOrThrow(IdParam, c.req.param("id"));
    const todo = todos.get(c.get("userId"), id);
    return c.json(validateResponse(TodoSchema, todo, config.isDev));
  });

  app.patch("/:id", async (c) => {
    const id = parseOrThrow(IdParam, c.req.param("id"));
    const patch = parseOrThrow(UpdateTodoSchema, await body(c));
    const todo = todos.update(c.get("userId"), id, patch);
    return c.json(validateResponse(TodoSchema, todo, config.isDev));
  });

  app.delete("/:id", (c) => {
    const id = parseOrThrow(IdParam, c.req.param("id"));
    todos.delete(c.get("userId"), id);
    return c.json(validateResponse(OkSchema, { ok: true } as const, config.isDev));
  });

  return app;
}
