import dotenv from "dotenv";

const result = dotenv.config({
  path: ".env.test",
  override: true,
});

if (result.error) {
  throw new Error("Failed to load apps/api/.env.test");
}

if (process.env.NODE_ENV !== "test") {
  throw new Error("Tests must run with NODE_ENV=test");
}
