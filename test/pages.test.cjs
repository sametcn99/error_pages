const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

for (const [status, title] of [
  [404, "Page not found"],
  [503, "Service unavailable"],
]) {
  const html = readFileSync(join(__dirname, "../public", status + ".html"), "utf8");

  test(status + " has a matching title, status and recovery links", () => {
    assert.ok(html.includes("<title>" + status + " · " + title));
    assert.ok(html.includes("HTTP " + status));
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.doesNotMatch(html, /<(nav|header)\b|@@[A-Z]+@@|coolify|traefik/i);
    assert.match(html, /Back to home/);
    if (status === 404) {
      assert.match(html, /Browse archive/);
    } else {
      assert.match(html, /<a class="primary" href="">.*Try again<\/a>/);
    }
  });

  test(status + " embeds its artwork and fonts", () => {
    assert.doesNotMatch(html, /\bsrc="(?!data:)|@import\b|url\(["']?https?:/i);
    const png = Buffer.from(html.match(/data:image\/png;base64,([^"]+)/)[1], "base64");
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    assert.equal(png.readUInt32BE(16), 640);
    assert.equal(png.readUInt32BE(20), 220);
    assert.equal(html.match(/data:font\/woff2;base64,/g).length, 2);
    assert.match(html, /SIL Open Font License/);
  });

  test(status + " supports reduced motion and manual pause", () => {
    assert.match(html, /prefers-reduced-motion: reduce/);
    assert.match(html, /<footer>.*<button class="motion"/);
    assert.match(html, /<noscript>.*animation-play-state:paused/);
  });
}
