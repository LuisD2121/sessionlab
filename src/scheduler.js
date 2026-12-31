const { setTimeout: pause } = require("node:timers/promises");
const { randomTime } = require("./utils");

async function schedule(config, task) {
  const { TOTAL_SESSIONS, MAX_CONCURRENT, MIN_OPEN_DELAY, MAX_OPEN_DELAY } = config;
  const running = new Set();
  try {
    for (let step = 1; step <= TOTAL_SESSIONS; step++) {
      if (running.size >= MAX_CONCURRENT) await Promise.race(running);
      if (step > 1) await pause(randomTime(MIN_OPEN_DELAY, MAX_OPEN_DELAY));
      const job = task(step, running.size + 1).finally(() => running.delete(job));
      running.add(job);
    }
  } finally {
    await Promise.allSettled(running);
  }
}

module.exports = { schedule };
