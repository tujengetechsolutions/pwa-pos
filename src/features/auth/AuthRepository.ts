import { injectable } from "tsyringe";
import { IAuthInterface } from "./AuthInterface";
import { users, passwords, login_sessions } from "../../../generated/prisma";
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
}
