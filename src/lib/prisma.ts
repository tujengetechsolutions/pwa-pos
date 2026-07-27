import dotenv from "dotenv";

dotenv.config({
  path: ".env",
});

import { PrismaClient } from "../../generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalPrisma = globalThis as unknown as { prisma?: PrismaClient };

const pool = new Pool({
  connectionString: process.env.DATABASE_URI,
  max: 3,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 20000,
});

const adapter = new PrismaPg(pool);

export const prisma =
  globalPrisma.prisma ??
  new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV === "development") {
  globalPrisma.prisma = prisma;
}
