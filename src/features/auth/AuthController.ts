import { injectable, inject } from "tsyringe";
import { CookieOptions, Request, Response, NextFunction } from "express";
import { AuthService } from "./AuthService";
import { env } from "../../lib/Env";
import { parseExpiryToMs } from "../../utils/parseExpiry";
import { UnauthorizedError } from "../../utils/Errors";

const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_COOKIE_PATH = "/api/v1/auth";

@injectable()
export class AuthController {
  constructor(@inject(AuthService) private readonly authService: AuthService) {}

  private setRefreshCookie(res: Response, refreshToken: string): void {
    const options: CookieOptions = {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      signed: true,
      path: REFRESH_COOKIE_PATH,
      maxAge: parseExpiryToMs(env.REFRESH_TOKEN_EXPIRY),
    };

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, options);
  }

  private clearRefreshCookie(res: Response): void {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      path: REFRESH_COOKIE_PATH,
    });
  }

  private getRefreshCookie(req: Request): string | undefined {
    return req.signedCookies?.[REFRESH_COOKIE_NAME];
  }

  public register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.authService.register(req.body);

      res.status(201).json({
        message: "Registration successful",
        user,
      });
    } catch (error) {
      next(error);
    }
  };

  public login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { tokens, user } = await this.authService.login(req.body);

      this.setRefreshCookie(res, tokens.refreshToken);

      res.status(200).json({
        message: "Login successful",
        accessToken: tokens.accessToken,
        user,
      });
    } catch (error) {
      next(error);
    }
  };

  public logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = this.getRefreshCookie(req);

      await this.authService.logout(refreshToken);

      this.clearRefreshCookie(res);

      res.status(200).json({ message: "Logout successful" });
    } catch (error) {
      next(error);
    }
  };

  public me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }

      const user = await this.authService.me(req.user.sub);

      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  };

  public verifyToken = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }

      res.status(200).json(this.authService.verifyToken(req.user));
    } catch (error) {
      next(error);
    }
  };

  public refreshToken = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const oldRefreshToken = this.getRefreshCookie(req);

      const tokens = await this.authService.refreshToken(oldRefreshToken);

      this.setRefreshCookie(res, tokens.refreshToken);

      res.status(200).json({ accessToken: tokens.accessToken });
    } catch (error) {
      next(error);
    }
  };
}
