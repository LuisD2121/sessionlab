const { chromium } = require("playwright");
const { createInterface } = require("node:readline/promises");
const { mkdir, writeFile } = require("node:fs/promises");
const config = require("./config");
const { testUrl } = require("./utils");
const { schedule } = require("./scheduler");
const { createWorker } = require("./worker");
const { createMetrics } = require("./metrics");

async function run() {
  config.validate();
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  let address;
  try {
    address = testUrl(await terminal.question("Authorized HTTPS test URL: "));
  } finally {
    terminal.close();
  }

  const metrics = createMetrics();
  const browser = await chromium.launch({ channel: "chrome", headless: config.HEADLESS });
  const start = performance.now();
  try {
    await schedule(config, createWorker(browser, address, metrics));
  } finally {
    await browser.close();
  }

  const report = {
    ...metrics.summary(),
    ipCheckEnabled: config.CHECK_IP,
    elapsedMs: Math.round(performance.now() - start),
  };
  console.table(report);
  if (report.failed) process.exitCode = 1;
  await mkdir("results", { recursive: true });
  const file = `results/run-${Date.now()}.json`;
  await writeFile(file, JSON.stringify(report, null, 2) + "\n");
  console.log("Saved", file);
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
