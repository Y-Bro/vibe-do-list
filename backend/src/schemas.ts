import { z } from "zod";

/**
 * All request/response shapes, mirrored from ../CONTRACT.md. Requests are
 * validated on the way in; responses are validated on the way out in dev.
 */

export const PrioritySchema = z.enum(["low", "medium", "high"]);

/** ISO8601 timestamp (offset or Z). Reused by request and response shapes so
 * dev response validation catches any non-ISO date written by storage/service. */
const iso = z.string().datetime({ offset: true });
const isoNullable = iso.nullable();

// ---- Auth ----------------------------------------------------------------

export const RegisterSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(200),
});

export const LoginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200),
});

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  createdAt: iso,
});

export const AuthResponseSchema = z.object({
  token: z.string(),
  user: UserSchema,
});

export const MeResponseSchema = z.object({ user: UserSchema });

// ---- Todo ----------------------------------------------------------------

const isoOrNull = isoNullable;

const tagsSchema = z
  .array(z.string().trim().min(1).max(40))
  .max(50);

export const TodoSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  done: z.boolean(),
  dueAt: isoNullable,
  remindAt: isoNullable,
  priority: PrioritySchema.nullable(),
  tags: z.array(z.string()),
  position: z.number().int(),
  createdAt: iso,
  updatedAt: iso,
});

export const TodoListSchema = z.object({
  items: z.array(TodoSchema),
  total: z.number().int(),
  limit: z.number().int(),
  offset: z.number().int(),
});

export const CreateTodoSchema = z.object({
  title: z.string().trim().min(1).max(280),
  dueAt: isoOrNull.optional(),
  remindAt: isoOrNull.optional(),
  priority: PrioritySchema.nullable().optional(),
  tags: tagsSchema.optional(),
});

export const UpdateTodoSchema = z
  .object({
    title: z.string().trim().min(1).max(280),
    done: z.boolean(),
    dueAt: isoOrNull,
    remindAt: isoOrNull,
    priority: PrioritySchema.nullable(),
    tags: tagsSchema,
  })
  .partial()
  .refine((o) => Object.keys(o).length > 0, {
    message: "At least one field is required",
  });

export const BulkPatchSchema = z
  .object({
    done: z.boolean(),
    priority: PrioritySchema.nullable(),
    tags: tagsSchema,
  })
  .partial()
  .refine((o) => Object.keys(o).length > 0, {
    message: "patch must contain at least one field",
  });

export const BulkUpdateSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(200),
  patch: BulkPatchSchema,
});

export const BulkDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(200),
});

// Bulk response envelopes (validated before send in dev, like every response).
export const BulkUpdateResultSchema = z.object({ updated: z.number().int() });
export const BulkDeleteResultSchema = z.object({ deleted: z.number().int() });

export const ReorderSchema = z.object({
  orderedIds: z.array(z.string().uuid()).min(1).max(1000),
});

export const ListQuerySchema = z.object({
  q: z.string().trim().min(1).optional(),
  tag: z.string().trim().min(1).optional(),
  priority: PrioritySchema.optional(),
  done: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  sort: z
    .enum(["createdAt", "dueAt", "priority", "position"])
    .default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export type Register = z.infer<typeof RegisterSchema>;
export type Login = z.infer<typeof LoginSchema>;
export type CreateTodo = z.infer<typeof CreateTodoSchema>;
export type UpdateTodo = z.infer<typeof UpdateTodoSchema>;
export type BulkPatch = z.infer<typeof BulkPatchSchema>;
export type ListQuery = z.infer<typeof ListQuerySchema>;
export type Priority = z.infer<typeof PrioritySchema>;
