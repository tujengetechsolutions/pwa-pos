import dotenv from "dotenv";

dotenv.config({
  path: ".env",
});
import z from "zod";

const requiredString = z.string().trim().min(1);

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  RESERVE: z.coerce.number().default(1),
  NODE_ENV: z.enum(["development", "production"]),
  DATABASE_URI: requiredString,
  REFRESH_TOKEN_SECRET: requiredString,
  ACCESS_TOKEN_SECRET: requiredString,
  ACCESS_TOKEN_EXPIRY: z.string().default("15m"),
  REFRESH_TOKEN_EXPIRY: z.string().default("7d"),
  COOKIE_SECRET: requiredString,
  ALLOWED_WORKER_RETRIES: z.coerce.number().default(5),
});

export const env = envSchema.parse(process.env);
