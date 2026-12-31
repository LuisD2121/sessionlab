const PROXY_USERNAME = process.env.PROXY_USERNAME;
const PROXY_PASSWORD = process.env.PROXY_PASSWORD;
const PROXY_HOST = "gw.dataimpulse.com";
const PROXY_START_PORT = 10000;

// Session settings
const TOTAL_SESSIONS = 5;
const MAX_CONCURRENT = 2;

// Opening delay (milliseconds)
const MIN_OPEN_DELAY = 0;
const MAX_OPEN_DELAY = 100;

// Session duration (milliseconds)
const MIN_SESSION_DURATION = 2000;
const MAX_SESSION_DURATION = 10000;

// Browser settings
const HEADLESS = true;
const PAGE_TIMEOUT = 30000;

// Testing settings
const CHECK_IP = true;

function validate() {
  if (!PROXY_USERNAME || !PROXY_PASSWORD) throw new Error("Set DataImpulse credentials in .env");
  if (!Number.isSafeInteger(TOTAL_SESSIONS) || TOTAL_SESSIONS < 1) throw new Error("Invalid session count");
  if (!Number.isInteger(MAX_CONCURRENT) || MAX_CONCURRENT < 1 || MAX_CONCURRENT > 25) {
    throw new Error("Concurrency must be between 1 and 25");
  }
  for (const [min, max] of [[MIN_OPEN_DELAY, MAX_OPEN_DELAY], [MIN_SESSION_DURATION, MAX_SESSION_DURATION], [1, PAGE_TIMEOUT]]) {
    if (![min, max].every(Number.isSafeInteger) || min < 0 || max < min || max > 2147483647) {
      throw new Error("Invalid timing settings");
    }
  }
}

module.exports = {
  validate,
  PROXY_USERNAME,
  PROXY_PASSWORD,
  PROXY_HOST,
  PROXY_START_PORT,
  TOTAL_SESSIONS,
  MAX_CONCURRENT,
  MIN_OPEN_DELAY,
  MAX_OPEN_DELAY,
  MIN_SESSION_DURATION,
  MAX_SESSION_DURATION,
  HEADLESS,
  PAGE_TIMEOUT,
  CHECK_IP,
};
