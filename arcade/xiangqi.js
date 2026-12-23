'use strict';
(() => {
  const $ = (s) => document.querySelector(s),
    stage = $('.stage'),
    panel = $('#panel'),
    X = Xiangqi;
  stage.innerHTML = `<div class="table"><canvas class="wood" width="1330" height="1470"></canvas></div><canvas class="fx"></canvas><b class="impact" hidden></b>`;
  panel.innerHTML = `<div class="lineup"><button id="bot" aria-pressed="true">挑战电脑</button><button id="local" aria-pressed="false">同屏双人</button></div><div class="readout" role="status"></div><div class="lineup"><button id="undo">悔棋</button><button id="hint">提示</button><button id="restart">重开</button></div><div class="lineup"><button id="view">切换俯视</button><button id="effects"></button><button id="music">音效关</button></div><small>红方先手 · 无棋可走判负 · 同一局面三次判和</small>`;
  const table = $('.table'),
    fx = $('.fx'),
    banner = $('.impact');
  function wood() {
    const c = $('.wood').getContext('2d');
    c.scale(1.4, 1.4);
    const g = c.createLinearGradient(0, 0, 200, 1050);
    ['#ffe5ae', '#db9554', '#edbc78', '#cd8d53'].forEach((v, i) => g.addColorStop(i / 3, v));
    c.fillStyle = g;
    c.fillRect(0, 0, 950, 1050);
    for (let i = 0; i < 1350; i++) {
      let x = Math.random() * 950;
      c.strokeStyle = i % 3 ? '#6d381612' : '#fff6be30';
      c.lineWidth = 0.5 + Math.random() * 3;
      c.beginPath();
      c.moveTo(x, 0);
      for (let y = 0; y < 1100; y += 15)
        c.lineTo(x + Math.sin(y / 117 + x / 22) * 4 + Math.sin(y / 23) * 0.65 + Math.random() * 1.8, y);
      c.stroke();
    }
    c.strokeStyle = '#502614';
    c.lineWidth = 28;
    c.strokeRect(0, 0, 950, 1050);
    c.strokeStyle = '#814621';
    c.lineWidth = 6;
    c.strokeRect(17, 17, 916, 1016);
    c.strokeStyle = '#f4c273';
    c.lineWidth = 2;
    c.strokeRect(10, 10, 930, 1030);
    c.strokeStyle = '#754322';
    c.lineWidth = 3;
    c.strokeRect(60, 60, 830, 930);
    function line(a, b, d, e) {
      c.beginPath();
      c.moveTo(75 + 100 * a, 75 + 100 * b);
      c.lineTo(75 + 100 * d, 75 + 100 * e);
      c.stroke();
    }
    for (let x = 0; x <= 8; x++) {
      line(x, 0, x, 4);
      line(x, 5, x, 9);
    }
    for (let y = 0; y <= 9; y++) line(0, y, 8, y);
    for (let y of [0, 7]) {
      line(3, y, 5, y + 2);
      line(5, y, 3, y + 2);
    }
    line(0, 4, 0, 5);
    line(8, 4, 8, 5);
    for (let y of [2, 3, 6, 7])
      for (let x of y === 2 || y === 7 ? [1, 7] : [0, 2, 4, 6, 8])
        for (let i of [-1, 1])
          for (let j of [-1, 1])
            if (x + i >= 0 && x + i <= 8) {
              line(x + i * 0.075, y + j * 0.075, x + i * 0.22, y + j * 0.075);
              line(x + i * 0.075, y + j * 0.075, x + i * 0.075, y + j * 0.22);
            }
    c.fillStyle = '#643318';
    c.font = 'bold 56px STKaiti,KaiTi,serif';
    c.textAlign = 'center';
    c.fillText('楚　河', 266, 544);
    c.fillText('漢　界', 684, 544);
    c.font = '22px serif';
    for (let i = 0; i < 9; i++) {
      c.fillText(i + 1, 75 + 100 * i, 46);
      c.fillText('九八七六五四三二一'[i], 75 + 100 * i, 1020);
    }
  }
  wood();
  const cells = Array.from({ length: 90 }, (_, i) => {
    let el = document.createElement('button');
    el.className = 'sq';
    el.style.left = (((i % 9) + 0.25) / 9.5) * 100 + '%';
    el.style.top = ((Math.floor(i / 9) + 0.25) / 10.5) * 100 + '%';
    el.onclick = () => tap(i);
    table.append(el);
    return el;
  });
  const glyph = (p) => (p > 0 ? ' 帅仕相马车炮兵' : ' 将士象馬車砲卒')[Math.abs(p)],
    name = (s) => (s > 0 ? '红' : '黑');
  let b,
    turn,
    sel,
    legal,
    hist,
    over,
    computer = true,
    lights = !matchMedia('(prefers-reduced-motion:reduce)').matches,
    sound = false,
    audio,
    task,
    moveTimer,
    locked,
    raf,
    tip,
    lastText;
  function ding(hit) {
    if (!sound || !audio) return;
    for (let f of hit ? [93, 44, 810] : [215, 421]) {
      let t = audio.currentTime,
        o = audio.createOscillator(),
        g = audio.createGain();
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.4, t + 0.15);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (hit ? 0.48 : 0.13));
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.5);
    }
  }
  function center(i) {
    const s = stage.getBoundingClientRect(),
      p = cells[i].getBoundingClientRect();
    return [p.left + p.width / 2 - s.left, p.top + p.height * 0.4 - s.top];
  }
  function clearFx() {
    cancelAnimationFrame(raf);
    fx.width = 0;
    banner.hidden = true;
  }
  function burst(i, j, p) {
    clearFx();
    if (!lights) return;
    const k = Math.abs(p),
      [x, y] = center(j),
      [a, d] = center(i),
      w = stage.clientWidth,
      h = stage.clientHeight,
      unit = w / 600;
    fx.width = w * 2;
    fx.height = h * 2;
    fx.style.height = h + 'px';
    const c = fx.getContext('2d');
    c.scale(2, 2);
    const born = performance.now();
    const color = k === 4 ? '#67edff' : k === 5 ? '#f8fbff' : k === 6 ? '#ff7c1d' : '#ffdb74';
    banner.textContent = ['', '御驾', '护阵', '象踏', '踏月', '破阵', '隔山炮', '过河斩'][k];
    banner.hidden = false;
    banner.style.top = y > h * 0.4 && y < h * 0.6 ? '24%' : '50%';
    const sparks = Array.from({ length: k === 6 ? 64 : 34 }, () => [
      Math.random() * 6.283,
      Math.random() * 104 + 24,
      1 + Math.random() * 3,
    ]);
    function frame(now) {
      const t = (now - born) / 950;
      if (t > 1) {
        clearFx();
        return;
      }
      const u = 1 - (1 - t) ** 3;
      c.clearRect(0, 0, w, h);
      banner.style.opacity = Math.min(1, (1 - t) * 3);
      c.globalAlpha = (1 - t) ** 0.8;
      c.shadowBlur = 16;
      c.shadowColor = color;
      c.strokeStyle = color;
      c.lineWidth = 4 * unit;
      c.beginPath();
      c.moveTo(a, d);
      if (k === 4) c.quadraticCurveTo(x + 95 * unit, y - 95 * unit, x, y);
      else c.lineTo(x, y);
      c.stroke();
      c.lineWidth = unit * 1.5;
      c.strokeStyle = '#fffdeb';
      c.stroke();
      if (k === 5) {
        c.lineWidth = 7 * (1 - u) * unit;
        c.beginPath();
        c.moveTo(x - 80 * unit, y + 54 * unit);
        c.lineTo(x + 80 * unit, y - 54 * unit);
        c.stroke();
      }
      for (let n = 0; n < (k === 6 ? 3 : 1); n++) {
        c.strokeStyle = n === 1 ? color : '#fffcb1';
        c.lineWidth = (1 - t) * 3.4 * unit;
        c.beginPath();
        c.arc(x, y, (19 + u * (51 - n * 13)) * unit, 0, 6.29);
        c.stroke();
      }
      for (let [ang, len, size] of sparks) {
        let dx = Math.cos(ang) * len * unit,
          dy = Math.sin(ang) * len * unit;
        c.lineWidth = size * unit;
        c.strokeStyle = size > 2.5 ? color : '#fff6ba';
        c.beginPath();
        c.moveTo(x + dx * u, y + dy * u + t * t * 45 * unit);
        c.lineTo(x + dx * (u + 0.12), y + dy * (u + 0.12) + t * t * 45 * unit);
        c.stroke();
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  function render() {
    const check = X.check(b, turn),
      last = hist.at(-1)?.m || [],
      thinking = computer && turn < 0 && !over;
    cells.forEach((el, i) => {
      let p = b[i];
      el.className =
        'sq' +
        (sel === i ? ' chosen' : '') +
        (legal.includes(i) ? ' legal' : '') +
        (last.includes(i) ? ' last' : '') +
        (check && p === turn ? ' danger' : '') +
        (tip?.[0] === i ? ' tip' : '') +
        (tip?.[1] === i ? ' goal' : '');
      el.innerHTML = p ? `<span class="stone ${p > 0 ? 'red' : ''}">${glyph(p)}</span>` : '';
      el.setAttribute(
        'aria-label',
        `${(i % 9) + 1}列${Math.floor(i / 9) + 1}行 · ${p ? name(p) + glyph(p) : '空位'}`,
      );
    });
    $('.readout').innerHTML =
      `${over || `${name(turn)}方${thinking ? '思考中…' : '走棋'}${check ? ' · 将军！' : ''}`}　·　第 ${Math.floor(hist.length / 2) + 1} 回合<small>${tip ? '亮起的是建议走法，再点目标确认' : sel !== null ? `${glyph(b[sel])} · ${legal.length} 个合法落点` : lastText || '选择一枚红子开始'}</small>`;
    $('#undo').disabled = !hist.length && !locked;
    $('#hint').disabled = !!(thinking || over || locked);
    $('#effects').textContent = lights ? '特效开' : '特效关';
    $('#bot').setAttribute('aria-pressed', computer);
    $('#local').setAttribute('aria-pressed', !computer);
  }
  function cancel() {
    clearTimeout(task);
    clearTimeout(moveTimer);
    locked = false;
    sel = null;
    legal = [];
    tip = null;
    clearFx();
  }
  function reset() {
    cancel();
    b = X.start();
    turn = 1;
    hist = [];
    over = '';
    lastText = '';
    render();
  }
  function tap(i) {
    if (over || locked || (computer && turn < 0)) return;
    if (legal.includes(i)) {
      play([sel, i]);
      return;
    }
    tip = null;
    sel = i !== sel && b[i] * turn > 0 ? i : null;
    legal = sel === null ? [] : X.legal(b, turn, sel).map((m) => m[1]);
    render();
  }
  function play(m) {
    const [i, j] = m,
      p = b[i],
      hit = b[j];
    locked = true;
    $('#undo').disabled = false;
    $('#hint').disabled = true;
    function land() {
      locked = false;
      hist.push({ b, m, lastText, turn });
      b = X.move(b, m);
      lastText =
        name(p) +
        glyph(p) +
        (hit ? ` 吃 ${name(hit)}${glyph(hit)}` : ` → 第 ${(j % 9) + 1} 列第 ${1 + Math.floor(j / 9)} 行`);
      turn *= -1;
      tip = sel = null;
      legal = [];
      if (!X.legal(b, turn).length) over = name(-turn) + '方胜 · ' + (X.check(b, turn) ? '绝杀' : '困毙');
      else if (hist.filter((t) => t.turn === turn && String(t.b) === String(b)).length >= 2)
        over = '三次重复 · 和棋';
      render();
      ding(hit);
      if (hit) burst(i, j, p);
      if (computer && turn === -1 && !over)
        task = setTimeout(() => play(X.choose(b, turn)), hit && lights ? 1070 : 470);
    }
    if (!lights) {
      land();
      return;
    }
    let stone = cells[i].firstElementChild,
      dx = ((j % 9) - (i % 9)) * cells[i].offsetWidth,
      dy = (Math.floor(j / 9) - Math.floor(i / 9)) * cells[i].offsetHeight;
    const ms = hit ? 325 : 205;
    stone.animate(
      [
        { transform: 'translateZ(2cqw)' },
        { transform: `translate3d(${dx / 2}px,${dy / 2}px,${hit ? 10 : 5}cqw)` },
        { transform: `translate3d(${dx}px,${dy}px,2cqw)` },
      ],
      { duration: ms, easing: 'ease-in-out', fill: 'forwards' },
    );
    moveTimer = setTimeout(land, ms);
  }
  $('#hint').onclick = () => {
    tip = X.choose(b, turn);
    sel = tip[0];
    legal = [tip[1]];
    render();
  };
  $('#undo').onclick = () => {
    cancel();
    do {
      const t = hist.pop();
      if (!t) break;
      ({ b, turn, lastText } = t);
    } while (computer && turn === -1);
    over = '';
    render();
  };
  $('#restart').onclick = reset;
  $('#local').onclick = () => {
    if (computer) {
      computer = false;
      reset();
    }
  };
  $('#bot').onclick = () => {
    if (!computer) {
      computer = true;
      reset();
    }
  };
  $('#view').onclick = (e) => {
    clearFx();
    e.target.textContent = table.classList.toggle('flat') ? '立体视角' : '切换俯视';
  };
  $('#effects').onclick = (e) => {
    lights = !lights;
    clearFx();
    e.target.textContent = lights ? '特效开' : '特效关';
  };
  $('#music').onclick = (e) => {
    audio ??= new AudioContext();
    audio.resume();
    sound = !sound;
    ding(false);
    e.target.textContent = sound ? '音效开' : '音效关';
  };
  reset();
})();
