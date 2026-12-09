import "dotenv/config";
import { prisma } from "../lib/prisma.js";

async function main() {
  try {
    const result = await prisma.$queryRaw`SELECT 1 AS connected`;
    console.log("Database connection successful:", result);
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
