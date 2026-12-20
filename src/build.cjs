const fs = require("fs"),
  art = require("./art.cjs");
const path = require("node:path");
const destination = path.resolve(__dirname, "../public") + "/";
fs.mkdirSync(destination, { recursive: true });
const font = (file) =>
  fs
    .readFileSync(path.join(__dirname, "fonts", file + ".woff2"))
    .toString("base64");
const bird = [
  "       ..........     ",
  "     ..##########.    ",
  "    .#############.   ",
  "   .###############.  ",
  "  .####  ##########.  ",
  "  .####  ###########. ",
  "..##################. ",
  "#####.##############. ",
  " .###.#######+++++++..",
  "  ...######+#########.",
  "    .######+######++..",
  "     .######++++++... ",
  "      ..++++++++..    ",
  "        ........      ",
  "         .   .        ",
  "        ++  ++        ",
];
function pixelBird() {
  let result = "";
  for (let y = 0; y < bird.length; y++)
    for (let x = 0; x < bird[y].length; x++) {
      let c = bird[y][x];
      if (c == " ") continue;
      result +=
        '<path d="M' +
        x +
        " " +
        y +
        'h1v1h-1Z" fill="' +
        { ".": "#101010", "#": "#f4f4f4", "+": "#acacac" }[c] +
        '"/>';
    }
  return (
    '<g transform="translate(397 26)"><g class="bird" shape-rendering="crispEdges">' +
    result +
    '<path d="M7 4h2v2H7Z" fill="black"/><path class="blink" d="M7 4h2v2H7Z" fill="#f4f4f4"/><path d="M14 8h5v2h-5z" fill="#eee"/></g></g>'
  );
}
function effects(lost) {
  let s = "";
  for (const [i, [x, y]] of [
    [112, 32],
    [139, 53],
    [204, 19],
    [268, 32],
    [305, 12],
    [357, 25],
    [390, 11],
    [476, 56],
    [514, 19],
    [551, 44],
    [328, 94],
    [156, 26],
  ].entries()) {
    s +=
      '<g transform="translate(' +
      x +
      " " +
      y +
      ')"><path fill="#eee" class="star" style="animation-delay:-' +
      (i % 8) * 0.62 +
      's" d="M-3 0h6M0 -3v6" stroke="#eee" stroke-width="1"/><rect x="-.6" y="-.6" width="1.2" height="1.2" fill="#fff"/></g>';
  }
  for (let i = 0; i < 27; i++) {
    let x = 217 + ((i * 73) % 203),
      y = 158 + ((i * 17) % 34);
    if ((y > 172 && x < 285) || (y > 166 && x > 388)) continue;
    s +=
      '<rect fill="#ddd" class="glint" x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      (3 + (i % 8)) +
      '" height="1" style="animation-delay:-' +
      (i * 0.77).toFixed(2) +
      "s;animation-duration:" +
      [3, 4.5, 3, 4.5, 4.5][i % 5] +
      's"/>';
  }
  if (lost) {
    s += pixelBird();
    s +=
      '<g transform="translate(369 28)"><path class="meteor" stroke="url(#trail)" d="M0 0l48 -16"/></g><g transform="translate(519 31)"><path class="meteor late" stroke="url(#trail)" d="M0 0l48 -16"/></g>';
  } else {
    s +=
      '<g transform="translate(452 67)"><circle r="20" fill="url(#haze)" class="glow"/><rect x="-1.5" y="-1.5" width="3" height="3" fill="white"/>';
    for (let j = 0; j < 3; j++)
      s +=
        '<g class="signal" style="animation-delay:-' +
        (1.1 - 0.36 * j) +
        's"><path fill="none" stroke="#fff" stroke-width="1.4" vector-effect="non-scaling-stroke" d="M-8 -8 Q-15 0 -8 8 M8 -8 Q15 0 8 8"/></g>';
    s +=
      '</g><path class="lamp" fill="white" d="M421 165h4v4h-4z M431 165h2v4h-2z M434 165h3v4h-3z"/>';
  }
  return (
    '<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" focusable="false"><defs><linearGradient id="trail"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="haze"><stop stop-color="#fff"/><stop offset=".24" stop-color="white" stop-opacity=".5"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient></defs>' +
    s +
    "</svg>"
  );
}
const icon = {
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  play: '<path fill="currentColor" stroke="none" d="M6 3.5 20 12 6 20.5Z"/>',
  arrow: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  reload: '<path d="M3.5 11a8.5 8.5 0 1 1 2.2 6.8M3.5 4v7h7"/>',
  exit: '<path d="M5 19 19 5M6 5h13v13"/>',
};
function svg(k) {
  return (
    '<svg class="' +
    k +
    '" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">' +
    icon[k] +
    "</svg>"
  );
}
async function build(n) {
  const lost = n === 404,
    title = lost ? "Page not found" : "Service unavailable";
  let chunks = {
    STATUS: n,
    TITLE: title,
    MESSAGE: lost
      ? "The page you’re looking for has moved or doesn’t exist."
      : "This site is temporarily offline. Please try again in a moment.",
    SCENE: await art(n),
    EFFECTS: effects(lost),
    FAMILJEN: font("fam"),
    MONO: font("mono"),
    PLAYPAUSE: svg("play") + svg("pause"),
    ACTIONS: lost
      ? '<a class="primary" href="https://sametcc.me/">' +
        svg("arrow") +
        'Back to home</a><a class="secondary" href="https://sametcc.me/content">Browse archive' +
        svg("exit") +
        "</a>"
      : '<a class="primary" href="">' +
        svg("reload") +
        'Try again</a><a class="secondary" href="https://sametcc.me/">' +
        svg("arrow") +
        "Back to home</a>",
    LICENSE: ["familjengrotesk", "azeretmono"]
      .map((f) =>
        fs.readFileSync(path.join(__dirname, "fonts", f + ".txt"), "utf8"),
      )
      .join("\n"),
  };
  fs.writeFileSync(
    destination + n + ".html",
    fs
      .readFileSync(path.join(__dirname, "page.html"), "utf8")
      .replace(/@@([A-Z]+)@@/g, (_, key) => chunks[key]),
  );
}
(async () => {
  await build(404);
  await build(503);
})();
