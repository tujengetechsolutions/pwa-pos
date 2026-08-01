import { SeedUsers } from "./SeedUsers";
import { prisma } from "../../src/lib/prisma";

async function Seed() {
  console.log("Seeding started...");

  await SeedUsers();
}

Seed()
  .then(async () => {
    console.log("✅ Seeding completed successfully!");
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("❌ Seeding error occurred:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
