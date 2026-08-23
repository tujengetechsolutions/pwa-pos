import { inject, injectable } from "tsyringe";
import { AuthRepository } from "./AuthRepository";
import { LoginSchemaType, RegisterSchemaType } from "./AuthDto";
import { AuthTokens, SafeUser, TokenPayload } from "./AuthInterface";
import { ConflictError, UnauthorizedError } from "../../utils/Errors";
import { ComparePassword, HashPawword } from "../../utils/passwordUtils";
import { user_role } from "../../../generated/prisma";
import jwt from "jsonwebtoken";
import { env } from "../../lib/Env";
import { parseExpiryToMs } from "../../utils/parseExpiry";

// A bcrypt hash with no known plaintext, used to keep login response timing
// constant when the user doesn't exist (prevents email enumeration).
const DUMMY_PASSWORD_HASH =
  "$2b$12$PjnofhZ71G/axnS6uQaCie8MG8u5NkFVyFiBc24cusnMuy6E2oQoK";

function toSafeUser(user: SafeUser & { passwords?: unknown }): SafeUser {
  const { passwords, ...safeUser } = user;
  return safeUser as SafeUser;
}

@injectable()
export class AuthService {
  constructor(
    @inject(AuthRepository) private readonly authRepo: AuthRepository,
  ) {}

  async register(
    dto: RegisterSchemaType,
    requester?: TokenPayload,
  ): Promise<SafeUser> {
    const existingUser = await this.authRepo.getUserByEmail({
      email: dto.email,
    });

    if (existingUser) {
      throw new ConflictError("A user with this email already exists");
    }

    const canAssignRole = requester?.role === user_role.superadmin;
    const role = canAssignRole && dto.role ? dto.role : user_role.staff;

    const passwordHash = await HashPawword(dto.password);

    const user = await this.authRepo.createUserWithPassword({
      username: dto.username,
      email: dto.email,
      passwordHash,
      role,
    });

    return toSafeUser(user);
  }

  async login(
    dto: LoginSchemaType,
  ): Promise<{ tokens: AuthTokens; user: SafeUser }> {
    const existingUser = await this.authRepo.getUserByEmail({
      email: dto.email,
    });

    // Always run a bcrypt compare, even for a missing/inactive user, against
    // DUMMY_PASSWORD_HASH so response timing can't be used to enumerate
    // which emails are registered.
    const isPwd = await ComparePassword(
      dto.password,
      existingUser?.passwords[0]?.password_hash ?? DUMMY_PASSWORD_HASH,
    );

    if (!existingUser || existingUser.is_active === false || !isPwd) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const tokens = await this.issueTokens(existingUser.id, existingUser.role);

    return { tokens, user: toSafeUser(existingUser) };
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) {
      return;
    }

    const session = await this.authRepo.getSessionByRefreshToken(
      refreshToken,
    );

    if (session) {
      await this.authRepo.deleteSession(session.id);
    }
  }

  async me(userId: string): Promise<SafeUser> {
    const user = await this.authRepo.getUserById({ id: userId });

    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    return toSafeUser(user);
  }

  verifyToken(payload: TokenPayload): {
    valid: true;
    userId: string;
    role: user_role;
  } {
    return { valid: true, userId: payload.sub, role: payload.role };
  }

  async refreshToken(
    oldRefreshToken: string | undefined,
  ): Promise<AuthTokens> {
    if (!oldRefreshToken) {
      throw new UnauthorizedError("Refresh token is required");
    }

    const session =
      await this.authRepo.getSessionByRefreshToken(oldRefreshToken);

    if (!session) {
      throw new UnauthorizedError("Invalid refresh token");
    }

    if (!session.expires_at || session.expires_at.getTime() < Date.now()) {
      await this.authRepo.deleteSession(session.id);
      throw new UnauthorizedError("Refresh token expired");
    }

    if (!session.user_id) {
      await this.authRepo.deleteSession(session.id);
      throw new UnauthorizedError("Invalid refresh token");
    }

    const user = await this.authRepo.getUserById({ id: session.user_id });

    if (!user || user.is_active === false) {
      await this.authRepo.deleteSession(session.id);
      throw new UnauthorizedError("Invalid refresh token");
    }

    await this.authRepo.deleteSession(session.id);

    return this.issueTokens(user.id, user.role);
  }

  private async issueTokens(
    userId: string,
    role: user_role,
  ): Promise<AuthTokens> {
    const accessToken = this.createAccessToken({ sub: userId, role });
    const refreshToken = this.createRefreshToken({ sub: userId, role });

    const expiresAt = new Date(
      Date.now() + parseExpiryToMs(env.REFRESH_TOKEN_EXPIRY),
    );

    await this.authRepo.createSession(userId, refreshToken, expiresAt);

    return { accessToken, refreshToken };
  }

  createAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
      expiresIn: env.ACCESS_TOKEN_EXPIRY as NonNullable<
        jwt.SignOptions["expiresIn"]
      >,
    });
  }

  createRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
      expiresIn: env.REFRESH_TOKEN_EXPIRY as NonNullable<
        jwt.SignOptions["expiresIn"]
      >,
    });
  }
}
