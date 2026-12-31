const test = require("node:test");
const assert = require("node:assert/strict");
const { schedule } = require("../src/scheduler");
const { setTimeout: pause } = require("node:timers/promises");

test("runs every session once within the concurrency limit", async () => {
  let active = 0;
  let peak = 0;
  const seen = [];
  await schedule({
    TOTAL_SESSIONS: 7, MAX_CONCURRENT: 2, MIN_OPEN_DELAY: 0, MAX_OPEN_DELAY: 0,
  }, async step => {
    seen.push(step);
    peak = Math.max(peak, ++active);
    await pause(5);
    active--;
  });
  assert.deepEqual(seen, [1, 2, 3, 4, 5, 6, 7]);
  assert.ok(peak <= 2);
  assert.equal(active, 0);
});
