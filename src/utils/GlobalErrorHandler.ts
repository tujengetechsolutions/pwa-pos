import type { NextFunction, Request, Response } from "express";
import { BaseError } from "./BaseError";
import { ZodError } from "zod";

export function GlobalErrorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof BaseError) {
    console.error(
      `[${error.name}] Error thrown at ${req.method} ${req.url}:\n`,
      error.stack,
    );

    return res.status(error.statusCode).json({
      success: false,
      _message: error.message,
      status: error.status,
    });
  }

  console.error("[UnhandledError] Unexpected runtime exception:\n", error);

  return res.status(500).json({
    success: false,
    _message: "Internal server error",
    status: "INTERNAL_SERVER_ERROR",
  });
}
