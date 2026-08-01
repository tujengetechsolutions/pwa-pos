import { injectable, inject } from "tsyringe";
import { Request, Response, NextFunction } from "express";
import { AuthService } from "./AuthService";

@injectable()
export class AuthController {
  constructor(@inject(AuthService) private readonly authService: AuthService) {}

  public login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { accessToken, refreshToken, user } = await this.authService.login(
        req.body,
      );

      const { passwords, ...reductedUser } = user;

      res.status(200).json({
        message: "Login successful",
        accessToken,
        refreshToken,
        user: reductedUser,
      });
    } catch (error) {
      next(error);
    }
  };
}
