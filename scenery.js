// A small, deterministic pixel landscape. Draw once, then scale with nearest neighbour.
function landscape(canvas, seed = 1) {
  const ctx = canvas.getContext('2d');
  const w = (canvas.width = 640),
    h = (canvas.height = 158);
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rand = (n) => Math.floor(random() * n);
  function box(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  }
  function disc(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      const d = Math.round(Math.sqrt(r * r - i * i));
      box(x - d, y + i, d * 2 + 1, 1, c);
    }
  }
  function grad(y, len, colors) {
    const g = ctx.createLinearGradient(0, y, 0, y + len);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    box(0, y, w, len, g);
  }
  grad(0, 110, ['#142d56', '#28538e', '#4a85c3', '#92c9ef', '#ffdbb7']);
  for (let i = 0; i < 245; i++) {
    const x = rand(640),
      y = rand(80);
    box(x, y, 1, 1, '#d6eeff99');
    if (i % 21 === 0) {
      box(x - 1, y, 3, 1, '#c5edff');
      box(x, y - 2, 1, 5, '#c5edff');
    }
  }
  for (const [x, y] of [
    [361, 25],
    [389, 34],
    [585, 16],
    [268, 49],
  ]) {
    for (let i = 0; i < 32; i++)
      box(x + i, y - Math.floor(i / 3), 2, 1, `rgba(209,241,255,${(32 - i) / 40})`);
    box(x - 1, y, 3, 1, '#fff');
  }
  const mx = 459,
    my = 51;
  for (let i = 8; i > 0; i--) disc(mx, my, 22 + i * i, '#abdbff0b');
  disc(mx, my, 22, '#e7f7ff');
  disc(mx, my, 21, '#fffce3');
  for (let i = 0; i < 17; i++) {
    const t = random() * 6.28,
      r = rand(19);
    disc(mx + Math.cos(t) * r, my + Math.sin(t) * r, 1 + rand(3), '#ffeccb77');
  }
  function cloud(cx, cy, size) {
    const parts = [];
    for (let i = 0; i < size; i++) {
      const dx = rand(size * 4) - size * 2;
      const r = 2 + rand(size * 0.45) * (1 - Math.abs(dx) / (size * 2));
      parts.push([cx + dx, cy - r - rand(size * 0.17), Math.round(r)]);
    }
    for (const [ox, oy, col] of [
      [-1, -2, '#b7dff7'],
      [0, -1, '#85b5e0'],
      [2, 1, '#6497cc'],
      [3, 4, '#5284bb'],
    ]) {
      for (const [x, y, r] of parts) {
        disc(x + ox, y + oy, r, col);
        box(x + ox - r, y + oy, r * 2, Math.max(1, cy - y), col);
      }
    }
    for (let i = 0; i < 26; i++)
      box(cx + rand(size * 5) - size * 2.5, cy + rand(8) - 2, 1 + rand(23), 1, '#90bde6');
  }
  cloud(613, 56, 35);
  cloud(321, 68, 32);
  cloud(386, 79, 18);
  cloud(514, 73, 17);
  cloud(577, 82, 24);
  for (let i = 0; i < 120; i++) box(rand(640), 62 + rand(41), 2 + rand(38), 1, '#f9f8ed40');
  for (const [x, y] of [
    [397, 50],
    [409, 56],
    [416, 47],
    [481, 68],
    [486, 65],
  ]) {
    box(x, y, 2, 1, '#162c4c');
    box(x + 2, y + 1, 1, 1, '#162c4c');
    box(x + 3, y, 2, 1, '#162c4c');
  }
  for (let k = 0; k < 3; k++) {
    let noise = 0;
    for (let x = 0; x < w; x++) {
      noise = noise * 0.94 + random() * 2 - 1;
      let y =
        91 +
        6 * k +
        Math.sin(x / 13 + k * 6.6) * 3 +
        Math.sin(x / 32 + 2 * k) * 5 +
        noise +
        Math.cos(x / 6) * 2;
      box(x, y, 1, 110 - y, ['#7299c4', '#547fac', '#3c6493'][k]);
    }
  }
  grad(107, 51, ['#a1d3f3', '#5895cb', '#3569a5', '#214878', '#152f54']);
  for (let i = 0; i < 1600; i++) {
    const x = rand(w),
      y = rand(51);
    box(x, 107 + y, rand(13) + 1, 1, random() < 0.5 ? '#13355b29' : '#a0ddff42');
    if (i % 6 === 0)
      box(mx + (random() - 0.6) * (36 + y), 107 + y, 1 + rand(13), 1, `rgba(255,247,212,${0.8 - y / 68})`);
  }
  function pine(x, y, s, c) {
    box(x, y - s, 1, s, c);
    for (let i = 2; i < s * 0.88; i++) {
      const a = Math.floor(i * 0.23 * (0.5 + random() * 0.7));
      box(x - a, y - s + i, 1 + a * 2, 1, c);
    }
  }
  function island(left, right, y, peak, base, color, trees) {
    let a = 0;
    for (let x = left; x < right; x++) {
      a = a * 0.89 + random() * 2 - 1;
      const t = (x - left) / (right - left),
        edge = Math.sin(t * Math.PI),
        top = y - Math.max(0, peak * edge + a);
      box(x, top, 1, base - top, color);
      if (random() < 0.22) box(x, top + 1, rand(3), rand(7), '#6b9bbb44');
      if (trees && random() < 0.32) pine(x, top + 1, Math.round((5 + rand(trees)) * edge), color);
    }
  }
  island(254, 402, 113, 22, 114, '#234774', 12);
  island(558, 700, 115, 36, 115, '#203e69', 20);
  island(482, 605, 119, 26, 119, '#172f51', 11);
  // Lighthouse: alternating blue shadow and moonlit masonry, lantern room and gallery.
  const bx = 537;
  for (let j = 0; j < 37; j++) {
    const r = 5 + Math.floor(j / 11);
    box(bx - r, 55 + j, 2 * r, 1, '#132949');
    box(bx - r + 1, 55 + j, r, 1, '#89b0d3');
    box(bx - r + 1, 55 + j, 2, 1, '#e5f3f8');
    if (j % 17 < 6) {
      box(bx - r + 1, 55 + j, r, 1, '#b95849');
      box(bx - r + 1, 55 + j, 2, 1, '#f99969');
    }
    if (j % 11 < 3) box(bx - 2, 55 + j, 1, 1, '#172b4d');
  }
  for (let j = 0; j < 9; j++) box(bx - j, 36 + j, 2 * j + 1, 1, '#0b203f');
  box(bx, 29, 1, 9, '#101e36');
  box(bx, 30, 6, 3, '#ff9068');
  box(bx + 4, 31, 4, 2, '#ff9068');
  box(bx - 6, 45, 13, 10, '#0e213c');
  box(bx - 5, 45, 11, 6, '#ffb756');
  box(bx - 3, 45, 5, 6, '#fff8d0');
  box(bx + 2, 45, 1, 6, '#553e3a');
  box(bx - 10, 51, 21, 3, '#11213e');
  box(bx - 10, 48, 21, 1, '#11213e');
  for (let i = -10; i <= 10; i += 4) box(bx + i, 49, 1, 2, '#11213e');
  for (let i = 0; i < 12; i++) disc(bx - 2, 47, 3 + i, '#ffcb640b');
  for (let i = 0; i < 90; i++) {
    let r = Math.floor(i / 9);
    box(bx - 6 - i, 46 - r, 1, 3 + 2 * r, `rgba(255,239,171,${0.42 - i / 215})`);
  }
  function cabin(x, y) {
    box(x, y, 15, 8, '#10213e');
    box(x, y, 5, 8, '#6789a9');
    for (let i = 0; i < 6; i++) {
      box(x + 2 - i, y - 6 + i, 11 + i * 2, 1, '#0e223d');
      box(x + 2 - i, y - 6 + i, 2, 1, '#ec8157');
    }
    for (let i = 0; i < 3; i++) box(x + 2 + i * 5, y + 2, 2, 3, '#ffd071');
  }
  cabin(517, 91);
  cabin(545, 90);
  cabin(562, 99);
  for (let i = 0; i < 43; i++) box(503 + rand(75), 120 + rand(8), rand(10) + 1, 1, '#91b9d37a');
  island(206, 372, 137, 21, 137, '#122946', 24);
  island(508, 692, 161, 37, 162, '#0c203a', 41);
  island(266, 413, 160, 21, 162, '#0c203a', 18);
  for (const x of [613, 597, 629, 635, 320, 346]) pine(x, 150, 40 + rand(36), '#091b32');
  for (let i = 0; i < 74; i++) {
    let x = rand(w);
    if (x < 360 || x > 558) box(x, 132 + rand(26), 2, 1, '#a4cee296');
  }
  // A little sail in the bay.
  box(415, 118, 14, 2, '#142942');
  box(417, 120, 10, 1, '#142942');
  box(421, 105, 1, 13, '#122842');
  for (let i = 0; i < 11; i++) {
    box(420 - Math.floor(i / 2), 106 + i, 1 + Math.floor(i / 2), 1, '#ffefd9');
    box(423, 108 + i, Math.floor(i * 0.5), 1, '#d3e7fa');
  }
}

// Original cover art for entries without a screenshot or while the remote source is unavailable.
const artCache = new Map();
function poster(game) {
  if (artCache.has(game.id)) return artCache.get(game.id);
  let seed = Array.from(game.id + game.title).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483647, 1);
  const r = (n) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d');
  c.width = 160;
  c.height = 90;
  const fill = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const dot = (x, y, r, col) => {
    for (let j = -r; j <= r; j++) {
      const d = Math.round(Math.sqrt(r * r - j * j));
      fill(x - d, y + j, 2 * d + 1, 1, col);
    }
  };
  const tone = r(360),
    hsl = (s, l, shift = 0) => `hsl(${tone + shift} ${s}% ${l}%)`;
  const sky = ctx.createLinearGradient(0, 0, 0, 69);
  sky.addColorStop(0, hsl(47, 18));
  sky.addColorStop(0.6, hsl(55, 53, 30));
  sky.addColorStop(1, hsl(88, 78, 80));
  fill(0, 0, 160, 90, sky);
  for (let i = 0; i < 85; i++) fill(r(160), r(57), 1, 1, '#fff9');
  const mx = 40 + r(87),
    my = 26 + r(21),
    radius = 8 + r(11);
  for (let i = 4; i > 0; i--) dot(mx, my, radius + i * i, '#fffbdd0c');
  dot(mx, my, radius, '#fff6ce');
  const type = /竞速|赛车|驾驶/.test(game.tags) ? 0 : /模拟|村庄|冒险|RPG/.test(game.tags) ? 1 : r(4);
  const fg = hsl(44, 15);
  for (let z = 0; z < 3; z++) {
    const color = hsl(37, 47 - z * 13, 20 - z * 10);
    let y = 0,
      offset = r(60);
    for (let x = 0; x < 160; x++) {
      y = y * 0.92 + r(3) - 1;
      const top = 50 + z * 9 + Math.sin(x / 12 + offset) * 6 + Math.cos(x / 25 + offset) * 4 + y;
      fill(x, top, 1, 90 - top, color);
      if (type === 0 && z === 1 && r(6) === 1) {
        const height = 13 + r(22);
        fill(x, top - height, 8, height + 12, color);
        for (let j = 0; j < 8; j++) fill(x + r(6), top - r(height) + 2, 1, 1, '#ffe6bc');
      }
      if (type > 0 && z === 2 && r(4) === 0) {
        let s = r(15) + 3;
        for (let j = 0; j < s; j++)
          fill(x - Math.floor(j / 5), top - s + j, Math.floor(j / 5) * 2 + 1, 1, color);
      }
    }
  }
  if (type === 0) {
    fill(0, 65, 160, 25, fg);
    for (let j = 0; j < 25; j++)
      for (let k = -2; k <= 2; k++)
        if (k || j % 10 < 6) fill(80 + k * (5 + j * 2), 65 + j, 1 + j * 0.1, 1, '#fff2ba');
    fill(64, 70, 32, 9, '#0b1628');
    fill(68, 66, 24, 5, '#121b30');
    fill(70, 67, 19, 3, '#809eb9');
    fill(64, 71, 32, 2, '#ef514c');
    fill(66, 71, 6, 2, '#ffbaa6');
    fill(88, 71, 6, 2, '#ffbaa6');
  } else if (type === 1) {
    const x = mx > 80 ? 49 : 107;
    for (const [dx, t] of [
      [0, 41],
      [24, 45],
      [11, 32],
    ]) {
      fill(x + dx, t, 10, 48, fg);
      for (let j = 0; j < 10; j++) fill(x + dx + 5 - j * 0.7, t - 10 + j, j * 1.5, 1, fg);
      for (let j = 0; j < 3; j++) fill(x + dx + 3, t + 4 + j * 7, 2, 3, '#ffcc75');
    }
    fill(x, 57, 34, 24, fg);
    fill(0, 81, 160, 9, fg);
  } else if (type === 2) {
    for (let j = 0; j < 27; j++) {
      fill(78 + j, 18 + j, 4, 2, fg);
      fill(78 - j, 18 + j, 4, 2, fg);
      fill(78 + j, 72 - j, 4, 2, fg);
      fill(78 - j, 72 - j, 4, 2, fg);
    }
    for (let j = 0; j < 12; j++) {
      fill(80 - j * 0.55, 32 + j, 1 + j, 1, '#e6fbff');
      fill(80 - j * 0.55, 55 - j, 1 + j, 1, '#acdefe');
    }
  } else {
    for (let j = 0; j < 18; j++) {
      fill(22 + j * 7, 42 + Math.sin(j) * 7, 3, 1, fg);
      fill(25 + j * 7, 41 + Math.sin(j) * 7, 1, 1, fg);
    }
    for (let j = 0; j < 28; j++) fill(0, 62 + j, 160, 1, hsl(43, 48 - j));
    for (let i = 0; i < 120; i++) fill(mx - 12 + r(26), 64 + r(26), 2 + r(9), 1, '#fff5c991');
  }
  const src = c.toDataURL();
  artCache.set(game.id, src);
  return src;
}
