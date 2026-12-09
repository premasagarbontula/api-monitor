import request from "supertest";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";

import app from "../app.js";
import { prisma } from "../lib/prisma.js";

const testEmailPrefix = `auth-test-${randomUUID()}`;
const createdEmails: string[] = [];

function createTestEmail() {
  const email = `${testEmailPrefix}-${randomUUID()}@example.com`;
  createdEmails.push(email);
  return email;
}

const password = "TestPassword@123";

describe("Authentication API", () => {
  afterAll(async () => {
    if (createdEmails.length > 0) {
      await prisma.user.deleteMany({
        where: {
          email: { in: createdEmails },
        },
      });
    }
  });

  describe("POST /auth/register", () => {
    it("should register a user and set an HttpOnly cookie", async () => {
      const email = createTestEmail();

      const response = await request(app)
        .post("/auth/register")
        .send({ email, password });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe(email);
      expect(response.body.user.passwordHash).toBeUndefined();

      const cookie = response.headers["set-cookie"]?.[0];

      expect(cookie).toContain("token=");
      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("SameSite=Lax");

      const savedUser = await prisma.user.findUnique({
        where: { email },
      });

      expect(savedUser).not.toBeNull();
      expect(savedUser!.passwordHash).not.toBe(password);
      expect(await bcrypt.compare(password, savedUser!.passwordHash)).toBe(
        true,
      );
    });

    it("should reject duplicate email registration", async () => {
      const email = createTestEmail();

      await request(app).post("/auth/register").send({ email, password });

      const response = await request(app)
        .post("/auth/register")
        .send({ email, password });

      expect(response.status).toBe(409);
    });

    it("should reject invalid registration details", async () => {
      const response = await request(app).post("/auth/register").send({
        email: "invalid-email",
        password: "123",
      });

      expect(response.status).toBe(400);
    });
  });

  describe("POST /auth/login", () => {
    it("should log in a registered user", async () => {
      const email = createTestEmail();

      await request(app).post("/auth/register").send({ email, password });

      const response = await request(app)
        .post("/auth/login")
        .send({ email, password });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe(email);

      expect(response.headers["set-cookie"]?.[0]).toContain("HttpOnly");
    });

    it("should reject an incorrect password", async () => {
      const email = createTestEmail();

      await request(app).post("/auth/register").send({ email, password });

      const response = await request(app).post("/auth/login").send({
        email,
        password: "WrongPassword@123",
      });

      expect(response.status).toBe(401);
    });

    it("should reject an unknown email", async () => {
      const response = await request(app).post("/auth/login").send({
        email: createTestEmail(),
        password,
      });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /auth/me", () => {
    it("should reject requests without an authentication cookie", async () => {
      const response = await request(app).get("/auth/me");

      expect(response.status).toBe(401);
    });

    it("should return the authenticated user", async () => {
      const email = createTestEmail();
      const agent = request.agent(app);

      await agent.post("/auth/register").send({ email, password });

      const response = await agent.get("/auth/me");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe(email);
    });

    it("should reject an invalid authentication token", async () => {
      const response = await request(app)
        .get("/auth/me")
        .set("Cookie", "token=invalid-token");

      expect(response.status).toBe(401);
    });
  });

  describe("POST /auth/logout", () => {
    it("should clear the authentication cookie", async () => {
      const response = await request(app).post("/auth/logout");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const cookie = response.headers["set-cookie"]?.[0];

      expect(cookie).toContain("token=");
      expect(cookie).toContain("Expires=");
    });
  });
});
