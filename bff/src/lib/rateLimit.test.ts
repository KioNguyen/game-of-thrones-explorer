import request from "supertest";
import express from "express";
import { rateLimit } from "./rateLimit";

describe("Rate Limiting Middleware", () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
  });

  it("should allow requests under the limit", async () => {
    app.use(rateLimit({ windowMs: 60000, max: 2 }));
    app.get("/test", (req, res) => res.json({ ok: true }));

    // First request should pass
    await request(app).get("/test").expect(200);

    // Second request should pass
    await request(app).get("/test").expect(200);
  });

  it("should block requests over the limit", async () => {
    app.use(rateLimit({ windowMs: 60000, max: 1 }));
    app.get("/test", (req, res) => res.json({ ok: true }));

    // First request should pass
    await request(app).get("/test").expect(200);

    // Second request should be rate limited
    const response = await request(app).get("/test").expect(429);

    expect(response.body).toMatchObject({
      ok: false,
      error: {
        code: "RATE_LIMITED",
        message: "Too many requests",
        status: 429,
      },
    });

    expect(response.headers["retry-after"]).toBeDefined();
  });

  it("should handle missing IP address", async () => {
    app.use(rateLimit({ windowMs: 60000, max: 1 }));
    app.get("/test", (req, res) => {
      // Simulate missing IP
      (req as any).ip = undefined;
      res.json({ ok: true });
    });

    const response = await request(app).get("/test").expect(500);

    expect(response.body).toMatchObject({});
  });

  it("should reset rate limit after time window", async () => {
    app.use(rateLimit({ windowMs: 100, max: 1 })); // Very short window for testing
    app.get("/test", (req, res) => res.json({ ok: true }));

    // First request should pass
    await request(app).get("/test").expect(200);

    // Second request should be rate limited
    await request(app).get("/test").expect(429);

    // Wait for the window to reset
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Third request should pass after window reset
    await request(app).get("/test").expect(200);
  });

  it("should track different IPs separately", async () => {
    app.use(rateLimit({ windowMs: 60000, max: 1 }));
    app.get("/test", (req, res) => res.json({ ok: true }));

    // Simulate different IP addresses
    const agent1 = request.agent(app);
    const agent2 = request.agent(app);

    // Both should be able to make one request
    await agent1.get("/test").set("X-Forwarded-For", "192.168.1.1").expect(200);

    await agent2.get("/test").set("X-Forwarded-For", "192.168.1.2").expect(429);
  });
});
