import { prisma } from "../../src/lib/prisma";
import { HashPawword } from "../../src/utils/passwordUtils";
import { ISeedUser } from "./types";
import { randomUUID } from "crypto";

const users: ISeedUser[] = [
  {
    email: "superadmin@gmail.com",
    password: "Admin@1234",
    role: "superadmin",
    username: "superadmin",
  },
  {
    email: "staff@gmail.com",
    password: "Admin@1234",
    role: "staff",
    username: "staff",
  },
  {
    email: "admin@gmail.com",
    password: "Admin@1234",
    role: "admin",
    username: "admin",
  },
];

export async function SeedUsers() {
  console.log("Seeding Users...");

  const preparedUsers = await Promise.all(
    users.map(async (user) => ({
      ...user,
      hashedPassword: await HashPawword(user.password),
    })),
  );

  await prisma.$transaction(async (ctx) => {
    for (const user of preparedUsers) {
      const upsertedUser = await ctx.users.upsert({
        where: {
          email: user.email,
        },
        create: {
          id: randomUUID(),
          email: user.email,
          username: user.username ?? null,
          role: user.role,
        },
        update: {
          username: user.username ?? null,
          role: user.role,
        },
      });

      const existingPassword = await ctx.passwords.findFirst({
        where: { user_id: upsertedUser.id },
      });

      if (existingPassword) {
        await ctx.passwords.update({
          where: { id: existingPassword.id },
          data: { password_hash: user.hashedPassword },
        });
      } else {
        await ctx.passwords.create({
          data: {
            id: randomUUID(),
            user_id: upsertedUser.id,
            password_hash: user.hashedPassword,
          },
        });
      }
    }
  });
}
