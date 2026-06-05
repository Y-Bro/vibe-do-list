import type { ContentfulStatusCode } from "hono/utils/http-status";

/**
 * Domain-level error carrying the HTTP status to surface. Services throw these;
 * the central error handler turns them into `{ error: string }` responses.
 * Anything that is NOT an HttpError is treated as an unexpected 500 and its
 * details are logged server-side, never leaked to the client.
 */
export class HttpError extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const badRequest = (m: string) => new HttpError(400, m);
export const unauthorized = (m = "Unauthorized") => new HttpError(401, m);
export const forbidden = (m = "Forbidden") => new HttpError(403, m);
export const notFound = (m = "Not found") => new HttpError(404, m);
export const conflict = (m: string) => new HttpError(409, m);
