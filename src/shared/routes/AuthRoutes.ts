import { Router } from "express";
import { container } from "tsyringe";
import { AuthController } from "../../features/auth/AuthController";
import { validate } from "../middleware/Validation";
import { LoginSchema, RegisterSchema } from "../../features/auth/AuthDto";
import { authMiddleware, optionalAuthMiddleware } from "../middleware/AuthMiddleware";

const authRouter = Router();

const authController = container.resolve(AuthController);

authRouter.post(
  "/register",
  validate(RegisterSchema),
  optionalAuthMiddleware,
  authController.register,
);

authRouter.post("/login", validate(LoginSchema), authController.login);

authRouter.post("/logout", authMiddleware, authController.logout);

authRouter.get("/me", authMiddleware, authController.me);

authRouter.get("/verify-token", authMiddleware, authController.verifyToken);

authRouter.post("/refresh-token", authController.refreshToken);

export default authRouter;
