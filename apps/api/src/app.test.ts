import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "./app";

describe("GET /health", () => {
  it("should return API health status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      success: true,
      message: "APIWatch backend is running",
    });

    expect(response.body.timestamp).toBeTypeOf("string");
  });
});
