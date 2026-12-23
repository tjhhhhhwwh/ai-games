'use strict';
(() => {
  const stage = document.querySelector('.stage'),
    panel = document.querySelector('#panel');
  stage.innerHTML = '<canvas width="900" height="650" tabindex="0" aria-label="按住爬升，松开俯冲"></canvas>';
  const canvas = stage.firstChild,
    c = canvas.getContext('2d');
  canvas.style.touchAction = 'none';
  const sky = document.createElement('canvas');
  sky.width = 1300;
  sky.height = 650;
  paintWorld(sky, '山谷', 'evening-glider');
  panel.innerHTML =
    '<div class="readout" role="status"></div><div class="lineup"><button id="fly" class="gold">开始飞行</button><button id="retry">重新起飞</button></div><small>穿环 +100，每次连续命中再加 20。环外、石柱之间可安全通过，撞柱失去一格机体。切换页面会暂停。</small>';
  const fly = panel.querySelector('#fly');
  let state,
    y,
    v,
    press,
    gates,
    n,
    combo,
    points,
    lives,
    best = 0,
    dist,
    prev,
    trail,
    flash,
    frame;
  try {
    best = +localStorage.getItem('hw-glide') || 0;
  } catch {}
  function reset() {
    cancelAnimationFrame(frame);
    state = 'ready';
    press = false;
    dist = points = n = combo = v = flash = 0;
    y = 325;
    lives = 3;
    trail = [];
    let cy = y;
    gates = Array.from({ length: 20 }, (_, i) => {
      cy = Math.min(486, Math.max(162, cy + (i ? Math.sin(i * 1.66) * 118 : 0)));
      return { x: 750 + i * 425, y: cy, gap: 152 - i * 2.3 };
    });
    update();
    paint();
  }
  function update() {
    panel.querySelector('.readout').innerHTML =
      `航门 ${n} / 20　·　连击 × ${combo}<small>本局 ${points}　个人最佳 ${best}</small>`;
    fly.textContent = { ready: '开始飞行', play: '暂停', pause: '继续', won: '再飞一次', lost: '再飞一次' }[
      state
    ];
  }
  function toggle() {
    if (state === 'play') {
      press = false;
      state = 'pause';
      cancelAnimationFrame(frame);
      update();
      paint();
      return;
    }
    if (state === 'won' || state === 'lost') reset();
    prev = performance.now();
    state = 'play';
    update();
    frame = requestAnimationFrame(loop);
  }
  function loop(now) {
    let dt = Math.min(0.045, (now - prev) / 1000);
    prev = now;
    v = Math.max(-345, Math.min(345, v + dt * (press ? -910 : 705)));
    y += dt * v;
    if (y < 50 || y > 613) {
      y = Math.max(50, Math.min(613, y));
      v = 0;
    }
    dist += dt * (220 + n * 6);
    flash = Math.max(0, flash - dt * 2);
    trail.unshift(y);
    if (trail.length > 35) trail.pop();
    let gate = gates[n];
    if (gate.x - dist <= 205) {
      let offset = Math.abs(y - gate.y);
      if (offset <= 48) {
        points += 100 + combo * 20;
        combo++;
      } else {
        combo = 0;
        if (offset > gate.gap - 12) {
          lives--;
          flash = 1;
        } else points += 20;
      }
      n++;
      if (!lives || n === 20) {
        state = lives ? 'won' : 'lost';
        press = false;
      }
      if (points > best) {
        best = points;
        try {
          localStorage.setItem('hw-glide', best);
        } catch {}
      }
      update();
    }
    paint();
    if (state === 'play') frame = requestAnimationFrame(loop);
  }
  function poly(a, col) {
    c.fillStyle = col;
    c.beginPath();
    a.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fill();
  }
  function text(s, x, y, size, color, align = 'left') {
    c.font = `bold ${size}px system-ui`;
    c.textAlign = align;
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  function paint() {
    c.drawImage(sky, -dist * 0.043, 0);
    c.fillStyle = '#19153828';
    c.fillRect(0, 0, 900, 650);
    for (let i = 0; i < 32; i++) {
      let x = (i * 213 - dist * 0.34) % 1100;
      let h = 43 + 35 * Math.sin(i * 13);
      poly(
        [
          [x - 140, 650],
          [x, 650 - h],
          [x + 180, 650],
        ],
        '#18254a65',
      );
    }
    for (const g of gates) {
      let x = g.x - dist;
      if (x < -50 || x > 960) continue;
      for (let dir of [-1, 1]) {
        let a = g.y + dir * g.gap;
        poly(
          [
            [x - 51, a + dir * 630],
            [x - 19, a + dir * 30],
            [x, a],
            [x + 17, a + dir * 24],
            [x + 67, a + dir * 640],
          ],
          '#1d2640',
        );
        poly(
          [
            [x, a],
            [x - 18, a + dir * 32],
            [x - 36, a + dir * 425],
            [x + 3, a + dir * 96],
          ],
          '#4e5674',
        );
        poly(
          [
            [x - 16, a + dir * 31],
            [x, a],
            [x + 16, a + dir * 27],
            [x, a + dir * 15],
          ],
          '#ffbf83',
        );
      }
      c.save();
      c.shadowBlur = 22;
      c.strokeStyle = c.shadowColor = x < 205 ? '#c3fff6' : '#ffe283';
      c.lineWidth = 7;
      c.beginPath();
      c.ellipse(x, g.y, 21, 48, 0, 0, 7);
      c.stroke();
      c.restore();
    }
    trail.forEach((a, i) => {
      c.fillStyle = `rgba(185,253,255,${0.8 - i / 45})`;
      c.fillRect(188 - i * 6, a, 6, 5 - i / 8);
    });
    c.save();
    c.translate(205, y);
    c.rotate(v / 645);
    poly(
      [
        [-58, -27],
        [62, 0],
        [-40, 26],
        [-15, 3],
      ],
      '#fff3cc',
    );
    poly(
      [
        [-58, -27],
        [9, 0],
        [-15, 3],
      ],
      '#ff772a',
    );
    poly(
      [
        [62, 0],
        [-15, 3],
        [-22, 18],
      ],
      '#2a7999',
    );
    c.restore();
    c.fillStyle = '#101934af';
    c.fillRect(0, 0, 900, 64);
    text('◆ '.repeat(lives), 36, 45, 31, '#ffdc8d');
    text(`${n} / 20`, 445, 44, 28, '#fff', 'center');
    text(String(points).padStart(5, '0'), 858, 45, 32, '#fff', 'right');
    if (flash) {
      c.fillStyle = `rgba(255,70,28,${flash * 0.35})`;
      c.fillRect(0, 0, 900, 650);
    }
    if (state !== 'play') {
      c.fillStyle = '#081638c9';
      c.fillRect(0, 393, 900, 144);
      text(
        { ready: '风 隙 航 线', pause: '已暂停', won: '抵达灯塔！', lost: '航行结束' }[state],
        450,
        455,
        46,
        '#ffebb4',
        'center',
      );
      text(
        state === 'ready'
          ? '按住爬升   /   松开俯冲'
          : state === 'pause'
            ? '点击继续'
            : `得分 ${points}    ·    穿越 ${n} 道航门`,
        450,
        500,
        25,
        '#e2f8ff',
        'center',
      );
    }
  }
  function thrust() {
    if (state !== 'play') toggle();
    press = true;
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    thrust();
  };
  canvas.onlostpointercapture = canvas.onpointerup = canvas.onpointercancel = () => (press = false);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.closest('button,summary,a')) {
      e.preventDefault();
      if (!e.repeat) thrust();
    }
    if (e.code === 'KeyP' && !e.repeat) toggle();
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') press = false;
  });
  window.addEventListener('blur', () => {
    if (state === 'play') toggle();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'play') toggle();
  });
  fly.onclick = () => {
    toggle();
    canvas.focus({ preventScroll: true });
  };
  panel.querySelector('#retry').onclick = () => {
    reset();
    canvas.focus({ preventScroll: true });
  };
  reset();
})();
