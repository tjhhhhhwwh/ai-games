'use strict';
const artLabel = (g) => (g.preview ? '作品预览' : '主题海报');
const gallery = new Map();
function poster(g) {
  if (g.launch) return `./arcade/posters/${g.id}.svg`;
  if (g.preview) return `./art/preview/${g.id}.webp${g.engine?'?v=21':''}`;
  return titlePoster(g);
}
function titlePoster(g) {
  if (!gallery.has(g.id)) {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 360;
    paintWorld(canvas, [g.title, ...g.tags].join(' '), g.id);
    const ctx = canvas.getContext('2d');
    const title = g.title.split('（')[0] || g.title;
    const shade = ctx.createLinearGradient(0, 0, 640, 200);
    shade.addColorStop(0, '#041429dc');
    shade.addColorStop(0.56, '#0a12267d');
    shade.addColorStop(1, '#0a12261a');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 720, 360);
    ctx.shadowColor = '#071322b0';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#e5f6ff';
    ctx.font = 'bold 20px system-ui';
    ctx.fillText(g.tags.slice(0, 3).join('   /   '), 50, 117, 570);
    ctx.font = '900 54px system-ui';
    ctx.fillStyle = '#fff';
    ctx.fillText(title, 48, 190, 617);
    ctx.fillStyle = '#ace9ff';
    ctx.fillRect(50, 220, 64, 4);
    gallery.set(g.id, canvas.toDataURL('image/jpeg', 0.83));
  }
  return gallery.get(g.id);
}
// Layered landscape illustrations. A stable seed keeps each composition consistent across views.
function paintWorld(canvas, subject, key) {
  let seed = Array.from(key).reduce((n, c) => (n * 31 + c.codePointAt(0)) % 2147483647, 1);
  const r = (max = 1) => ((seed = (seed * 16807) % 2147483647) / 2147483647) * max,
    c = canvas.getContext('2d');
  const kind =
    [
      [/RPG|魔法|地下城|骑士|勇者|灵魂|城堡|暗黑|地牢/, 'keep'],
      [/漂移|摩托|拉力|跑道|赛道|赛车|驾驶|竞速|汽车|跑车|公路/, 'track'],
      [/海底|水下|潜艇|深海|水族|鱼/, 'sea'],
      [/行星|太空|宇宙|星球|恒星|星际|飞船|银河|月球|火星/, 'space'],
      [/解谜|卡牌|棋|拼图|方块|桌游|扑克|逻辑/, 'tiles'],
      [/赛博|都市|车站|建筑|开放世界|城市|射击|街|夜景|机器人|枪|机甲/, 'city'],
      [/山水|水墨|古风|武侠|江湖|修仙/, 'ink'],
      [/飞行|飞机|飞越|滑翔/, 'flight'],
      [/湖|河|海|港|船|帆|湾|岛/, 'coast'],
    ].find(([re]) => re.test(subject))?.[1] ||
    (/森林|田园|小镇|山谷|雪|村|野外|植物|花园|农|自然|山地|风景/.test(subject) ? 'hills' : 'abstract');
  const hue = Math.floor(r(360)),
    tone = (h, s, l) => {
      c.fillStyle = `hsl(${h} ${s}% ${l}%)`;
      return c.fillStyle;
    };
  const palettes = {
    keep: [
      ['#0c1328', '#9a7084', '#ffb171', '#191626'],
      ['#15162e', '#46637f', '#a6fbef', '#091321'],
      ['#301532', '#bb5252', '#ffdb94', '#160e20'],
    ],
    track: [
      ['#160e39', '#c9329f', '#ffac79', '#1b1033'],
      ['#07274a', '#397ded', '#61f4ff', '#100f24'],
    ],
    city: [
      ['#08152e', '#5e52bc', '#ff868e', '#080f26'],
      ['#0e172a', '#197699', '#83f9df', '#081528'],
    ],
    sea: [['#10cfdc', '#12589a', '#95ffe9', '#021733']],
    space: [[tone(hue, 60, 8), tone(hue + 30, 60, 28), '#f6caff', '#070d1b']],
    ink: [['#bacaca', '#f3e9ce', '#ff7856', '#1f4449']],
    coast: [['#0e4274', '#79c9ee', '#ffe5ae', '#092447']],
    hills: [
      ['#376fc3', '#b9f8f1', '#ffe7ac', '#11373c'],
      ['#874970', '#ffae78', '#fff1a8', '#291e46'],
      ['#272966', '#7587d3', '#d0f2ff', '#141733'],
    ],
  };
  const options = palettes[kind] || palettes.hills,
    [dark, sky, light, base] = options[Math.floor(r(options.length))];
  c.save();
  c.scale(canvas.width / 800, canvas.height / 400);
  function rect(x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function path(points, col, stroke = 0) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (stroke) {
      c.lineWidth = stroke;
      c.strokeStyle = col;
      c.stroke();
    } else {
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
  }
  function oval(x, y, w, h, col) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  function grad(y, end, ...colors) {
    const g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  }
  function glow(x, y, size, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    rect(x - size, y - size, size * 2, size * 2, g);
  }
  function pine(x, y, h, col) {
    for (let i = 0; i < 5; i++) {
      let w = h * (0.07 + 0.027 * i);
      let v = y - h + h * i * 0.15;
      path(
        [
          [x, v],
          [x - w, v + 0.4 * h],
          [x, v + 0.35 * h],
          [x + w, v + 0.4 * h],
        ],
        col,
      );
    }
  }
  rect(0, 0, 800, 400, grad(0, 380, dark, sky, light));
  let sx = 130 + r(540),
    sy = 80 + r(90),
    sr = 32 + r(40);
  for (let i = 0; i < 250; i++) oval(r(800), r(240), r(1.5), 0.9, '#ffffff75');
  if (kind === 'abstract') {
    const pal = [tone(hue + 40, 68, 12), tone(hue, 65, 43), tone(hue - 24, 94, 71)];
    rect(0, 0, 800, 400, grad(0, 440, ...pal));
    c.translate(570, 208);
    c.rotate(r(2));
    const edges = 3 + Math.floor(r(6));
    for (let i = 0; i < 22; i++) {
      const rad = 305 - i * 12;
      c.rotate(0.067);
      path(
        Array.from({ length: edges + 1 }, (_, v) => [
          Math.sin((v * 6.283) / edges) * rad,
          Math.cos((v * 6.283) / edges) * rad,
        ]),
        i % 4 ? '#feeefc55' : '#ffefdabc',
        i % 4 ? 1.6 : 4,
      );
    }
    c.restore();
    return;
  }
  if (kind === 'tiles') {
    rect(0, 0, 800, 400, grad(0, 400, tone(hue, 52, 40), tone(hue + 45, 63, 12)));
    glow(360, 180, 340, '#ffffff55');
    c.translate(400, 195);
    c.rotate(-0.32);
    c.scale(1, 0.78);
    for (let j = -3; j < 4; j++)
      for (let i = -5; i < 6; i++) {
        const x = i * 105 - 45,
          y = j * 105 - 45,
          hot = Math.abs(i) + Math.abs(j) < 2 || r() < 0.15;
        const color = hot ? tone(hue + 160, 95, 72) : tone(hue + r(40), 54, 29 + r(20));
        for (let d = 10; d >= 0; d -= 10) {
          c.beginPath();
          c.roundRect(x, y + d, 90, 90, 15);
          c.fillStyle = d ? '#100c28' : color;
          c.fill();
          c.strokeStyle = '#ffffff55';
          c.stroke();
        }
        c.font = '48px serif';
        c.fillStyle = hot ? '#302a47' : '#ffffffae';
        c.fillText('✦♜♠✧♢⌘♟'[Math.floor(r(7))], x + 20, y + 62);
      }
    c.restore();
    return;
  }
  if (kind === 'sea') {
    for (let i = 0; i < 18; i++) {
      let x = r(1000);
      path(
        [
          [x, 0],
          [x + r(70), 0],
          [x - 280, 400],
          [x - 360, 400],
        ],
        grad(0, 390, '#fff3', '#fff0'),
      );
    }
    for (let i = 0; i < 44; i++) {
      let x = r(800),
        y = r(310),
        w = r(14) + 3;
      oval(x, y, w, w * 0.38, '#033958a8');
      path(
        [
          [x - w * 0.65, y],
          [x - w * 1.4, y - w * 0.6],
          [x - w * 1.4, y + w * 0.6],
        ],
        '#033958a8',
      );
    }
    glow(490, 215, 164, light + '66');
    path(
      [
        [475, 208],
        [760, 142],
        [750, 296],
      ],
      '#c5fff832',
    );
    oval(395, 226, 103, 41, grad(185, 265, '#ffecac', '#ed803b', '#381745'));
    rect(358, 162, 12, 26, base);
    rect(357, 162, 30, 7, base);
    for (let j = 0; j < 4; j++) {
      oval(356 + 34 * j, 220, 13, 13, base);
      oval(357 + 34 * j, 219, 9, 9, light);
    }
    for (let i = 0; i < 130; i++) {
      let x = r(800),
        h = r(27) + Math.pow(Math.abs(x - 400) / 400, 3) * r(178);
      path(
        [
          [x - 25, 400],
          [x + r(40), 390 - h],
          [x + 28, 400],
        ],
        i < 54 ? '#093452' : base,
      );
    }
    c.restore();
    return;
  }
  glow(sx, sy, 180, light + '87');
  oval(sx, sy, sr, sr, light);
  if (kind === 'space') {
    let x = sx > 400 ? 250 : 535;
    c.translate(x, 184);
    c.rotate(-0.35);
    glow(0, 0, 180, light + '83');
    oval(0, 0, 123, 123, grad(-123, 90, light, sky, base));
    for (let i = 0; i < 20; i++) {
      c.beginPath();
      c.ellipse(0, 0, 205 + r(53), 29 + r(12), 0, -0.28, Math.PI + 0.28);
      c.strokeStyle = light + '64';
      c.lineWidth = 2;
      c.stroke();
    }
    c.restore();
    return;
  }
  for (let i = 0; i < 24; i++) {
    let x = r(830),
      y = r(207);
    oval(x, y, 18 + r(180), 1 + r(4), '#fff1');
  }
  const center = 310 + r(190);
  for (let j = 0; j < 5; j++) {
    let pts = [],
      d = 0,
      phase = r(6);
    for (let x = -5; x < 810; x += 5) {
      d = d * 0.92 + r(18) - 9;
      const y =
        188 +
        29 * j +
        Math.sin(x / 77 + phase) * 28 +
        d -
        (kind === 'ink' ? 58 : 37) * Math.cos(x / 44 + phase);
      pts.push([x, y]);
      if (j > 1 && r() > 0.56) pine(x, y + 3, r(25), base + '55');
    }
    path([...pts, [810, 420], [-5, 420]], base + ['21', '39', '55', '88', 'ac'][j]);
  }
  if (['city', 'track', 'coast'].includes(kind)) {
    for (let i = 0; i < 48; i++) {
      let x = r(800),
        w = 14 + r(48),
        h = r(kind === 'coast' ? 58 : 188) + 18;
      rect(x, 278 - h, w, h, grad(278 - h, 278, i < 18 ? sky : dark, base));
      rect(x, 278 - h, 2, h, light + '7a');
      for (let a = 5; a < w - 4; a += 7)
        for (let b = 282 - h; b < 274; b += 10)
          if (r() > 0.64) rect(x + a, b, 3, 4, r() > 0.5 ? light : '#70ecff99');
    }
    rect(0, 277, 800, 123, grad(277, 400, sky, base));
    for (let i = 0; i < 430; i++) rect(r(800), 277 + r(123), r(60), r(2), i % 2 ? light + '66' : base + 'ad');
    if (kind === 'coast') {
      let x = 572;
      path(
        [
          [x, 306],
          [x, 103],
          [x - 119, 306],
        ],
        '#fff2cf',
      );
      path(
        [
          [x + 7, 306],
          [x + 7, 170],
          [x + 76, 306],
        ],
        '#fea464',
      );
      path(
        [
          [x - 130, 311],
          [x + 88, 311],
          [x + 40, 333],
          [x - 100, 333],
        ],
        base,
      );
    }
    if (kind === 'track') {
      path(
        [
          [390, 254],
          [430, 254],
          [870, 400],
          [-80, 400],
        ],
        grad(254, 410, dark, base),
      );
      for (let d of [-1, 1])
        for (let i = 0; i < 20; i++)
          path(
            [
              [410 + d * 22, 258],
              [400 + d * (174 + r(420)), 400],
            ],
            i % 2 ? light : '#70f4ff',
            r(3),
          );
      path(
        [
          [252, 365],
          [245, 306],
          [275, 292],
          [315, 244],
          [476, 244],
          [523, 293],
          [550, 306],
          [544, 367],
        ],
        grad(244, 360, light, sky, base),
      );
      path(
        [
          [294, 292],
          [325, 253],
          [469, 253],
          [504, 292],
        ],
        base,
      );
      rect(248, 308, 300, 47, base);
      for (let x of [261, 449]) {
        glow(x + 40, 321, 68, '#ff274f');
        rect(x, 316, 87, 8, '#ffbbc1');
      }
      rect(369, 329, 59, 15, '#c9e3ed');
    }
  } else if (kind === 'keep') {
    for (let i = -4; i <= 4; i++) {
      let x = center + 48 * i,
        w = i ? 42 : 76,
        y = 72 + Math.abs(i) * 35 + r(35),
        h = 325 - y;
      rect(x - w / 2, y, w, h, grad(y, 325, dark, base));
      path(
        [
          [x - w * 0.65, y],
          [x, y - (i ? 43 : 75)],
          [x + w * 0.65, y],
        ],
        base,
      );
      rect(x - w / 2, y, 3, h, light + '66');
      for (let j = 0; j < 3; j++)
        for (let k = y + 18; k < 290; k += 41)
          if (r() > 0.4) {
            rect(x - 12 + j * 10, k, 4, 17, light);
            glow(x - 10 + j * 10, k, 15, light + '74');
          }
    }
    rect(0, 317, 800, 90, base);
    glow(center, 308, 106, light + 'dc');
    oval(center, 300, 20, 31, light);
    rect(center - 20, 300, 40, 19, light);
    path(
      [
        [center - 22, 317],
        [center + 22, 317],
        [center + 160, 400],
        [center - 160, 400],
      ],
      grad(316, 400, light, base),
    );
    for (let i = 0; i < 62; i++) {
      let x = r(800);
      if (Math.abs(x - center) > 190) pine(x, 340, 20 + r(175), base);
    }
    for (let i = 0; i < 95; i++) oval(r(800), 210 + r(190), r(2), r(3), light + 'be');
  } else {
    if (kind === 'flight') {
      path(
        [
          [80, 127],
          [360, 140],
          [445, 91],
          [411, 142],
          [716, 181],
          [419, 167],
          [381, 223],
          [352, 219],
          [366, 164],
        ],
        '#fff8d9',
      );
    } else if (kind === 'ink') {
      for (let i = 0; i < 24; i++) oval(r(800), 230 + r(180), r(350), r(38), '#f8f3e43a');
    } else {
      for (let i = 0; i < 10; i++) {
        let x = r(780),
          y = 265 + r(70);
        rect(x, y, 54, 32, base);
        path(
          [
            [x - 10, y],
            [x + 16, y - 25],
            [x + 44, y - 25],
            [x + 62, y],
          ],
          dark,
        );
        rect(x + 10, y + 8, 8, 10, light);
        rect(x + 34, y + 8, 8, 10, light);
        glow(x + 18, y + 14, 41, light + '55');
      }
      for (let i = 0; i < 120; i++) {
        let x = r(830);
        pine(x, 405, 35 + r(50) + Math.pow(Math.abs(x - 400) / 400, 4) * r(235), base);
      }
    }
  }
  c.restore();
}
