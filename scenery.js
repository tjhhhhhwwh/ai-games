'use strict';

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
    [/泳池|游泳馆/, 'pool'],
    [/滑雪|雪山|滑板滑雪/, 'snow'],
    [/狼|小狗|柴犬/, 'wolf'],
    [/武侠|水墨|山水|国风|古风|修仙|寺庙|江湖|山河/, 'ink'],
    [/食谱|糖果|甜点|冰淇淋/, 'candy'],
    [/村庄|小镇|小城|建造|农场|花园|田园|种田|森林|木屋/, 'valley'],
    [/大教堂|哥特|古堡|地牢|城堡|魂系|骑士|魔法/, 'abbey'],
    [/赛车|保时捷|跑车|竞速|汽车|驾驶|公路|漂移|越野/, 'race'],
    [/潜艇|深海|海底|鱼|水族|水下|水母/, 'reef'],
    [/行星|星空|星球|太空|宇宙|星际|银河|月球|黑洞|飞船|火星/, 'orbit'],
    [/猫|狐|狗|小熊|小兔|小鸭|宠物/, 'paws'],
    [/城市|都市|赛博|街头|夜景|机器人|废墟|射击|枪战|丧尸|机甲/, 'skyline'],
    [/飞行|飞越|飞机|山谷|滑翔|飞翔|风景|自然|日落|风吹/, 'peaks'],
    [/卡牌|棋|卡组|扑克|桌游|拼图|解谜|找规律/, 'cards'],
  ];
  const themeFor = (text) => themes.find(([pattern]) => pattern.test(text))?.[1];
  const scene = themeFor(game.title) || themeFor(subject);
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
    if (scene && !curated && !['paws', 'wolf', 'pool', 'snow'].includes(scene)) {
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
  if (game.engine) {
    const lights = game.engine === 'lights',
      pairs = game.engine === 'pairs';
    grad(
      0,
      90,
      ...(lights
        ? ['#1c2449', '#af5478', '#ff996b']
        : pairs
          ? ['#35c6da', '#194986', '#101e47']
          : ['#251547', '#474e9d', '#ff92ad']),
    );
    for (let i = 0; i < 130; i++) fill(r(160), r(90), 1, 1, '#d7f7ffab');
    if (lights) {
      dot(121, 34, 14, '#ffdfad');
      ridge(53, 10, '#632c54');
      ridge(58, 7, '#322145');
      grad(60, 30, '#954374', '#281d48');
      for (let i = 0; i < 100; i++) fill(r(160), 60 + r(30), 1 + r(11), 1, '#ffc77d78');
      for (let x = 0; x < 3; x++)
        for (let y = 0; y < 3; y++) {
          const u = 59 + x * 21,
            v = 20 + y * 20,
            on = x === 1 || y === 1;
          if (on) dot(u + 8, v + 8, 13, '#ffb23633');
          fill(u, v, 17, 18, '#351e42');
          fill(u + 1, v + 1, 15, 14, on ? '#ffc061' : '#49335f');
          if (on) {
            dot(u + 8, v + 7, 3, '#fff8bb');
            fill(u + 8, v + 2, 1, 11, 'white');
            fill(u + 3, v + 7, 11, 1, 'white');
          }
        }
    } else if (pairs) {
      for (let x = 0; x < 160; x += 12) {
        for (let y = 0; y < 67; y++) fill(x - y * 0.43, y, 4, 1, '#dfffff18');
      }
      ridge(82, 12, '#0b1c3b');
      for (let j = 0; j < 3; j++) {
        const x = 29 + j * 36,
          y = j === 1 ? 16 : 26;
        fill(x, y + 3, 30, 41, '#09223f');
        fill(x, y, 30, 40, '#bcf6ff');
        fill(x + 2, y + 2, 26, 36, j === 1 ? '#286599' : '#24b6b6');
        if (j === 1) {
          for (let i = 0; i < 24; i += 4)
            for (let k = 0; k < 34; k += 4) fill(x + 4 + i, y + 4 + k, 2, 2, '#4baad6');
        } else {
          dot(x + 15, y + 19, 8, '#fff3b5');
          dot(x + 18, y + 16, 7, '#24b6b6');
        }
      }
    } else {
      dot(126, 31, 13, '#ffcca1');
      dot(129, 28, 12, '#705690');
      ridge(73, 13, '#282850');
      ridge(84, 11, '#141936');
      let x = 31,
        y = 56;
      for (const [u, v] of [
        [31, 56],
        [52, 56],
        [52, 26],
        [84, 26],
        [84, 60],
        [109, 60],
        [109, 43],
      ]) {
        fill(Math.min(x, u), Math.min(y, v), Math.abs(u - x) + 2, Math.abs(v - y) + 2, '#8afaf4');
        x = u;
        y = v;
        dot(x, y, 8, '#93ffff33');
        dot(x, y, 4, '#70ffdf');
        dot(x, y, 2, '#f9ffff');
      }
      fill(108, 34, 3, 19, '#fff4ad');
      fill(100, 42, 19, 3, '#fff4ad');
    }
    artCache.set(game.id, c.toDataURL());
    return artCache.get(game.id);
  }
  if (scene === 'pool') {
    // Late sun through the tall windows of an indoor pool.
    grad(0, 55, '#44334d', '#fd9864', '#ffe9ac');
    for (let i = 0; i < 9; i++) dot(r(160), 46, 4 + r(10), '#ba6670');
    dot(x0, 32, 10, '#fff4ac');
    for (let x = 0; x < 160; x += 15) {
      fill(x, 0, 3, 53, '#302942');
      fill(x + 3, 0, 1, 53, '#d67856');
    }
    for (let y = 8; y < 52; y += 14) fill(0, y, 160, 1, '#503346');
    for (let i = 0; i < 28; i++) fill(i, 0, 1, 48 - i * 1.6, '#23253e');
    fill(0, 52, 160, 4, '#ffbe7c');
    grad(56, 34, '#28afbd', '#176a91', '#14264c');
    for (let y = 56; y < 90; y++) {
      const width = (y - 56) * 0.8;
      fill(0, y, 39 - width, 1, '#513752');
      fill(121 + width, y, 40, 1, '#513752');
      for (let x = 39; x <= 121; x += 41) fill(x + ((x - 80) * width) / 41, y, 2, 1, '#f1ba87');
      for (let j = 0; j < 7; j++) fill(x0 - 10 + r(22), y, 2 + r(8), 1, '#ffdd9480');
    }
    for (let j = 0; j < 115; j++) fill(r(160), 56 + r(34), 2 + r(6), 1, '#aeefff5e');
    for (let x of [39, 48]) {
      fill(x, 47, 2, 15, '#183749');
      fill(x, 46, 6, 2, '#e7e9d7');
      fill(x + 5, 47, 1, 8, '#ffe9bf');
    }
    return finish();
  }
  if (scene === 'snow') {
    grad(0, 90, '#237bad', '#a0dcfd', '#eefaff');
    dot(41 + r(24), 25, 12, '#fff7cd');
    for (let j = 0; j < 3; j++) {
      const cx = 22 + 53 * j;
      for (let i = 0; i < 48; i++) {
        let y = 18 + i + Math.abs(1 - j) * 9;
        fill(cx - i, y, i * 2 + 1, 1, '#7393c5');
        fill(cx - i, y, i + 1 + r(5), 1, '#edfaff');
      }
    }
    for (let x = 0; x < 160; x++) fill(x, 53 + 14 * Math.sin(x / 50), 1, 45, '#d9efff');
    for (let i = 0; i < 33; i++) pine(r(42), 59 + r(15), 10 + r(31), '#123758', '#f1fcff');
    for (let i = 0; i < 40; i++) fill(r(160), 69 + r(22), 2 + r(9), 1, '#8ec2e4');
    for (let i = 0; i < 21; i++) {
      fill(x0 - 11 + i, 69 - i * 0.6, 3, 2, '#202743');
      fill(x0 - 18 + i, 60 - i * 0.45, 1, 1, '#374975');
    }
    fill(x0 - 6, 56, 8, 9, '#183462');
    fill(x0 - 8, 49, 12, 10, '#f1421d');
    fill(x0 - 5, 46, 11, 7, '#ff7022');
    dot(x0 + 4, 43, 5, '#102349');
    fill(x0 + 4, 42, 6, 2, '#ffd972');
    for (let i = 0; i < 55; i++) fill(x0 - 12 - r(20), 64 + r(11), 2, 2, '#fff');
    return finish();
  }
  if (scene === 'wolf') {
    grad(0, 90, '#101738', '#346198', '#b3e4eb');
    dot(x0, 31, 19, '#ebfbff');
    ridge(52, 16, '#344973');
    ridge(68, 10, '#1e3657');
    for (let i = 0; i < 55; i++) pine(r(160), 87, 15 + r(38), '#0b1a30');
    const x = x0 - 9;
    for (let i = 0; i < 31; i++) {
      fill(x - 8 - i, 65 + i * 0.38, i + 17, 2, '#101728');
      fill(x - i * 0.27, 40 + i, 9 + i * 0.55, 2, '#101728');
    }
    dot(x + 5, 42, 8, '#101728');
    for (let i = 0; i < 10; i++) {
      fill(x + 7 - i, 28 + i, i, 2, '#101728');
      fill(x - 8 + i, 33 + i * 0.7, 5, 6, '#101728');
    }
    fill(x, 38, 2, 1, '#c6ffff');
    fill(0, 77, 160, 13, '#101728');
    return finish();
  }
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
      const fur = /橘猫/.test(subject) ? '#ee8c39' : ['#d47336', '#493550', '#bd9873', '#485063'][r(4)];
      grad(57, 33, '#76bcca', '#226294');
      for (let i = 0; i < 70; i++) fill(r(160), 57 + r(22), 2 + r(9), 1, '#ffebb890');
      fill(0, 75, 160, 15, '#895048');
      fill(0, 75, 160, 2, '#f1b567');
      for (let x = 0; x < 160; x += 15) fill(x, 75, 1, 15, '#522f37');
      dot(x0, 68, 23, fur);
      dot(x0, 48, 19, fur);
      for (let j = 0; j < 18; j++) {
        fill(x0 - 17, 19 + j, 1 + j * 0.85, 1, fur);
        fill(x0 + 17 - j * 0.85, 19 + j, 1 + j * 0.85, 1, fur);
      }
      dot(x0, 75, 14, '#ffe7be');
      for (const x of [x0 - 6, x0, x0 + 6]) fill(x - 1, 32, 3, 6, '#73412499');
      for (const x of [x0 - 4, x0 + 4]) dot(x, 56, 5, '#ffebc9');
      for (const sign of [-1, 1])
        for (let j = 0; j < 11; j++) {
          fill(x0 + sign * (13 + j), 53 - j * 0.25, 1, 1, '#fff1d8');
          fill(x0 + sign * (13 + j), 55 + j * 0.24, 1, 1, '#fff1d8');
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
