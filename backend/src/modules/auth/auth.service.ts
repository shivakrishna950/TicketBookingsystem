import bcrypt from 'bcryptjs';
import type { User } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { ConflictError, UnauthorizedError } from '../../errors/AppError';
import { signToken } from '../../lib/tokens';
import type { LoginInput, RegisterInput } from './auth.schemas';

const BCRYPT_ROUNDS = 10;

/** The user shape that is safe to send to clients (no password hash). */
export type PublicUser = Pick<User, 'id' | 'name' | 'email' | 'role'>;

export interface AuthResult {
  user: PublicUser;
  token: string;
}

function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/** Handles account creation and credential checks. */
export class AuthService {
  constructor(private readonly db: Db) {}

  /** Registers a new standard user. Admins are only created by the seed script. */
  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await this.db.user.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictError('This email is already registered');

    const user = await this.db.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
      },
    });
    return this.issue(user);
  }

  /** Checks credentials. Uses one generic message so callers cannot probe which emails exist. */
  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.db.user.findUnique({ where: { email: input.email } });
    const valid = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
    if (!user || !valid) throw new UnauthorizedError('Invalid email or password');
    return this.issue(user);
  }

  private issue(user: User): AuthResult {
    return { user: toPublicUser(user), token: signToken({ sub: user.id, role: user.role }) };
  }
}
