import "dotenv/config";
import { prisma } from "../lib/prisma.js";

async function main() {
  try {
    // 1. Create a test user
    const user = await prisma.user.create({
      data: {
        email: "apiwatch-test@example.com",
        passwordHash: "temporary-test-hash",
      },
    });

    console.log("User created:", user);

    // 2. Retrieve the user
    const foundUser = await prisma.user.findUnique({
      where: {
        email: "apiwatch-test@example.com",
      },
    });

    console.log("User retrieved:", foundUser);

    // 3. Delete the test user
    const deletedUser = await prisma.user.delete({
      where: {
        id: user.id,
      },
    });

    console.log("Test user deleted:", deletedUser.id);
  } catch (error) {
    console.error("Prisma operation failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
