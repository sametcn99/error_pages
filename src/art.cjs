const sharp = require("sharp");
const W = 640,
  H = 220,
  water = 157,
  PI = Math.PI,
  { max, min, sin, cos, round, abs, sqrt, pow, floor } = Math;
sharp.concurrency(1);
module.exports = async function draw(code) {
  const lost = code === 404;
  let seed = lost ? 4386 : 904;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const random = (a, b) => a + rand() * (b - a),
    ii = (a, b) => floor(random(a, b + 1)),
    clamp = (t, l = 0, h = 1) => max(l, min(h, t)),
    sq = (t) => t * t;
  const field = Array.from({ length: 4096 }, () => rand() * 2 - 1);
  function noise(t) {
    let i = floor(t),
      f = t - i;
    return (1 - f) * field[i & 4095] + f * field[(i + 1) & 4095];
  }
  let buf = Buffer.alloc(W * H);
  const dot = (x, y, v) => {
    x = round(x);
    y = round(y);
    if (y >= 0 && x >= 0 && x < W && y < H)
      buf[y * W + x] = clamp(round(v), 0, 255);
  };
  const at = (x, y) => buf[Math.round(y) * W + Math.round(x)] || 0;
  function rect(x, y, w, h, v) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) dot(x + i, y + j, v);
  }
  function line(x, y, X, Y, v) {
    let n = max(abs(X - x), abs(Y - y), 1);
    for (let i = 0; i <= n; i++)
      dot(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, v);
  }
  function track(points, x) {
    for (let i = 1; i < points.length; i++) {
      let [a, b] = points[i - 1],
        [c, d] = points[i];
      if (x <= c) return b + (d - b) * ((x - a) / (c - a));
    }
    return points.at(-1)[1];
  }
  let moon = lost ? 178 : 463;
  for (let y = 0; y < water; y++)
    for (let x = 0; x < W; x++) {
      let radi = sq((x - moon) / 46) + sq((y - 45) / 38),
        horizon = pow(y / water, 2.3) * 95 * (1 - 0.78 * sq((x - 320) / 320));
      let n = horizon + 19 * Math.exp(-radi) + random(-2.4, 2.4);
      dot(x, y, round(n / 3) * 3);
    }
  for (let j = 0; j < 355; j++) {
    let x = ii(18, 621),
      y = ii(2, 124);
    if (y > 95 && rand() < 0.72) continue;
    let c = ii(46, 190);
    dot(x, y, c);
    if (rand() < 0.045) {
      rect(x - 1, y, 3, 1, c * 0.58);
      rect(x, y - 1, 1, 3, c * 0.58);
      dot(x, y, c + 40);
    }
  }
  if (lost)
    for (let y = -13; y < 14; y++)
      for (let x = -13; x < 14; x++) {
        if (x * x + y * y < 127 && sq(x - 5) + sq(y + 4) > 116)
          dot(moon + x, 45 + y, 224 + ii(-14, 9));
      }
  function cloud(x, y, w, level) {
    for (let i = 0; i < w; i++) {
      let n = round(
        (0.7 + noise(i / 10 + x) + 0.5 * noise(i / 4 + x)) *
          sin((i * PI) / w) *
          3,
      );
      for (let j = -n; j <= 1; j++) {
        let a = at(x + i, y + j);
        dot(x + i, y + j, a + (level - a) * 0.75);
      }
      if (rand() > 0.74) rect(x + i, y + ii(3, 6), ii(1, 7), 1, level * 0.68);
    }
  }
  for (const [x, y, w, c] of [
    [51, 53, 76, 26],
    [159, 70, 54, 37],
    [415, 64, 51, 28],
    [465, 38, 71, 20],
    [182, 84, 93, 36],
    [64, 76, 58, 40],
    [485, 72, 115, 28],
    [228, 29, 40, 13],
  ])
    cloud(lost ? x : 640 - x - w, y, w, c);
  const far = [
    [0, 110],
    [84, 87],
    [142, 102],
    [192, 88],
    [249, 117],
    [276, 107],
    [324, 128],
    [366, 111],
    [397, 127],
    [480, 88],
    [530, 103],
    [600, 90],
    [640, 96],
  ];
  const peaks = [
    [0, 94],
    [47, 66],
    [74, 80],
    [121, 48],
    [146, 76],
    [158, 68],
    [210, 112],
    [227, 106],
    [271, 127],
    [302, 139],
    [339, 143],
    [390, 123],
    [413, 126],
    [446, 99],
    [455, 101],
    [510, 54],
    [520, 66],
    [528, 61],
    [549, 84],
    [577, 72],
    [630, 115],
    [640, 100],
  ];
  const near = [
    [0, 74],
    [80, 92],
    [140, 118],
    [185, 108],
    [217, 126],
    [273, 144],
    [328, 151],
    [370, 144],
    [422, 117],
    [468, 122],
    [573, 89],
    [640, 85],
  ];
  function mountain(nodes, base, light, fog, detail, flip = false) {
    let shape = Array.from({ length: W }, (_, x) => {
      let xx = flip ? 639 - x : x;
      return round(
        track(nodes, xx) +
          detail *
            (noise(xx / 8 + base) * 3 +
              noise(xx / 3 + base) * 2 +
              noise(xx * 0.9 + base) * 1.3),
      );
    });
    for (let x = 0; x < W; x++)
      for (let y = shape[x]; y < water; y++) {
        let d = y - shape[x],
          direction = x < 320 ? 1 : -1;
        let u = x - d * 0.36 * direction + noise(y * 0.3) * 1.1;
        let h =
          (shape[clamp(round(u + direction * 5), 0, 639)] -
            shape[clamp(round(u - direction * 3), 0, 639)]) /
          9;
        let tone =
          noise(u / 4 + base) +
          0.55 * noise(u + base) +
          0.45 * noise(x * 0.38 + y * 0.2);
        let snow =
          clamp(1 - d / (13 + 9 * noise(x / 11))) * clamp((105 - y) / 28);
        let v =
          base +
          fog * clamp((y - 75) / 82) +
          light * clamp(0.3 + h + tone * 0.49) * clamp(1 - d / 53);
        if (snow > 0 && h + tone * 0.63 + 0.28 > d * 0.08)
          v += snow * (55 + 23 * tone);
        dot(x, y, round(v / 4) * 4);
      }
  }
  mountain(far, 54, 19, 45, 1, !lost);
  mountain(peaks, 26, 43, 47, 1.1, !lost);
  mountain(near, 24, 14, 42, 0.72, !lost);
  // Hand-drawn block lettering. The scan lines break into the haze above the lake.
  const glyphs = {
    4: [
      "      #### ",
      "     ##### ",
      "    ###### ",
      "   ### ### ",
      "  ###  ### ",
      " ###   ### ",
      "###    ### ",
      "###    ### ",
      "###########",
      "###########",
      "       ### ",
      "       ### ",
      "       ### ",
    ],
    0: [
      "  #######  ",
      " ######### ",
      "###########",
      "###     ###",
      "###     ###",
      "###     ###",
      "###     ###",
      "###     ###",
      "###     ###",
      "###     ###",
      "###########",
      " ######### ",
      "  #######  ",
    ],
    5: [
      "###########",
      "###########",
      "###########",
      "###        ",
      "###        ",
      "#########  ",
      "########## ",
      "###########",
      "        ###",
      "        ###",
      "###########",
      "########## ",
      "#########  ",
    ],
    3: [
      "#########  ",
      "########## ",
      "###########",
      "        ###",
      "        ###",
      "   ####### ",
      "   ######  ",
      "   ####### ",
      "        ###",
      "        ###",
      "###########",
      "########## ",
      "#########  ",
    ],
  };
  let map = new Set();
  for (let [idx, n] of String(code).split("").entries()) {
    const ox = 207 + idx * 80;
    glyphs[n].forEach((row, j) =>
      [...row].forEach((c, i) => {
        if (c === "#")
          for (let x = 0; x < 6; x++)
            for (let y = 0; y < 7; y++)
              map.add((42 + j * 7 + y) * W + ox + i * 6 + x);
      }),
    );
  }
  for (let i of map) {
    let x = i % W,
      y = floor(i / W);
    for (let j = 1; j <= 4; j++) {
      dot(x + j, y + j, 39);
      dot(x, y + j, 68);
      dot(x + j, y, 57);
    }
  }
  for (let i of map) {
    let x = i % W,
      y = floor(i / W),
      l = clamp((y - 80) / 53);
    let v = 238 - 52 * l + ii(-1, 1);
    if (!map.has(i - W) || !map.has(i - 1)) v = 255;
    if (!map.has(i + W)) v = 149;
    if (l > 0.3 && (x + y) % 2 === 0 && rand() < l * l * 0.7) v -= ii(12, 48);
    dot(x, y, v);
  }
  function pine(x, y, h, col) {
    x = round(x);
    y = round(y);
    h = round(h);
    let t = y - h,
      w = max(1, round(h / 35));
    rect(x - floor(w / 2), t, w, h, col);
    for (let i = 2; i < h * 0.88; i += max(1, round(h / 22))) {
      for (let s of [-1, 1]) {
        let r = round((0.04 + (i / h) * 0.19) * h * random(0.48, 1)),
          drop = round(r * 0.38 + rand() * 1.4);
        for (let a = 0; a <= r; a++) {
          let top = t + i + (drop * a) / max(1, r) + random(-0.7, 0.75),
            len = round((1 - a / (r + 1)) * random(1, 4) + h * 0.028);
          rect(x + s * a, top, 1, len, col);
          if (h > 35 && rand() > 0.6)
            line(x + s * a, top, x + s * (a + 2), top - 2, col);
        }
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    let c = [42, 25, 12][j];
    for (let x = 0; x < W; x++) {
      let a = abs(x - 320) / 320;
      let y = round(
        157 +
          j * 3 -
          pow(a, 1.6) * [57, 41, 40][j] +
          noise(x / 22 + 33 * j) * 5 * a +
          noise(x / 4) * 1.7,
      );
      let h = ii(3, 7) + a * ii(4, 19);
      if (j === 2 && a < 0.27) continue;
      rect(x, y, 1, water - y, c);
      if (rand() < 0.6 && y < 158) pine(x, y + 2, h, c);
    }
  }
  for (let x = 0; x < W; x++) dot(x, water, 68 + ii(0, 33));
  for (let y = water + 1; y < H; y++) {
    let d = y - water;
    for (let x = 0; x < W; x++) {
      let ref = at(
        clamp(
          x +
            ii(-1, 1) +
            round(noise(y * 4) * 5 + noise(x / 11 + y * 19) * d * 0.15),
          0,
          639,
        ),
        max(0, 156 - round(d * 1.95)),
      );
      let v =
        (22 + ref * 0.56 + ii(-6, 6) + noise(x / 9 + y * 24) * 24) *
        pow(1 - d / (H - water), 1.15);
      dot(x, y, v);
    }
    for (let j = 0; j < ii(3, 15); j++)
      rect(ii(159, 462), y, ii(2, 11), 1, ii(60, 198) * (1 - d / (H - water)));
  }
  function bank(side) {
    let end = side === 1 ? 264 : 396;
    for (let i = 0; i <= abs(end - (side === 1 ? 0 : 640)); i++) {
      let x = side === 1 ? i : 639 - i,
        a = abs(x - end);
      let y = round(181 - a * 0.2 + noise(i / 28) * 3 + noise(i / 6) * 1.4);
      if (a < 22) y += round(20 * sq((22 - a) / 22));
      rect(x, y, 1, H - y, 1);
      if (rand() < 0.14 && a > 24)
        pine(x, y + 1, ii(7, 32) * min(1, a / 80), 1);
    }
  }
  bank(1);
  bank(-1);
  for (let [x, y, h] of [
    [35, 144, 92],
    [73, 157, 76],
    [95, 161, 49],
    [107, 161, 77],
    [124, 169, 45],
    [138, 170, 79],
    [160, 170, 50],
    [179, 172, 39],
    [202, 178, 25],
    [454, 172, 31],
    [476, 168, 41],
    [496, 170, 74],
    [513, 161, 50],
    [546, 157, 91],
    [566, 154, 46],
    [602, 147, 65],
  ])
    pine(x, y, h, 2);
  function hut(x, y) {
    rect(x, y - 11, 24, 11, 3);
    rect(x + 3, y - 20, 3, 10, 3);
    for (let j = 0; j < 9; j++) rect(x - 3 + j, y - 10 - j, 30 - j * 2, 2, 4);
    line(x - 3, y - 11, x + 6, y - 20, 111);
    line(x + 6, y - 20, x + 19, y - 20, 100);
    line(x + 8, y - 20, x + 15, y - 11, 37);
    rect(x + 4, y - 8, 4, 4, 208);
    rect(x + 14, y - 8, 6, 4, 190);
    rect(x + 16, y - 8, 1, 4, 14);
  }
  if (!lost) {
    hut(417, 173);
    for (let i = 0; i < 8; i++) {
      const y = 163 - i * 10,
        w = round((y - 80) * 0.115),
        u = max(1, w - 1);
      for (let s of [-1, 1]) {
        line(452 + s * w, y, 452 + s * u, y - 10, 4);
        line(452 + s * w, y, 452 - s * u, y - 10, 11);
      }
      rect(451 - w, y, w * 2 + 3, 1, 3);
    }
    rect(451, 67, 2, 17, 1);
    rect(448, 77, 8, 2, 1);
    rect(451, 66, 2, 2, 255);
    line(451, 92, 417, 152, 18);
    line(453, 92, 492, 152, 18);
  } else {
    // Wooden landing beside the water.
    for (let x of [225, 245, 266, 280]) rect(x, 176, 2, 13, 1);
    rect(220, 175, 64, 3, 0);
    rect(247, 175, 37, 1, 70);
    for (let x of [244, 278]) rect(x, 169, 3, 10, 1);
  }
  for (let x = 0; x < W; x++)
    for (let y = 0; y < H; y++) {
      let f = clamp(min(x, 639 - x) / 125),
        b = clamp((214 - y) / 30);
      dot(x, y, at(x, y) * (f * f * (3 - 2 * f)) * b);
    }
  const raw = await sharp(buf, { raw: { width: W, height: H, channels: 1 } })
    .png({ compressionLevel: 9, palette: true, colours: 64, dither: 0 })
    .toBuffer();
  return raw.toString("base64");
};
