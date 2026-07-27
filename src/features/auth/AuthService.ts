import { inject, injectable } from "tsyringe";
import { AuthRepository } from "./AuthRepository";
import { LoginSchemaType } from "./AuthDto";
import { BadRequestError } from "../../utils/Errors";
import { ComparePassword } from "../../utils/passwordUtils";
import jwt from "jsonwebtoken";

@injectable()
export class AuthService {
  constructor(
    @inject(AuthRepository) private readonly authRepo: AuthRepository,
  ) {}

  async login({ email, password }: LoginSchemaType) {
    const existing_user = await this.authRepo.getUserByEmail({ email });

    if (!existing_user) {
      throw new BadRequestError("Invalid email or password");
    }

    const isPwd = await ComparePassword(
      password,
      existing_user.passwords[0]?.password_hash ?? "",
    );

    if (!isPwd) {
      throw new BadRequestError("Invalid email or password");
    }

    const accessToken = this.createAccessToken(existing_user.id);
    const refreshToken = this.createRefreshToken(existing_user.id);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.authRepo.createSession(
      existing_user.id,
      refreshToken,
      expiresAt,
    );

    return { accessToken, refreshToken, user: existing_user };
  }

  createAccessToken(userId: string): string {
    return jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET!, {
      expiresIn: "15m",
    });
  }

  createRefreshToken(userId: string): string {
    return jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET!, {
      expiresIn: "7d",
    });
  }
}
