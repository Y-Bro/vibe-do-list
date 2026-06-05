import { randomUUID } from "node:crypto";
import { conflict, unauthorized } from "../errors.js";
import type { UserRepository } from "../repositories/userRepository.js";
import type { Login, Register } from "../schemas.js";
import type { PasswordHasher } from "../security/password.js";
import type { TokenService } from "../security/tokenService.js";
import type { User } from "../types.js";
import { UserRepository as UserRepo } from "../repositories/userRepository.js";

/**
 * Registration, login and identity lookup. Knows nothing about HTTP — it throws
 * HttpError on failure and returns plain domain objects.
 */
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(input: Register): Promise<{ token: string; user: User }> {
    const email = input.email.toLowerCase();
    if (this.users.findByEmail(email)) {
      throw conflict("Email already registered");
    }
    const row = {
      id: randomUUID(),
      email,
      passwordHash: await this.hasher.hash(input.password),
      createdAt: new Date().toISOString(),
    };
    this.users.create(row);
    const user = UserRepo.toPublic(row);
    return { token: await this.tokens.issue(user.id), user };
  }

  async login(input: Login): Promise<{ token: string; user: User }> {
    const email = input.email.toLowerCase();
    const row = this.users.findByEmail(email);
    // Always run a verify to keep timing roughly constant for unknown emails.
    const ok = row
      ? await this.hasher.verify(input.password, row.passwordHash)
      : await this.hasher.verify(input.password, "scrypt$00$00");
    if (!row || !ok) throw unauthorized("Invalid email or password");
    const user = UserRepo.toPublic(row);
    return { token: await this.tokens.issue(user.id), user };
  }

  requireUser(userId: string): User {
    const row = this.users.findById(userId);
    if (!row) throw unauthorized("User no longer exists");
    return UserRepo.toPublic(row);
  }
}
