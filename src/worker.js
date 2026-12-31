const { readProfile } = require("./browser");

function createWorker(browser, address, metrics) {
  return async (step, active) => {
    const start = performance.now();
    metrics.start(active);
    try {
      const profile = await readProfile(browser, address, step, metrics);
      metrics.success(profile);
      console.table(profile);
    } catch (error) {
      metrics.failure();
      console.error(`[Session ${step}] Failed: ${error.message}`);
    } finally {
      console.log(`[Session ${step}] Finished in ${Math.round(performance.now() - start)} ms`);
    }
  };
}

module.exports = { createWorker };
