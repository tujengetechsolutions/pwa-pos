import type { NextFunction, Request, Response } from "express";
import { type ZodType } from "zod";
import { ValidationError } from "../../utils/Errors";

export const validate =
  (schema: ZodType<any>) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await schema.safeParseAsync(req.body);

      if (!result.success) {
        const errorMessage = result.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join(", ");

        throw new ValidationError(errorMessage);
      }

      req.body = result.data;

      next();
    } catch (error) {
      next(error);
    }
  };
