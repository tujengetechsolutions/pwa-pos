import express, { Express } from "express";
import { NotFoundError } from "../utils/Errors";
import { GlobalErrorHandler } from "../utils/GlobalErrorHandler";
import { env } from "./Env";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import authRouter from "../shared/routes/AuthRoutes";

export const createApp = (): Express => {
  const app = express();
  const PORT = env.PORT;

  app.use(cors());
  app.use(helmet());
  app.use(
    express.json({
      limit: 1024 * 1024 * 5,
    }),
  );
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser(env.COOKIE_SECRET));

  app.get("/health", (req, res) => {
    res.status(200).json({ message: "backend api up and up!" });
  });
  app.use("/api/v1/auth", authRouter);
  app.use((req, res, next) => {
    throw new NotFoundError(`Cannot ${req.method} ${req.url}`);
  });

  app.use(GlobalErrorHandler);

  app.listen(PORT, () => {
    console.log(`Worker ${process.pid} running on port ${PORT}`);
  });
  return app;
};
