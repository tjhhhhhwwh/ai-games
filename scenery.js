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

// Stable artwork per entry; no image requests.
const artCache = new Map();
function poster(game, curated) {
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
  // Pick an illustration from the entry's subject, not the availability of external media.
  const subject = [game.title, ...game.tags].join(' ');
  const themes = [
    [/水墨|山水|国风|古风|修仙|寺庙|江湖|山河/, 'ink'],
    [/糖果|甜点|冰淇淋/, 'candy'],
    [/村庄|小镇|小城|建造|农场|花园|田园|种田|森林|木屋/, 'valley'],
    [/大教堂|哥特|古堡|地牢|城堡|魂系|骑士|魔法/, 'abbey'],
    [/赛车|竞速|汽车|驾驶|公路|漂移|越野/, 'race'],
    [/潜艇|深海|海底|鱼|水族|水下|泳池|水母/, 'reef'],
    [/行星|星空|星球|太空|宇宙|星际|银河|月球|黑洞|飞船|火星/, 'orbit'],
    [/猫|狐|狗|狼|小熊|小兔|小鸭|宠物/, 'paws'],
    [/城市|都市|赛博|街头|夜景|机器人|废墟|射击|枪战|丧尸|机甲/, 'skyline'],
    [/飞行|飞越|飞机|山谷|滑翔|飞翔|风景|自然|日落|风吹/, 'peaks'],
    [/卡牌|棋|卡组|扑克|桌游|拼图|解谜|找规律/, 'cards'],
  ];
  const scene = themes.find(([pattern]) => pattern.test(subject))?.[1];
  const grad = (y, height, ...colors) => {
    const g = ctx.createLinearGradient(0, y, 0, y + height);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    fill(0, y, 160, height, g);
  };
  function ridge(base, amp, color) {
    let n = 0,
      k = r(33);
    for (let x = 0; x < 160; x++) {
      n = n * 0.84 + r(3) - 1;
      let y = base + Math.sin((x + k) / 12) * amp + Math.cos(x / 5) * amp * 0.3 + n;
      fill(x, y, 1, 90 - y, color);
    }
  }
  function pine(x, y, h, color) {
    fill(x, y - h, 1, h, color);
    for (let i = 1; i < h * 0.9; i++) {
      const d = Math.floor(i * (0.12 + r(11) / 100));
      fill(x - d, y - h + i, d * 2 + 1, 1, color);
    }
  }
  function finish() {
    // Give variations of a scene different palettes while keeping the curated set consistent.
    if (scene && !curated) {
      const toned = document.createElement('canvas');
      toned.width = c.width;
      toned.height = c.height;
      const out = toned.getContext('2d');
      const degrees = scene === 'valley' || scene === 'ink' ? r(85) - 50 : r(215) - 90;
      out.filter = `hue-rotate(${degrees}deg) saturate(${80 + r(42)}%)`;
      if (r(2)) out.setTransform(-1, 0, 0, 1, c.width, 0);
      out.drawImage(c, 0, 0);
      artCache.set(game.id, toned.toDataURL());
    } else artCache.set(game.id, c.toDataURL());
    return artCache.get(game.id);
  }
  const x0 = 85 + r(20);
  if (scene === 'valley') {
    grad(0, 90, '#74bade', '#ffecb2', '#89cf91');
    dot(112, 24, 13, '#fff6c7');
    for (let i = 0; i < 30; i++) fill(r(160), r(35), r(18) + 1, 1, '#fff7dcaa');
    ridge(34, 6, '#75aaa1');
    ridge(43, 6, '#438478');
    for (let i = 0; i < 58; i++) pine(r(160), 50 + r(8), 9 + r(14), '#2a6059');
    ridge(55, 6, '#779d53');
    ridge(65, 4, '#93bf57');
    for (let j = 0; j < 450; j++)
      fill(r(160), 56 + r(34), 1 + r(3), 1, ['#598e46', '#f4d57d', '#cbe275'][r(3)]);
    for (let j = 0; j < 34; j++) {
      const x = 50 + Math.sin(j / 8) * 18;
      fill(x - j * 0.45, 56 + j, j + 2, 1, '#50adbc');
      fill(x - j * 0.45, 56 + j, 2, 1, '#f5ecaa');
      fill(x + r(j + 1) - j * 0.45, 56 + j, r(6), 1, '#bae8db');
    }
    for (let i = 0; i < 10; i++)
      fill(51 + i * 3, 70 + Math.cos(i * 0.65) * 2, 3, 4, i % 2 ? '#b9834d' : '#895738');
    function hut(x, y, s) {
      fill(x - s, y - s, s * 2, s, '#f4cf89');
      fill(x, y - s, s, s, '#b07447');
      fill(x - s * 0.7, y - s * 1.5, 3, s, '#794434');
      for (let j = 0; j < s; j++) {
        fill(x - j - 2, y - 2 * s + j, j + 3, 1, '#f58244');
        fill(x + 1, y - 2 * s + j, j + 2, 1, '#b8422e');
        if (j % 3 === 0) fill(x - j - 1, y - 2 * s + j, j + 2, 1, '#ffb75d');
      }
      fill(x - 2, y - s * 0.65, 4, s * 0.65, '#503539');
      fill(x - s + 2, y - s + 2, 3, 3, '#fff9b2');
      fill(x + 4, y - s + 2, 3, 3, '#ffd879');
      for (let j = 0; j < 4; j++) dot(x - s * 0.7 - j * 2, y - 1.7 * s - j * 3, 1 + j * 0.55, '#fffff590');
    }
    hut(30, 60, 8);
    hut(122, 53, 8);
    hut(79, 55, 8);
    hut(98, 65, 13);
    hut(135, 68, 9);
    for (const [x, y] of [
      [9, 69],
      [45, 66],
      [118, 70],
      [145, 57],
      [114, 56],
      [152, 82],
      [19, 84],
    ]) {
      fill(x, y - 12, 2, 13, '#683b38');
      for (let j = 0; j < 18; j++) {
        let dy = r(10);
        dot(x + r(16) - 8, y - 20 + dy, 3 + r(4), dy < 4 ? '#ffddd2' : dy < 7 ? '#ffa9a8' : '#ce6780');
      }
    }
    for (let i = 0; i < 45; i++) {
      let x = r(160);
      if (x < 25 || x > 110) dot(x, 87 + r(8), r(7) + 2, ['#427b44', '#265c40', '#508b47'][r(3)]);
    }
    for (let j = 0; j < 66; j++) fill(r(160), r(80) + 10, 2, 1, '#ffe8c4bc');
    return finish();
  }
  if (scene === 'ink') {
    grad(0, 90, '#b9cacc', '#f7e8c8', '#ece9db');
    const sun = 75 + r(31);
    dot(sun, 28, 10, '#cf654c');
    for (let k = 0; k < 4; k++) {
      for (let j = 0; j < 6; j++) {
        const xx = r(175) - 7,
          y = 16 + r(19) + k * 12,
          w = 10 + r(21),
          h = 68 - y + 5 * k;
        for (let i = -w; i < w; i++) {
          const t = y + Math.pow(Math.abs(i / w), 1.7) * h + r(3);
          fill(xx + i, t, 1, 85 - t, ['#8b9f9b', '#67807c', '#405d5a', '#254443'][k]);
          if (r(3)) fill(xx + i, t, 1, r(15), i < 0 ? '#ebf0dd3b' : '#15393944');
        }
      }
      grad(34 + k * 12, 36, '#fff8e600', '#f2ebdafa');
      for (let j = 0; j < 20; j++) fill(r(160), 45 + k * 12 + r(15), 12 + r(38), 1, '#f9efd570');
    }
    for (let j = 0; j < 5; j++) {
      let x = 53 + r(52),
        y = 25 + r(16);
      fill(x, y, 2, 1, '#20373a');
      fill(x + 2, y + 1, 1, 1, '#20373a');
      fill(x + 3, y, 2, 1, '#20373a');
    }
    for (let i = 0; i < 160; i++) {
      let h = 16 * Math.cos(i / 14) + 4 * Math.sin(i / 5) + r(5);
      if (h > 0) {
        fill(i, 90 - h, 1, h, '#203638');
        if (!r(4)) pine(i, 91 - h, 3 + r(12), '#203638');
      }
    }
    for (let i = 0; i < 3; i++) {
      const y = 62 - i * 6,
        w = 10 - i * 2;
      fill(88 - w, y, w * 2, 2, '#16292d');
      fill(88 - w, y - 1, 2, 1, '#16292d');
      fill(86 + w, y - 1, 2, 1, '#16292d');
      fill(83 + i, y + 2, 10 - i * 2, 4, '#3c4142');
      fill(86, y + 2, 3, 3, '#ffce87');
    }
    fill(88, 43, 1, 8, '#142e31');
    return finish();
  }
  if (scene === 'abbey') {
    const dark = '#17172c';
    grad(0, 90, '#111b3b', '#655283', '#fb9373');
    dot(67, 34, 18, '#ffdab1');
    for (let i = 0; i < 100; i++) fill(r(160), r(65), 1, 1, '#fff9dc91');
    ridge(59, 8, '#433456');
    for (let i = 0; i < 26; i++) pine(r(160), 77, 12 + r(28), '#30223d');
    const x = x0;
    function spire(cx, y, w) {
      fill(cx - w, y, w * 2 + 1, 74 - y, dark);
      fill(cx - w, y, 2, 74 - y, '#463147');
      for (let j = 0; j < w * 3; j++) {
        const d = Math.floor(j / 3);
        fill(cx - d, y + j - w * 3, d * 2 + 1, 1, dark);
      }
      fill(cx, y - w * 3 - 5, 1, 8, dark);
      for (let j = y + 2; j < 67; j += 9) {
        fill(cx - 2, j, 1, 5, '#f49756');
        fill(cx + 2, j, 1, 5, '#ffdb85');
      }
    }
    spire(x - 28, 51, 4);
    spire(x + 28, 51, 4);
    spire(x - 16, 33, 6);
    spire(x + 16, 33, 6);
    fill(x - 11, 40, 23, 35, dark);
    for (let i = 0; i < 14; i++) fill(x - i, 28 + i, 2 * i + 1, 1, dark);
    dot(x, 44, 8, '#c15a39');
    dot(x, 44, 6, '#ffca6e');
    dot(x, 44, 4, '#902d42');
    dot(x, 44, 2, '#ffef99');
    fill(x - 8, 44, 17, 1, dark);
    fill(x, 36, 1, 16, dark);
    dot(x, 60, 5, '#ffb24c');
    fill(x - 5, 60, 11, 13, '#ffcf7c');
    for (let j = 0; j < 20; j++) {
      fill(0, 70 + j, 160, 1, dark);
      fill(x - j - 6, 70 + j, 2 * j + 13, 1, j % 3 ? '#6b4454' : '#bb7761');
      fill(x - r(7), 70 + j, r(10), 1, '#ffd384a8');
    }
    for (let j = 0; j < 54; j++) fill(r(160), 56 + r(34), 1, 1, '#ffa55a');
    for (let j = 0; j < 18; j++) pine(r(2) ? r(43) : 135 + r(30), 91, 30 + r(53), '#0c1021');
    return finish();
  }
  if (scene === 'candy') {
    grad(0, 90, '#ae95ee', '#ffc1de', '#fff6b7');
    dot(112, 29, 15, '#fff5b1');
    for (let i = 0; i < 25; i++) dot(r(160), 36 + r(14), 5 + r(12), '#ffebf3');
    ridge(49, 4, '#db71b9');
    ridge(54, 5, '#a756b3');
    for (const x of [9, 31, 46, 116, 134, 150]) {
      let y = 27 + r(19);
      fill(x - 1, y, 3, 63 - y, '#fff9ed');
      for (let j = 12; j > 0; j -= 3) dot(x, y, j, j % 2 ? '#fff7ec' : x % 2 ? '#f34f95' : '#54d8d5');
    }
    for (let j = 0; j < 36; j++) {
      let x = 80 + Math.cos(j / 7) * 8,
        w = 14 + j * 2;
      fill(0, 54 + j, 160, 1, '#99e8da');
      fill(x - w - 6, 54 + j, w * 2 + 12, 1, j % 8 < 4 ? '#ffe99a' : '#fa6dad');
      fill(x - w, 54 + j, w * 2, 1, '#7665b8');
      if (j % 10 < 5) fill(x, 54 + j, 2, 1, 'white');
    }
    for (let j = 0; j < 10; j++) {
      let x = 58 + j * 5,
        y = 40 + Math.sin(j / 3) * 5;
      fill(x, y, 4, 4, (j + Math.floor(j / 3)) % 2 ? '#393a79' : '#fffae7');
    }
    fill(57, 39, 2, 18, 'white');
    fill(108, 39, 2, 18, 'white');
    fill(61, 71, 41, 10, '#362252');
    fill(62, 66, 39, 12, '#eb2666');
    fill(69, 58, 26, 12, '#ff7b9f');
    fill(71, 59, 22, 8, '#3a509a');
    fill(74, 60, 15, 2, '#75e6f9');
    fill(57, 65, 49, 3, '#ffe679');
    fill(61, 63, 41, 2, '#ff3c68');
    for (const x of [64, 92]) {
      fill(x, 71, 6, 3, '#fff8ae');
      dot(x + 3, 81, 3, '#ff935f');
      dot(x + 3, 80, 2, '#ffffc9');
    }
    fill(77, 73, 9, 3, '#fff5ad');
    return finish();
  }
  if (scene === 'reef' || scene === 'orbit') {
    const reef = scene === 'reef';
    grad(0, 90, ...(reef ? ['#51d4e6', '#165688', '#061932'] : ['#140d32', '#493478', '#cf678c']));
    for (let i = 0; i < 160; i++) fill(r(160), r(90), 1, 1, '#ceecffa0');
    if (reef) {
      for (let i = 0; i < 10; i++) {
        let x = r(160);
        for (let j = 0; j < 70; j++) fill(x - j * 0.5, j, 4 + j * 0.15, 1, '#87fbff16');
      }
      for (let i = 0; i < 22; i++) {
        let x = r(160),
          y = r(45) + 24;
        fill(x, y, 4, 2, '#80efef88');
        fill(x + 4, y - 1, 1, 4, '#80efef88');
      }
      dot(x0, 50, 9, '#ec8e40');
      fill(x0 - 21, 43, 23, 15, '#ffbf56');
      dot(x0 - 20, 50, 7, '#ffbf56');
      fill(x0 - 12, 38, 8, 5, '#fc904b');
      for (let i = 0; i < 3; i++) dot(x0 - 17 + i * 8, 50, 3, '#264967');
      dot(x0, 49, 6, '#8cecf7');
      for (let i = 0; i < 40; i++) fill(x0 + 7 + i, 51 - i * 0.25, 1, 2 + i * 0.5, '#f4ffae47');
      ridge(79, 6, '#082039');
      for (let i = 0; i < 90; i++) fill(r(160), 74 + r(17), 1, 9, '#13606c');
    } else {
      dot(x0, 42, 24, '#874478');
      dot(x0 - 3, 40, 21, '#d57792');
      dot(x0 - 7, 37, 17, '#ffac86');
      for (let i = -40; i <= 40; i++)
        if (Math.abs(i) > 23 || i < 7) fill(x0 + i, 47 - i * 0.36, 1, 4, '#ffdfac');
      dot(34, 53, 7, '#96abef');
      dot(36, 53, 6, '#505184');
      ridge(77, 8, '#180f32');
    }
    return finish();
  }
  if (scene === 'peaks' || scene === 'skyline' || scene === 'cards' || scene === 'paws') {
    const night = scene === 'skyline';
    grad(0, 90, ...(night ? ['#0a2049', '#774782', '#f582a8'] : ['#277eac', '#faac80', '#ffd67b']));
    dot(87, 34, 16, '#ffe8bd');
    for (let i = 0; i < 45; i++) fill(r(160), r(44), 1 + r(12), 1, '#fbe2f135');
    ridge(50, 10, night ? '#594e80' : '#88779c');
    ridge(62, 10, night ? '#262649' : '#455a79');
    ridge(73, 7, '#1c324c');
    if (night) {
      for (let k = 0; k < 3; k++)
        for (let x = 0; x < 160; x += 8 + r(9)) {
          let y = 24 + r(34) + k * 9;
          fill(x, y, 14, 90 - y, ['#413266', '#1e2244', '#0d1531'][k]);
          fill(x + 4, y - 7, 1, 8, '#1c2042');
          for (let j = 0; j < 24; j++)
            fill(
              x + 2 + r(4) * 3,
              y + 2 + r(16) * 3,
              2,
              1,
              ['#eb70ae', '#94e8ff', '#e69d70', '#111127'][r(4)],
            );
        }
      for (let i = 0; i < 40; i++) fill(r(160), r(88), 1, 4, '#8ecff340');
    } else if (scene === 'paws') {
      const fur = ['#d47336', '#493550', '#bd9873', '#485063'][r(4)];
      dot(x0, 68, 23, fur);
      dot(x0, 48, 19, fur);
      for (let j = 0; j < 18; j++) {
        fill(x0 - 17, 19 + j, 1 + j * 0.85, 1, fur);
        fill(x0 + 17 - j * 0.85, 19 + j, 1 + j * 0.85, 1, fur);
      }
      for (const x of [x0 - 8, x0 + 8]) {
        dot(x, 48, 4, '#ffe69f');
        dot(x, 48, 3, '#1c1427');
        fill(x - 1, 46, 2, 2, '#fff');
      }
      fill(x0 - 2, 53, 5, 2, '#ffc6bc');
      fill(x0 - 17, 65, 35, 4, '#de3d41');
      dot(x0, 70, 3, '#ffcb60');
    } else if (scene === 'cards') {
      for (let i = 0; i < 3; i++) {
        let x = 47 + i * 25,
          y = i === 1 ? 23 : 32;
        fill(x, y, 28, 41, '#332144');
        fill(x + 2, y + 2, 24, 37, '#ffe9c7');
        let ink = ['#477893', '#cf4348', '#328461'][i];
        for (let j = 0; j < 8; j++) {
          fill(x + 14 - j, y + 12 + j, 1 + j * 2, 1, ink);
          fill(x + 14 - j, y + 26 - j, 1 + j * 2, 1, ink);
        }
        fill(x + 4, y + 5, 3, 4, ink);
        fill(x + 21, y + 32, 3, 4, ink);
      }
    } else {
      for (let i = 0; i < 40; i++) pine(r(160), 89 + r(9), 11 + r(28), '#13283a');
      for (let j = 0; j < 24; j++) fill(x0 - j, 26 + j * 0.4, 2 * j + 1, 1, j < 7 ? '#fff9e2' : '#ce4930');
      fill(x0, 32, 1, 14, '#172c49');
      dot(x0, 46, 2, '#152438');
    }
    return finish();
  }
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
  const type = scene === 'race' ? 0 : /模拟|冒险|RPG/.test(subject) ? 1 : 1 + r(3);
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
  return finish();
}
