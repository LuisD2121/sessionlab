# SessionLab

How much can a website learn about returning visitors from browser settings and IP addresses alone?

SessionLab is a Node.js command-line tool for studying that question on sites you own or have permission to test. It runs isolated Chrome sessions with Playwright, measures the browser settings visible to a page, and saves a summary of each experiment.

## Reading a run

In the [illustrative report](examples/sample-results.json), five sessions produced four successful page measurements and three distinct IP addresses. Why do the counts differ?

- The IP check runs before navigation. A session can pass that check and still fail to load the page.
- Multiple sessions can share an IP. The IP reported by ipify may differ from the one recorded by your server.
- Each session gets a randomized viewport. Changing just the window size can produce a new profile.

**A distinct profile doesn't establish a unique visitor.** The current tool measures sessions. Evaluating visitor identification will require labeled experiments.

## Getting started

Install Node.js 24 and Google Chrome. Live runs require DataImpulse proxy credentials and consume bandwidth.

From the repository root, run

```sh
npm ci
npm test
cp .env.example .env
```

Fill in `PROXY_USERNAME` and `PROXY_PASSWORD` in `.env` with your proxy plan credentials. Keep this file private. Then run

```sh
npm start
```

Enter the final HTTPS URL of an authorized test page. SessionLab expects a direct HTTP 200 HTML response. Redirects, URL changes, timeouts and failed IP checks count as failures. A run with failures returns a nonzero exit code after saving its summary.

## Experiment settings

Edit [src/config.js](src/config.js) before starting a run.

| Setting | Default | Meaning |
| --- | ---: | --- |
| TOTAL_SESSIONS | 5 | Attempts, including failures |
| MAX_CONCURRENT | 2 | Active session limit, up to 25 |
| MIN_OPEN_DELAY / MAX_OPEN_DELAY | 0–100 ms | Delay before starting the next session once a slot is available |
| MIN_SESSION_DURATION / MAX_SESSION_DURATION | 2–10 s | Wait after page load before reading the profile |
| PAGE_TIMEOUT | 30 s | Timeout for each navigation or IP check |
| HEADLESS | true | Run Chrome without visible windows |
| CHECK_IP | true | Query ipify before navigation |

The terminal shows individual measurements. Each run writes aggregate counts and elapsed time to `results/run-<timestamp>.json`. Raw IP addresses stay out of the report. When IP checks are disabled, both IP counters stay at zero.

## How it works

```text
CLI → scheduler → worker → isolated browser context
          │                      │
          │                      ├─ optional IP check
          │                      ├─ page validation
          │                      └─ profile measurement
          └─ wait for active sessions → summary → JSON
```

The [scheduler](src/scheduler.js) tracks in-flight promises in a Set. At capacity, it waits for the first session to finish before starting another. This keeps a slow page from holding up a whole batch.

Each [worker](src/worker.js) handles one attempt. The [browser module](src/browser.js) creates a fresh context within a shared Chrome process and closes it in a finally block. The [metrics module](src/metrics.js) counts distinct combinations of user agent, language, viewport and time zone across successful measurements.

## Tests

Run `npm test` without credentials or a running browser. The tests cover concurrency, URL validation, duplicate observations and cleanup after navigation failure. GitHub Actions runs the suite on pushes and pull requests.

## Roadmap

- [x] Concurrent sessions and aggregate JSON reports
- [ ] Compare controlled runs with fixed and variable viewport sizes
- [ ] Store experiment history in SQLite
- [ ] Evaluate visitor classification against labeled test users
