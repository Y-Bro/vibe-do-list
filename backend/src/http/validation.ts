import type { z } from "zod";
import { badRequest } from "../errors.js";

/** Parse unknown input with a Zod schema, turning failures into a 400 HttpError. */
export function parseOrThrow<S extends z.ZodTypeAny>(
  schema: S,
  input: unknown,
): z.infer<S> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const first = result.error.issues[0];
    const path = first?.path.length ? `${first.path.join(".")}: ` : "";
    throw badRequest(`${path}${first?.message ?? "Invalid input"}`);
  }
  return result.data;
}

/**
 * Validate an outgoing response against its schema in development so contract
 * drift is caught immediately. In production this is a no-op for speed.
 */
export function validateResponse<T>(
  schema: z.ZodType<T>,
  value: T,
  isDev: boolean,
): T {
  if (isDev) {
    const result = schema.safeParse(value);
    if (!result.success) {
      // A response-shape bug is ours, not the client's — log loudly, fail 500.
      console.error("[response-validation] contract violation:", result.error.issues);
      throw new Error("Response failed contract validation");
    }
  }
  return value;
}
