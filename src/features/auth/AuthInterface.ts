import { passwords, users, login_sessions, user_role } from "../../../generated/prisma";

export interface TokenPayload {
  sub: string;
  role: user_role;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export type SafeUser = users;

export interface IAuthInterface {
  getUserByEmail({
    email,
  }: {
    email: string;
  }): Promise<(users & { passwords: passwords[] }) | null>;

  getUserById({ id }: { id: string }): Promise<users | null>;

  createUserWithPassword(params: {
    username: string;
    email: string;
    passwordHash: string;
    role: user_role;
  }): Promise<users>;

  createSession(
    userId: string,
    refreshToken: string,
    expiresAt: Date,
  ): Promise<login_sessions>;

  getSessionByRefreshToken(
    refreshToken: string,
  ): Promise<login_sessions | null>;

  deleteSession(id: string): Promise<void>;
}
