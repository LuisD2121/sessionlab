const { setTimeout: pause } = require("node:timers/promises");
const { randomTime } = require("./utils");
const {
  PROXY_HOST, PROXY_USERNAME, PROXY_PASSWORD, PROXY_START_PORT,
  MIN_SESSION_DURATION, MAX_SESSION_DURATION, CHECK_IP, PAGE_TIMEOUT,
} = require("./config");

async function readProfile(browser, address, step, metrics) {
  const sessionDuration = randomTime(
    MIN_SESSION_DURATION,
    MAX_SESSION_DURATION
  );
  const proxyPort = PROXY_START_PORT + ((step - 1) % 10001);

  const context = await browser.newContext({
    proxy: {
      server: `http://${PROXY_HOST}:${proxyPort}`,
      username: PROXY_USERNAME,
      password: PROXY_PASSWORD,
    },

    serviceWorkers: "block",

    viewport: {
      width: Math.floor(Math.random() * (1440 - 100 + 1)) + 100,
      height: Math.floor(Math.random() * (1440 - 100 + 1)) + 100,
    },
  });

  try {
    const page = await context.newPage();

    if (CHECK_IP) {
      const ipResponse = await context.request.get(
        "https://api.ipify.org?format=json",
        { timeout: PAGE_TIMEOUT }
      );

      if (!ipResponse.ok()) {
        throw new Error(`IP check failed: ${ipResponse.status()}`);
      }

      const { ip } = await ipResponse.json();

      metrics.observe(ip);
    }

    const response = await page.goto(address, {
      waitUntil: "load",
      timeout: PAGE_TIMEOUT,
    });

    if (!response) {
      throw new Error("No response received.");
    }

    if (response.status() !== 200) {
      throw new Error(
        `HTTP error: ${response.status()} ${response.statusText()}`
      );
    }

    if (response.request().redirectedFrom()) throw new Error("Unexpected redirect");
    if (page.url() !== address) throw new Error("Destination URL changed");

    if (!/^text\/html\b/i.test(response.headers()["content-type"] || "")) {
      throw new Error(
        `Invalid content type: ${
          response.headers()["content-type"] || "Unknown"
        }`
      );
    }

    console.log(`[Session ${step}] Page loaded`);

    console.log(
      `[Session ${step}] Staying open for ` +
        `${(sessionDuration / 1000).toFixed(2)} seconds`
    );

    // Keep the session open
    await pause(sessionDuration);

    return await page.evaluate(() => ({
      userAgent: navigator.userAgent,
      language: navigator.language,
      viewport: window.innerWidth + " × " + window.innerHeight,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }));
  } finally {
    await context.close();
  }
}

module.exports = { readProfile };
