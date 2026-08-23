import { injectable } from "tsyringe";
import { IAuthInterface } from "./AuthInterface";
import { users, passwords, login_sessions, user_role } from "../../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { randomUUID } from "crypto";

@injectable()
export class AuthRepository implements IAuthInterface {
  async getUserByEmail({
    email,
  }: {
    email: string;
  }): Promise<(users & { passwords: passwords[] }) | null> {
    return await prisma.users.findUnique({
      where: { email },
      include: { passwords: true },
    });
  }

  async getUserById({ id }: { id: string }): Promise<users | null> {
    return await prisma.users.findUnique({
      where: { id },
    });
  }

  async createUserWithPassword({
    username,
    email,
    passwordHash,
    role,
  }: {
    username: string;
    email: string;
    passwordHash: string;
    role: user_role;
  }): Promise<users> {
    return await prisma.$transaction(async (tx) => {
      const user = await tx.users.create({
        data: {
          id: randomUUID(),
          username,
          email,
          role,
        },
      });

      await tx.passwords.create({
        data: {
          id: randomUUID(),
          user_id: user.id,
          password_hash: passwordHash,
        },
      });

      return user;
    });
  }

  async createSession(
    userId: string,
    refreshToken: string,
    expiresAt: Date,
  ): Promise<login_sessions> {
    return await prisma.login_sessions.create({
      data: {
        id: randomUUID(),
        user_id: userId,
        refresh_token: refreshToken,
        expires_at: expiresAt,
      },
    });
  }

  async getSessionByRefreshToken(
    refreshToken: string,
  ): Promise<login_sessions | null> {
    return await prisma.login_sessions.findFirst({
      where: { refresh_token: refreshToken },
    });
  }

  async deleteSession(id: string): Promise<void> {
    await prisma.login_sessions.deleteMany({
      where: { id },
    });
  }
}
