import { Router } from "express";
import { container } from "tsyringe";
import { AuthController } from "../../features/auth/AuthController";
import { validate } from "../middleware/Validation";
import { LoginSchema } from "../../features/auth/AuthDto";

const authRouter = Router();

const authController = container.resolve(AuthController);

authRouter.post("/login", validate(LoginSchema), authController.login);

export default authRouter;
