const { isIP } = require("node:net");

function createMetrics() {
  const ips = new Set();
  const profiles = new Set();
  let duplicates = 0;
  let successful = 0;
  let failed = 0;
  let peak = 0;
  return {
    start(active) { peak = Math.max(peak, active); },
    observe(ip) {
      if (!isIP(ip)) throw new Error("Invalid IP response");
      if (ips.has(ip)) duplicates++;
      ips.add(ip);
    },
    success(profile) {
      profiles.add(JSON.stringify(profile));
      successful++;
    },
    failure() { failed++; },
    summary() {
      return {
        attempted: successful + failed, successful, failed,
        peakActive: peak, distinctProfiles: profiles.size,
        uniqueIPs: ips.size, duplicateIPChecks: duplicates,
      };
    },
  };
}

module.exports = { createMetrics };
