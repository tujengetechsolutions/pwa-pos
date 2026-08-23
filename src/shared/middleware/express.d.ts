import { TokenPayload } from "../../features/auth/AuthInterface";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export {};
