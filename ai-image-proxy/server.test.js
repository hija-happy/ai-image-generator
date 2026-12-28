import assert from "node:assert/strict";
import http from "node:http";
import { afterEach, describe, it } from "node:test";
import { createApp, MAX_PROMPT_LENGTH, SIZE_MAP, truncatePrompt } from "./server.js";

function startServer(options) {
  return new Promise((resolve) => {
    const app = createApp(options);
    const server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}`,
      });
    });
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(resolve));
}

describe("truncatePrompt", () => {
  it("returns trimmed prompt when within limit", () => {
    assert.equal(truncatePrompt("  clean hero visual  "), "clean hero visual");
  });

  it("truncates cleanly at sentence boundary near limit", () => {
    const prefix = "a".repeat(MAX_PROMPT_LENGTH - 40) + ". ";
    const suffix = "extra words that push past the max limit " + "b".repeat(120);
    const result = truncatePrompt(prefix + suffix, MAX_PROMPT_LENGTH);
    assert.ok(result.length <= MAX_PROMPT_LENGTH);
    assert.ok(result.endsWith("."));
  });
});

describe("ai-image-proxy API", () => {
  let activeServer = null;

  afterEach(async () => {
    if (activeServer) {
      await closeServer(activeServer);
      activeServer = null;
    }
  });

  it("GET /api/health reports configuration status without exposing secrets", async () => {
    const { server, baseUrl } = await startServer({ apiKey: "secret-test-key" });
    activeServer = server;

    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, { status: "ok", configured: true });
  });

  it("POST /api/generate-image returns 400 when prompt is missing or empty", async () => {
    const { server, baseUrl } = await startServer({ apiKey: "test-key" });
    activeServer = server;

    const res = await fetch(`${baseUrl}/api/generate-image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "   " }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.code, "INVALID_PROMPT");
  });

  it("POST /api/generate-image returns 503 when apiKey is missing", async () => {
    const { server, baseUrl } = await startServer({ apiKey: "" });
    activeServer = server;

    const res = await fetch(`${baseUrl}/api/generate-image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "minimal fintech visual" }),
    });
    const body = await res.json();

    assert.equal(res.status, 503);
    assert.equal(body.code, "MISSING_API_KEY");
  });

  it("POST /api/generate-image proxies valid request and returns base64 image", async () => {
    let receivedBody = null;
    const mockFetch = async (_url, init) => {
      receivedBody = JSON.parse(init.body);
      return new Response(
        JSON.stringify({ artifacts: [{ base64: "QUJDRA==" }] }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    };

    const { server, baseUrl } = await startServer({ apiKey: "test-key", fetchImpl: mockFetch });
    activeServer = server;

    const res = await fetch(`${baseUrl}/api/generate-image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "sleek SaaS hero", aspectRatio: "4:3" }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, { image: "QUJDRA==" });
    assert.equal(receivedBody.width, SIZE_MAP["4:3"].width);
    assert.equal(receivedBody.height, SIZE_MAP["4:3"].height);
  });

  it("POST /api/generate-image forwards structured upstream errors", async () => {
    const mockFetch = async () =>
      new Response(
        JSON.stringify({ name: "rate_limit", message: "Too many requests" }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      );

    const { server, baseUrl } = await startServer({ apiKey: "test-key", fetchImpl: mockFetch });
    activeServer = server;

    const res = await fetch(`${baseUrl}/api/generate-image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "test prompt" }),
    });
    const body = await res.json();

    assert.equal(res.status, 429);
    assert.equal(body.error, "Too many requests");
    assert.equal(body.code, "rate_limit");
  });

  it("POST /api/generate-image maps timeout errors to 504", async () => {
    const mockFetch = async () => {
      const err = new Error("timed out");
      err.name = "TimeoutError";
      throw err;
    };

    const { server, baseUrl } = await startServer({ apiKey: "test-key", fetchImpl: mockFetch });
    activeServer = server;

    const res = await fetch(`${baseUrl}/api/generate-image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "test prompt" }),
    });
    const body = await res.json();

    assert.equal(res.status, 504);
    assert.equal(body.code, "UPSTREAM_TIMEOUT");
  });
});
