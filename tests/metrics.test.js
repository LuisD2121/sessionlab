const test = require("node:test");
const assert = require("node:assert/strict");
const { createMetrics } = require("../src/metrics");

test("counts repeated IP observations separately from successful sessions", () => {
  const m = createMetrics();
  m.start(1);
  m.observe("192.0.2.1");
  m.success({ language: "en" });
  m.observe("192.0.2.1");
  m.failure();
  assert.deepEqual(m.summary(), {
    attempted: 2, successful: 1, failed: 1, peakActive: 1,
    distinctProfiles: 1, uniqueIPs: 1, duplicateIPChecks: 1,
  });
  assert.throws(() => m.observe("invalid"));
});
