// ─────────────────────────────────────────────
// 400 Bad Request
// ─────────────────────────────────────────────

import { BaseError } from "./BaseError";

/**
 * The server could not understand the request due to invalid syntax or missing required fields.
 *
 * @example throw new BadRequestError("Missing required field: email", ["email"])
 */
export class BadRequestError extends BaseError {
  public override name = "BAD_REQUEST" as const;
  public override statusCode = 400 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    message: string,
    public readonly fields?: string[],
  ) {
    super(message);
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }
}

// ─────────────────────────────────────────────
// 401 Unauthorized
// ─────────────────────────────────────────────

/**
 * The request lacks valid authentication credentials.
 * Typically thrown when a JWT is missing, expired, or malformed.
 *
 * @example throw new UnauthorizedError("Token expired")
 */
export class UnauthorizedError extends BaseError {
  public override name = "UNAUTHORIZED" as const;
  public override statusCode = 401 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    message = "Authentication required",
    public readonly fields?: string[],
  ) {
    super(message);
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}

// ─────────────────────────────────────────────
// 403 Forbidden
// ─────────────────────────────────────────────

/**
 * The client is authenticated but does not have permission to access the resource.
 * Unlike 401, re-authenticating will not help.
 *
 * @example throw new ForbiddenError("You do not have access to this event")
 */
export class ForbiddenError extends BaseError {
  public override name = "FORBIDDEN" as const;
  public override statusCode = 403 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    message = "Access denied",
    public readonly fields?: string[],
  ) {
    super(message);
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}

// ─────────────────────────────────────────────
// 404 Not Found
// ─────────────────────────────────────────────

/**
 * The requested resource could not be found.
 * Also use when a resource exists but belongs to a different tenant
 * (prefer 404 over 403 to avoid tenant enumeration).
 *
 * @example throw new NotFoundError("Event not found")
 */
export class NotFoundError extends BaseError {
  public override name = "NOT_FOUND" as const;
  public override statusCode = 404 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    message = "Resource not found",
    public readonly resource?: string,
  ) {
    super(message);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

// ─────────────────────────────────────────────
// 405 Method Not Allowed
// ─────────────────────────────────────────────

/**
 * The HTTP method used is not supported for this endpoint.
 *
 * @example throw new MethodNotAllowedError("GET", ["POST", "PUT"])
 */
export class MethodNotAllowedError extends BaseError {
  public override name = "METHOD_NOT_ALLOWED" as const;
  public override statusCode = 405 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    public readonly method: string,
    public readonly allowedMethods: string[],
  ) {
    super(
      `Method ${method} is not allowed. Allowed: ${allowedMethods.join(", ")}`,
    );
    Object.setPrototypeOf(this, MethodNotAllowedError.prototype);
  }
}

// ─────────────────────────────────────────────
// 408 Request Timeout
// ─────────────────────────────────────────────

/**
 * The server timed out waiting for the client's request.
 *
 * @example throw new RequestTimeoutError()
 */
export class RequestTimeoutError extends BaseError {
  public override name = "REQUEST_TIMEOUT" as const;
  public override statusCode = 408 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(message = "Request timed out") {
    super(message);
    Object.setPrototypeOf(this, RequestTimeoutError.prototype);
  }
}

// ─────────────────────────────────────────────
// 409 Conflict
// ─────────────────────────────────────────────

/**
 * The request conflicts with the current state of a resource.
 * Use for duplicate records, version mismatches, or concurrent update clashes.
 *
 * @example throw new ConflictError("A user with this email already exists")
 */
export class ConflictError extends BaseError {
  public override name = "CONFLICT" as const;
  public override statusCode = 409 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    message: string,
    public readonly fields?: string[],
  ) {
    super(message);
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

// ─────────────────────────────────────────────
// 410 Gone
// ─────────────────────────────────────────────

/**
 * The resource previously existed but has been permanently deleted.
 * Unlike 404, this signals the removal was intentional and permanent.
 *
 * @example throw new GoneError("This event has been permanently removed")
 */
export class GoneError extends BaseError {
  public override name = "GONE" as const;
  public override statusCode = 410 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(message = "Resource no longer exists") {
    super(message);
    Object.setPrototypeOf(this, GoneError.prototype);
  }
}

// ─────────────────────────────────────────────
// 413 Payload Too Large
// ─────────────────────────────────────────────

/**
 * The request body exceeds the server's size limit.
 *
 * @example throw new PayloadTooLargeError("File exceeds the 10MB limit")
 */
export class PayloadTooLargeError extends BaseError {
  public override name = "PAYLOAD_TOO_LARGE" as const;
  public override statusCode = 413 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(message = "Request payload is too large") {
    super(message);
    Object.setPrototypeOf(this, PayloadTooLargeError.prototype);
  }
}

// ─────────────────────────────────────────────
// 415 Unsupported Media Type
// ─────────────────────────────────────────────

/**
 * The request's Content-Type is not supported by the endpoint.
 *
 * @example throw new UnsupportedMediaTypeError("application/xml", ["application/json"])
 */
export class UnsupportedMediaTypeError extends BaseError {
  public override name = "UNSUPPORTED_MEDIA_TYPE" as const;
  public override statusCode = 415 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    public readonly received: string,
    public readonly supported: string[],
  ) {
    super(
      `Unsupported media type: ${received}. Supported: ${supported.join(", ")}`,
    );
    Object.setPrototypeOf(this, UnsupportedMediaTypeError.prototype);
  }
}

// ─────────────────────────────────────────────
// 422 Unprocessable Entity
// ─────────────────────────────────────────────

/**
 * The request body is syntactically correct but semantically invalid.
 * The canonical error for Zod / class-validator failures.
 *
 * @example
 * throw new ValidationError("Validation failed", [
 *   { field: "email", message: "Invalid email address" },
 *   { field: "phone", message: "Must be in format 254XXXXXXXXX" },
 * ])
 */
export class ValidationError extends BaseError {
  public override name = "VALIDATION_ERROR" as const;
  public override statusCode = 422 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    message: string,
    public readonly errors?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }

  public override toJSON() {
    return {
      ...super.toJSON(),
      ...(this.errors ? { errors: this.errors } : {}),
    };
  }
}

// ─────────────────────────────────────────────
// 429 Too Many Requests
// ─────────────────────────────────────────────

/**
 * The client has sent too many requests in a given window (rate limiting).
 *
 * @example throw new TooManyRequestsError(60)  // retry after 60 seconds
 */
export class TooManyRequestsError extends BaseError {
  public override name = "TOO_MANY_REQUESTS" as const;
  public override statusCode = 429 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    public readonly retryAfterSeconds?: number,
    message = "Too many requests. Please slow down.",
  ) {
    super(message);
    Object.setPrototypeOf(this, TooManyRequestsError.prototype);
  }

  public override toJSON() {
    return {
      ...super.toJSON(),
      ...(this.retryAfterSeconds ? { retryAfter: this.retryAfterSeconds } : {}),
    };
  }
}

// ─────────────────────────────────────────────
// 500 Internal Server Error
// ─────────────────────────────────────────────

/**
 * An unexpected condition was encountered on the server.
 * This is a programmer error — isOperational is false so the
 * global error handler can decide to restart the process.
 *
 * @example throw new InternalServerError("Unexpected null reference in payment handler")
 */
export class InternalServerError extends BaseError {
  public override name = "INTERNAL_SERVER_ERROR" as const;
  public override statusCode = 500 as const;
  public override isOperational = false as const; // programmer error — may warrant process restart
  public override status = "error" as const;

  constructor(message = "An unexpected error occurred") {
    super(message);
    Object.setPrototypeOf(this, InternalServerError.prototype);
  }
}

// ─────────────────────────────────────────────
// 501 Not Implemented
// ─────────────────────────────────────────────

/**
 * The server does not support the functionality required to fulfil the request.
 *
 * @example throw new NotImplementedError("Webhook verification is not yet implemented")
 */
export class NotImplementedError extends BaseError {
  public override name = "NOT_IMPLEMENTED" as const;
  public override statusCode = 501 as const;
  public override isOperational = false as const;
  public override status = "error" as const;

  constructor(message = "Not implemented") {
    super(message);
    Object.setPrototypeOf(this, NotImplementedError.prototype);
  }
}

// ─────────────────────────────────────────────
// 502 Bad Gateway
// ─────────────────────────────────────────────

/**
 * The server received an invalid response from an upstream service
 * (e.g. Daraja API, video provider, or a downstream microservice).
 *
 * @example throw new BadGatewayError("Daraja API returned an unexpected response")
 */
export class BadGatewayError extends BaseError {
  public override name = "BAD_GATEWAY" as const;
  public override statusCode = 502 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(message = "Bad gateway") {
    super(message);
    Object.setPrototypeOf(this, BadGatewayError.prototype);
  }
}

// ─────────────────────────────────────────────
// 503 Service Unavailable
// ─────────────────────────────────────────────

/**
 * The server is temporarily unable to handle the request
 * due to maintenance or overload.
 *
 * @example throw new ServiceUnavailableError("Database is currently unavailable", 30)
 */
export class ServiceUnavailableError extends BaseError {
  public override name = "SERVICE_UNAVAILABLE" as const;
  public override statusCode = 503 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(
    message = "Service temporarily unavailable",
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
    Object.setPrototypeOf(this, ServiceUnavailableError.prototype);
  }

  public override toJSON() {
    return {
      ...super.toJSON(),
      ...(this.retryAfterSeconds ? { retryAfter: this.retryAfterSeconds } : {}),
    };
  }
}

// ─────────────────────────────────────────────
// 504 Gateway Timeout
// ─────────────────────────────────────────────

/**
 * The server did not receive a timely response from an upstream service.
 * Use when Daraja, the video provider, or any external API hangs.
 *
 * @example throw new GatewayTimeoutError("M-Pesa STK Push timed out")
 */
export class GatewayTimeoutError extends BaseError {
  public override name = "GATEWAY_TIMEOUT" as const;
  public override statusCode = 504 as const;
  public override isOperational = true as const;
  public override status = "error" as const;

  constructor(message = "Gateway timeout") {
    super(message);
    Object.setPrototypeOf(this, GatewayTimeoutError.prototype);
  }
}

// ─────────────────────────────────────────────
// Type guard utility
// ─────────────────────────────────────────────

/**
 * Narrows an unknown thrown value to BaseError.
 * Use in global error handlers and catch blocks.
 *
 * @example
 * try { ... }
 * catch (err) {
 *   if (isAppError(err)) res.status(err.statusCode).json(err.toJSON());
 *   else next(err);
 * }
 */
export const isAppError = (error: unknown): error is BaseError =>
  error instanceof BaseError;
