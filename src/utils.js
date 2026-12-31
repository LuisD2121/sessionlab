function randomTime(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function testUrl(input) {
  const url = new URL(input.trim());
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error("Use an HTTPS URL without embedded credentials.");
  }
  return url.href;
}

module.exports = { randomTime, testUrl };
