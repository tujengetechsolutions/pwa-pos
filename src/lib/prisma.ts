import { PrismaClient } from "../../generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// overide glovalThis by changing its whole type to prisma then assign to a variable due to as type assertion maintain memmory 
const globalPrisma=globalThis as unknown as {prisma?: PrismaClient}

// use our own pool and hand over to prisma keeps connection open always reduce handshakes workers 3 x 3 = 9 out of 15 session pooler limit
const pool = new Pool({
  connectionString: process.env.DATABASE_URI,
  max: 3,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 20000
});

const adapter= new PrismaPg(pool)

export const prisma = globalPrisma.prisma ?? new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query','warn', 'error'] : ['error']
})

if( process.env.NODE_ENV === 'development'){
    globalPrisma.prisma=prisma
}