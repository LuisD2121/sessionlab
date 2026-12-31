const test = require("node:test");
const assert = require("node:assert/strict");
const { testUrl } = require("../src/utils");
const { readProfile } = require("../src/browser");
const { createMetrics } = require("../src/metrics");

test("accepts HTTPS and rejects embedded credentials or HTTP", () => {
  assert.equal(testUrl("https://example.org"), "https://example.org/");
  assert.throws(() => testUrl("https://user@example.org"));
  assert.throws(() => testUrl("http://example.org"));
});

test("releases the context after a failed page load", async () => {
  let closed = false;
  const browser = {
    newContext: async () => ({
      request: { get: async () => ({ ok: () => true, json: async () => ({ ip: "192.0.2.2" }) }) },
      newPage: async () => ({ goto: async () => null }),
      close: async () => { closed = true; },
    }),
  };
  await assert.rejects(readProfile(browser, "https://example.org/", 1, createMetrics()), /No response/);
  assert.ok(closed);
});
