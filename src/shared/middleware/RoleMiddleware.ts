import type { NextFunction, Request, Response } from "express";
import { user_role } from "../../../generated/prisma";
import { ForbiddenError, UnauthorizedError } from "../../utils/Errors";

export function requireRole(...roles: user_role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError());
    }

    next();
  };
}
