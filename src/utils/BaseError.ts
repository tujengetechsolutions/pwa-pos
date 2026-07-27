export abstract class BaseError extends Error {
  public abstract override readonly name: string;
  public abstract readonly statusCode: number;
  public abstract readonly isOperational: boolean;
  public abstract readonly status: string;

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    Object.setPrototypeOf(this, new.target.prototype);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  public toJSON() {
    return {
      name: this.name,
      status: this.status,
      statusCode: this.statusCode,
      message: this.message,
      isOperational: this.isOperational,
      ...(this.cause ? { cause: this.cause } : {}),
      ...(process.env.NODE_ENV !== "production" ? { stack: this.stack } : {}),
    };
  }
}
