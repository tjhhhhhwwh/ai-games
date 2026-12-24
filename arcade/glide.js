'use strict';
(() => {
  const W = Wind,
    A = Arcade,
    { btn, row, select, bind, $, stage, panel, stats } = A,
    modes = ['生涯航线', '无尽飞行', '限时竞速'];
  stage.innerHTML =
    '<canvas width="1350" height="945" tabindex="0" aria-label="点击并按住爬升，松开俯冲"></canvas>';
  const canvas = stage.firstChild,
    c = canvas.getContext('2d'),
    skies = [3, 4, 5].map((i) => {
      let img = new Image();
      img.onload = () => paint();
      img.src = `../arcade/sky${i}.webp`;
      return img;
    });
  c.scale(1.5, 1.5);
  canvas.style.touchAction = 'none';
  let region = 0,
    mode = 0,
    ship = 0,
    s,
    screen = 'menu',
    frame,
    last,
    acc = 0,
    input = {},
    trail = [],
    ghost = true;
  stats.records ??= {};
  stats.medals ??= [];
  const key = () => `${region}-${mode}-${ship}-${s.daily || 0}`,
    record = () => stats.records[key()],
    time = () => s.tick / 60;
  function menu() {
    cancelAnimationFrame(frame);
    screen = 'menu';
    A.scene(screen);
    A.arena.style.setProperty('--sky', `url(../arcade/sky${3 + region % 3}.webp)`);
    input = {};
    trail = [];
    s = W.start(region, mode, ship, region + 813);
    paint();
    const craft = W.ships[ship];
    panel.innerHTML =
      row(...modes.map((n, i) => btn('mode' + i, n.slice(0, 2), i === mode ? 'gold' : ''))) +
      select(
        'region',
        W.regions.map((r, i) => (stats.medals.includes(i) ? '★ ' : '') + r),
        region,
        '空域',
      ) +
      select(
        'ship',
        W.ships.map((v) => v.name),
        ship,
        '机库',
      ) +
      `<div class="readout">耐久 ${craft.hp}　巡航 ${craft.speed}　机动 ${['均衡', '灵敏', '沉稳'][ship]}<small>${mode === 1 ? '无尽加速，直到机体损毁' : `${s.target} 道航门 · ` + (mode === 2 ? `限时 ${(s.target * 1.39 + 0.5).toFixed(1)} 秒` : `点亮航线 ${stats.medals.length} / 6`)}　·　最佳 ${record() ? (mode === 2 ? record().time.toFixed(2) + 's' : record().score + ' 分') : '—'}</small></div>` +
      btn('start', '开始飞行', 'gold') +
      (A.state && !A.state.end
        ? btn('resume', `继续 · ${W.regions[A.state.region]} / ${A.state.n} 门`)
        : '') +
      row(btn('daily', '每日航线'), btn('ghost', ghost ? '航迹开' : '航迹关'));
    modes.forEach(
      (_, i) =>
        ($('#mode' + i).onclick = () => {
          mode = i;
          menu();
        }),
    );
    bind({
      region: (e) => {
        region = +e.target.value;
        menu();
      },
      ship: (e) => {
        ship = +e.target.value;
        menu();
      },
      start: () => launch(),
      daily: () => {
        region = A.day % 6;
        mode = 2;
        launch(null, A.day);
      },
      resume: () => launch(A.state),
      ghost: () => {
        ghost = !ghost;
        menu();
      },
    });
  }
  function launch(state, daily = 0) {
    s = state || W.start(region, mode, ship, daily || region + 813);
    if (!state) s.daily = daily;
    ({ region, mode, ship } = s);
    trail = [];
    input = {};
    screen = 'play';
    A.effect('start');
    A.scene(screen);
    A.arena.style.setProperty('--sky', `url(../arcade/sky${3 + region % 3}.webp)`);
    A.save(s);
    panel.innerHTML =
      `<div class="readout" id="flightStatus"></div>` +
      row(btn('up', '按住爬升', 'gold'), btn('dive', '俯冲'), btn('boost', '⚡ 加速')) +
      '<small>按住画面或空格爬升，松开下降。蓝环补能，箭头表示气流方向。<span class="keys">↓ 俯冲 · Shift 加速 · P 暂停</span></small>' +
      btn('home', '保存并返回');
    for (const id of ['up', 'dive', 'boost']) hold($('#' + id), id);
    bind({
      home: () => {
        A.save(s);
        menu();
      },
    });
    canvas.focus({ preventScroll: true });
    hud();
    run();
  }
  function hud() {
    const el = $('#flightStatus');
    if (el)
      el.innerHTML = `${W.regions[region]} · ${s.n}/${s.target || '∞'}　连击 ×${s.combo}<small>${s.score} 分　${time().toFixed(1)} 秒　能量 ${Math.round(s.charge)}%</small>`;
  }
  function end() {
    screen = 'done';
    A.scene(screen);
    const won = s.end === 'won',
      eligible = won || mode === 1,
      prev = record();
    const best = eligible && (!prev || (mode === 2 ? time() < prev.time : s.score > prev.score));
    A.effect(best && prev ? 'record' : won ? 'win' : 'lose', 0.48);
    if (best) {
      stats.records[key()] = { score: s.score, time: time(), trace: s.trace };
      if (s.daily)
        for (let k of Object.keys(stats.records))
          if (!k.endsWith('-0') && !k.endsWith('-' + s.daily)) delete stats.records[k];
    }
    if (won && mode === 0 && !stats.medals.includes(region)) stats.medals.push(region);
    if (stats.medals.length === 6) A.award('六境领航员');
    if (won) A.award('飞越 · ' + W.regions[region]);
    if (s.bestCombo >= 5) A.award('穿云五连');
    if (s.n >= 30) A.award('长空行者');
    A.save(null);
    panel.innerHTML =
      A.result(
        won ? '安全抵达' : s.end === 'timeout' ? '时间耗尽' : '航行结束',
        `${s.score} 分 · ${time().toFixed(2)} 秒 · 最高 ${s.bestCombo} 连击`,
      ) +
      row(
        btn('retry', '再飞一次', 'gold'),
        won && mode === 0 ? btn('next', '下一空域') : '',
        btn('home', '机库'),
      );
    bind({
      retry: () => launch(null, s.daily),
      next: () => {
        region = (region + 1) % 6;
        launch();
      },
      home: menu,
    });
  }
  function run() {
    cancelAnimationFrame(frame);
    last = performance.now();
    acc = 0;
    frame = requestAnimationFrame(loop);
  }
  function loop(now) {
    if (A.paused || screen !== 'play') return;
    acc += Math.min(80, now - last);
    last = now;
    while (acc >= 1000 / 60 && !s.end) {
      acc -= 1000 / 60;
      const powered = s.powered, lives = s.lives, fuel = s.gates[0].fuel;
      W.step(s, input);
      if (s.powered && !powered) A.effect('boost', 0.32);
      trail.unshift(s.y);
      if (trail.length > 34) trail.pop();
      if (s.flash === s.tick) {
        if (!s.end) A.effect(s.lives < lives ? 'crash' : !s.combo ? 'gate' : fuel ? 'charge' : 'ring', 0.38);
        A.save(s);
      }
      if (s.tick % 6 === 0) hud();
    }
    paint();
    if (s.end) end();
    else frame = requestAnimationFrame(loop);
  }
  A.onPause((paused) => {
    if (screen !== 'play') return;
    input = {};
    if (paused) {
      cancelAnimationFrame(frame);
      A.save(s);
    } else run();
  });
  window.addEventListener('pagehide', () => {
    if (screen === 'play') A.save(s);
  });
  function hold(el, k) {
    el.style.touchAction = 'none';
    el.onpointerdown = (e) => {
      if (screen !== 'play') return;
      el.setPointerCapture(e.pointerId);
      input[k] = true;
    };
    el.onlostpointercapture = el.onpointerup = el.onpointercancel = () => (input[k] = false);
  }
  // 纵屏也可以按住画面两侧和上下留白爬升。
  hold(stage.parentElement, 'up');
  stage.parentElement.style.touchAction = 'none';
  const keys = { Space: 'up', ArrowUp: 'up', ArrowDown: 'dive', ShiftLeft: 'boost', ShiftRight: 'boost' };
  addEventListener('keydown', (e) => {
    if (screen !== 'play' || A.paused) return;
    if (e.code === 'KeyP') $('#pauseGame').click();
    if (keys[e.code]) {
      e.preventDefault();
      input[keys[e.code]] = true;
    }
  });
  addEventListener('keyup', (e) => (input[keys[e.code]] = false));
  addEventListener('blur', () => {
    if (screen === 'play' && !A.paused) $('#pauseGame').click();
  });
  function poly(fill, ...points) {
    c.beginPath();
    for (let p of points) c.lineTo(...p);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function text(str, x, y, size, color = '#fff', align = 'left') {
    c.font = `bold ${size}px system-ui`;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(str, x, y);
  }
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function scene() {
    let r = region,
      d = s.dist,
      img = skies[[0, 1, 2, 0, 1, 2][r]];
    rect(0, 0, 900, 630, '#143664');
    if (img?.naturalWidth) c.drawImage(img, -60 - 45 * Math.sin(d / 2000), -55, 1020, 745);
    rect(0, 0, 900, 630, ['#588ac325', '#732e2229', '#087d8641', '#daedff33', '#c1201445', '#2022844d'][r]);
    for (let i = 0; i < 22; i++) {
      const x = ((((i * 173 - d * 0.23) % 1180) + 1180) % 1180) - 135,
        y = 530 + Math.sin(i * 73) * 53;
      if (r === 5) {
        rect(x, y - 100, 112, 330, '#142248');
        rect(x, y - 105, 112, 6, '#bd6db8');
        for (let u = 0; u < 7; u++)
          for (let v = 0; v < 6; v++)
            if ((u * v + i) % 3) rect(x + 8 + u * 14, y - 85 + v * 23, 7, 9, v % 3 ? '#52bbdc' : '#fac28e');
      } else if (r === 3 || r === 2) {
        c.fillStyle = r === 3 ? '#d4e7fa6b' : '#123f49';
        c.beginPath();
        c.ellipse(x, y + 48, 140, r === 3 ? 65 : 37, 0, 0, 7);
        c.fill();
        if (r === 2) rect(x - 100, y + 84, 220, 6, '#a1e5f749');
      } else {
        poly(['#315985', '#713844', '', '', '#321f38'][r], [x - 179, 630], [x, y - 70], [x + 174, 630]);
        poly(
          r === 0 ? '#d5f4fb' : r === 4 ? '#ff582c' : '#c67150',
          [x - 52, y - 12],
          [x, y - 70],
          [x + 44, y - 22],
          [x + 5, y - 36],
          [x - 9, y - 18],
          [x - 19, y - 33],
        );
      }
    }
    if (r === 4) rect(0, 590, 900, 40, '#ff5328');
    for (let i = 0; i < 65; i++) {
      let x = (i * 79 - ((d * 0.48) % 980) + 980) % 980,
        y = (i * 317 + d * (r === 4 ? -0.26 : 0.15) + 90000) % 630;
      rect(x, y, s.powered ? 54 : r === 0 ? 4 : 18, 3, r === 4 ? '#ffb44f' : '#e5f8ff8a');
    }
  }
  function gate(g) {
    let x = g.x - s.dist;
    if (x > 990 || (s.target && g.x >= 700 + s.target * 390)) return;
    for (let dir of [1, -1]) {
      let y = g.y + dir * g.gap;
      poly(
        '#10223b',
        [x - 58, y + dir * 640],
        [x - 30, y + dir * 23],
        [x, y],
        [x + 30, y + dir * 23],
        [x + 55, y + dir * 640],
      );
      poly('#385976', [x - 30, y + dir * 23], [x, y], [x - 7, y + dir * 246]);
      poly('#f7af55', [x - 30, y + dir * 23], [x, y], [x + 30, y + dir * 23], [x, y + dir * 14]);
      rect(x - 23, y + dir * 48, 44, 5, '#efc26e');
    }
    c.save();
    c.strokeStyle = c.shadowColor = g.fuel ? '#68ffff' : '#fff080';
    c.shadowBlur = 16;
    c.lineWidth = 6;
    c.beginPath();
    c.ellipse(x, g.y, 23, 49, 0, 0, 7);
    c.stroke();
    c.restore();
    if (g.fuel) text('ϟ', x, g.y + 12, 36, '#b2ffff', 'center');
    if (g.wind) text(g.wind > 0 ? '↓ ↓ ↓' : '↑ ↑ ↑', x - 172, g.y, 31, '#d7ffff');
  }
  function plane(x, y, rotation, opacity) {
    const col = W.ships[ship].color;
    c.save();
    c.globalAlpha = opacity;
    c.translate(x, y);
    c.rotate(rotation);
    c.scale([1, 0.85, 1.08][ship], 1);
    poly('#1b3e65', [-61, -9], [-74, -37], [-48, -34], [-14, -9], [39, -7], [71, 5], [45, 16], [-49, 18]);
    poly('#eef9fd', [-55, -8], [8, -16], [45, -10], [71, 5], [18, 9], [-47, 2]);
    poly(col, [-46, 2], [68, 5], [32, 17], [-40, 15]);
    poly('#18618d', [-8, -14], [12, -29], [34, -25], [51, -8]);
    poly('#9bfafa', [12, -28], [31, -23], [47, -10], [22, -15]);
    poly('#193552', [-8, 0], [-55, 44], [-18, 42], [28, 2]);
    poly(col, [-7, 3], [-44, 37], [-24, 35], [19, 2]);
    poly(col, [-62, -9], [-71, -34], [-54, -30], [-30, -7]);
    if (ship === 2) rect(-38, 14, 65, 9, '#adcce9');
    if (ship === 1) poly('#fffd9e', [-62, -12], [-97, -16], [-42, 5]);
    if (s.powered) poly('#8cffff', [-55, -10], [-135, 1], [-55, 11]);
    c.restore();
  }
  function paint() {
    if (!s) return;
    scene();
    for (let g of s.gates) gate(g);
    trail.forEach((y, i) => rect(151 - i * 6, y, 8, 5, `rgba(146,246,255,${0.88 - i / 42})`));
    const ref = ghost && record()?.trace?.[Math.floor(s.tick / 6)];
    if (ref && screen === 'play') plane(205 + ref[0] - s.dist, ref[1], 0, 0.32);
    plane(205, s.y, s.v / 730, 1);
    rect(0, 0, 900, 67, '#081431c9');
    text('◆'.repeat(s.lives), 27, 43, 25, '#ffdd8a');
    text(`${s.n} / ${s.target || '∞'}`, 450, 45, 29, 'white', 'center');
    text(String(s.score).padStart(6, '0'), 871, 45, 30, '#9af5ff', 'right');
    rect(0, 62, s.charge * 9, 5, '#60f7fc');
    if (mode === 2)
      text((s.target * 1.39 + 0.5 - time()).toFixed(1) + ' s', 450, 109, 30, '#fff', 'center');
    if (s.tick - s.flash < 48) text(s.msg, 210, s.y - 58, 30, '#fff6ab', 'center');
    if (screen === 'menu') {
      rect(0, 435, 900, 134, '#081329b5');
      text(W.regions[region], 49, 499, 48, '#ffebb8');
      text(
        '0' + (region + 1) + '    /    ' + modes[mode] + '    ·    ' + W.ships[ship].name,
        51,
        542,
        25,
        '#b2def3',
      );
    }
  }
  menu();
})();
