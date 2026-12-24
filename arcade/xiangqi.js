'use strict';
(() => {
  const $ = (s) => document.querySelector(s),
    stage = $('.stage'),
    panel = $('#panel'),
    X = Xiangqi;
  stage.innerHTML = `<div class="table"><canvas class="wood" width="1330" height="1470"></canvas></div><canvas class="fx"></canvas><b class="impact" hidden></b>`;
  const table = $('.table'),
    fx = $('.fx'),
    banner = $('.impact');
  function wood() {
    const c = $('.wood').getContext('2d');
    c.setTransform(1.4, 0, 0, 1.4, 0, 0);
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
      c.fillText(flipped ? 9 - i : i + 1, 75 + 100 * i, 46);
      c.fillText('九八七六五四三二一'[flipped ? 8 - i : i], 75 + 100 * i, 1020);
    }
  }

  const cells = Array.from({ length: 90 }, (_, i) => {
    let el = document.createElement('button');
    el.className = 'sq';
    el.style.left = (((i % 9) + 0.25) / 9.5) * 100 + '%';
    el.style.top = ((Math.floor(i / 9) + 0.25) / 10.5) * 100 + '%';
    el.dataset.square = i;
    table.append(el);
    return el;
  });
  // The modal uses the browser's top layer rather than requesting OS fullscreen.
  let mateVoice = null,
    exitTimer,
    playTimer;
  const cues = [],
    playingClips = [];
  const voiceKey = 'hw:xiangqi:mate-voice';
  function setupFinale() {
    try {
      const clip = localStorage.getItem(voiceKey);
      if (/^data:audio\//.test(clip)) mateVoice = new Audio(clip);
    } catch {}
    const dialog = document.createElement('dialog');
    dialog.id = 'mate';
    dialog.setAttribute('aria-label', '绝杀');
    A.arena.append(dialog);
    dialog.onclose = () => {
      cues.splice(0).forEach(clearTimeout);
      playingClips.splice(0).forEach((clip) => clip?.pause());
      clearTimeout(exitTimer);
      clearTimeout(playTimer);
      mateVoice?.pause();
      dialog.replaceChildren();
    };
    A.addSetting((box, close) => {
      close.insertAdjacentHTML(
        'beforebegin',
        `<div class="voice"><strong>绝杀音效 · 金戈震岳</strong><small id="voiceState">${mateVoice ? '已载入本机录音' : '金属撞击、重击与钟鸣。也可选用自己的录音。'}</small><label class="filePicker">自选录音（可选）<input id="voiceFile" type="file" accept="audio/*"></label>${row(btn('previewMate', '绝杀演示'), ...(mateVoice ? [btn('muteMate', stats.muted ? '启用录音' : '默认音效'), btn('clearVoice', '清除')] : [btn('muteMate', '默认音效', '', true), btn('clearVoice', '清除', '', true)]))}</div>`,
      );
      $('#previewMate').onclick = () => celebrate('红', '车五进二', 41, true);
      $('#muteMate').onclick = (e) => {
        stats.muted = !stats.muted;
        e.target.textContent = stats.muted ? '启用录音' : '默认音效';
        A.save();
      };
      $('#clearVoice').onclick = () => {
        mateVoice?.pause();
        mateVoice = null;
        try {
          localStorage.removeItem(voiceKey);
        } catch {}
        $('#voiceState').textContent = '已恢复金戈震岳音效';
        $('#muteMate').disabled = $('#clearVoice').disabled = true;
        $('#voiceFile').value = '';
      };
      $('#voiceFile').onchange = (e) => {
        const file = e.target.files[0],
          status = $('#voiceState');
        if (!file) return;
        if (!file.type.startsWith('audio/') || file.size > 1024 * 1024) {
          status.textContent = '请使用 1 MB 以内的音频';
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const clip = new Audio(reader.result);
          clip.onerror = () => (status.textContent = '无法播放此格式，请换一段录音');
          clip.onloadedmetadata = () => {
            if (!status.isConnected) return;
            clip.onloadedmetadata = null;
            mateVoice = clip;
            stats.muted = false;
            $('#muteMate').textContent = '默认音效';
            $('#muteMate').disabled = $('#clearVoice').disabled = false;
            A.save();
            try {
              localStorage.setItem(voiceKey, reader.result);
              status.textContent = '已保存在本机 · 点击演示试听';
            } catch {
              status.textContent = '仅本页生效 · 点击演示试听';
            }
          };
        };
        reader.readAsDataURL(file);
      };
    });
  }
  function celebrate(winner, last, count, preview = false) {
    const dialog = $('#mate'),
      still = A.reduced || (!lights && !preview);
    dialog.className = (winner === '黑' ? 'obsidian ' : '') + (still ? 'still' : '');
    dialog.innerHTML = `<div class="vortex"></div><div class="shock"></div><div class="cut"></div>
    <div class="mateArt">
    <div class="victor"><span>${winner} 方 胜</span></div>
    <svg viewBox="0 0 740 360" role="img" aria-label="绝杀">
    <defs><linearGradient id="goldInk" x2="0.2" y2="1"><stop stop-color="#f3ad43"/><stop offset=".3" stop-color="#fff6c7"/><stop offset=".56" stop-color="#ffd061"/><stop offset=".8" stop-color="#ec8626"/><stop offset="1" stop-color="#ffd66e"/></linearGradient>
    <filter id="paper" x="-10%" width="120%" y="-10%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".076 .19" numOctaves="3" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter></defs>
    <g filter="url(#paper)" fill="url(#goldInk)">
    <g class="firstInk" transform="translate(38 16) skewX(-9)">
    <path d="M96 17Q108 6 131 34L69 123L114 116L146 72Q166 74 169 95L76 197L147 176Q123 204 47 236L34 212L99 138L49 158L31 139Q71 96 96 17M26 276Q102 245 151 209L118 249L41 299L20 285ZM143 32L99 91L135 34Z"/>
    <path fill-rule="evenodd" d="M210 13L244 28L224 53L280 36L302 54L248 116L309 96L336 113L310 194L286 213L281 193L190 216L188 251Q184 282 214 281Q283 280 325 249L340 202L348 268Q333 307 220 314Q148 319 155 265L166 141L136 158Q192 86 210 13ZM181 130L223 120L257 66L210 78ZM193 155L191 193L225 182L225 147ZM253 141L250 178L284 169L296 130Z"/>
    <path d="M177 297Q219 332 322 285Q256 326 193 317M52 314L127 254L111 273Z"/></g>
    <g class="lastInk" transform="translate(392 16) skewX(-9)">
    <path d="M72 44Q180 66 280 114L270 143Q182 91 82 63ZM231 10L264 36Q149 127 22 148Q161 77 231 10ZM12 192Q97 166 303 138L325 162Q236 165 29 218ZM154 119Q185 115 195 133L188 283L165 325L97 269L153 278Z"/>
    <path d="M96 202L123 218Q64 277 1 286Q65 239 96 202M208 188Q278 230 368 250L312 283Q271 274 208 188M220 188L346 237L300 226ZM28 162L119 120L86 142Z"/>
    </g></g></svg>
    <div class="finalMove">${preview ? '特 效 预 览' : `第 ${count} 手　 ·　 ${A.escape(last)}`}</div></div>
    <button id="skipMate">跳过 ›</button>`;
    if (!still) {
      for (let i = 0; i < 84; i++) {
        const spark = document.createElement('i'),
          angle = Math.random() * Math.PI * 2,
          dist = 18 + Math.random() * 57;
        spark.style.cssText = `--x:${Math.cos(angle) * dist}vmax;--y:${Math.sin(angle) * dist}vmax;--a:${angle}rad;--t:${0.65 + Math.random() * 1.6}s;--delay:${0.18 + Math.random() * 0.48}s`;
        dialog.append(spark);
      }
    }
    dialog.showModal();
    $('#skipMate').onclick = () => dialog.close();
    if (A.soundOn && (!mateVoice || stats.muted)) {
      // Align the three impacts with the calligraphy and winner seal.
      for (const [delay, key, volume, speed] of [
        [200, 'metal', 0.65, 0.77],
        [480, 'heavy', 0.98, 0.72],
        [730, 'bell', 0.46, 0.61],
      ]) {
        cues.push(
          setTimeout(() => {
            if (dialog.open) playingClips.push(A.effect(key, volume, speed));
          }, delay),
        );
      }
    } else if (A.soundOn && mateVoice && !stats.muted) {
      mateVoice.currentTime = 0;
      playTimer = setTimeout(
        () => {
          if (dialog.open) mateVoice.play().catch(() => A.toast('请检查播报音频或播放权限'));
        },
        still ? 0 : 190,
      );
    }
    exitTimer = setTimeout(() => dialog.close(), still ? 2200 : 3550);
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
  const A = Arcade,
    { row, btn, select, bind, stats } = A,
    levels = ['新手', '普通', '困难', '专家', '大师'],
    names = ['人机对弈', '同屏双人', '残局挑战', '自由摆棋'];
  stats.solved ??= [];
  stats.history ??= [];
  let game = null,
    mode = 0,
    level = 2,
    player = 1,
    problem = 0,
    flipped = false,
    sel = null,
    tip = null,
    lights = !A.reduced,
    alerts = false,
    raf,
    worker,
    timer,
    busy = false,
    held = null,
    review = null,
    editor = null,
    pen = 5,
    frozen = null,
    drag = null;
  const color = (s) => (s === 1 ? '红' : '黑'),
    pos = (i) => (flipped ? 89 - i : i),
    view = () => (review === null ? game : game.frames[review]),
    bot = () =>
      game &&
      !game.end &&
      review === null &&
      ((game.mode === 0 && game.side !== game.player) || (game.mode === 2 && game.side < 0));
  const normal = () => ({ b: X.start(), side: 1 });
  function stop() {
    clearTimeout(timer);
    worker?.terminate();
    worker = null;
    busy = false;
    held = null;
    sel = tip = null;
    clearFx();
  }
  function flip() {
    flipped = !flipped;
    wood();
    paint();
  }
  function style() {
    table.className = 'table ' + ['', 'jade', 'ink'][stats.skin || 0] + (stats.flat ? ' flat' : '');
  }
  function paint() {
    const { b, side } = editor || view() || normal(),
      last = review === null ? game?.frames.at(-1)?.m : game.frames[review - 1]?.m,
      legal = sel === null ? [] : X.legal(b, side, sel).map((m) => m[1]);
    const risk = alerts && !editor ? new Set(X.legal(b, -side).map((m) => m[1])) : new Set();
    const check = X.check(b, side);
    cells.forEach((el, i) => {
      const k = pos(i),
        p = b[i];
      el.style.left = (((k % 9) + 0.25) / 9.5) * 100 + '%';
      el.style.top = ((Math.floor(k / 9) + 0.25) / 10.5) * 100 + '%';
      el.className = [
        'sq',
        sel === i ? 'chosen' : '',
        legal.includes(i) ? 'legal' : '',
        last?.includes(i) ? 'last' : '',
        check && p === side ? 'danger' : '',
        tip?.[1] === i ? 'goal' : '',
        risk.has(i) && p * side > 0 ? 'threat' : '',
      ].join(' ');
      el.innerHTML = p ? `<span class="stone ${p > 0 ? 'red' : ''}">${X.glyph(p)}</span>` : '';
      el.setAttribute(
        'aria-label',
        `${(i % 9) + 1}列${1 + Math.floor(i / 9)}行 ${p ? color(p) + X.glyph(p) : '空位'}`,
      );
    });
    style();
  }
  function menu() {
    stop();
    game = editor = review = null;
    flipped = false;
    wood();
    paint();
    const saved = A.state;
    const summary =
      mode === 2
        ? `已破 ${stats.solved.length} / 30　·　红方连续将军制胜`
        : mode === 3
          ? '自选棋子和先行方，从摆好的局面同屏对弈。'
          : mode === 1
            ? '红方先手，可以随时翻转视角。'
            : '选择棋力和执子方，落子后自动保存。';
    panel.innerHTML =
      `<div class="modes">${names.map((n, i) => btn('mode' + i, n, mode === i ? 'gold' : '')).join('')}</div><small>${summary}</small>` +
      (mode === 0
        ? select('difficulty', levels, level, '电脑棋力') +
          row(
            btn('red', '执红先手', player > 0 ? 'gold' : ''),
            btn('black', '执黑后手', player < 0 ? 'gold' : ''),
          )
        : mode === 2
          ? select(
              'problem',
              MateBook.map(
                (_, i) =>
                  `${stats.solved.includes(i) ? '✓ ' : ''}第 ${i + 1} 局 · ${'一二三'[Math.floor(i / 10)]}步杀`,
              ),
              problem,
              '选局',
            )
          : '') +
      btn('start', mode === 3 ? '进入摆棋' : mode === 2 ? '挑战残局' : '开始对弈', 'gold') +
      (saved?.b && !saved.end
        ? btn('resume', `继续上局 · ${names[saved.mode]} ${saved.frames.length} 手`)
        : '') +
      row(btn('daily', '每日残局'), btn('history', '历史战绩'), btn('skin', '棋盘皮肤'));
    names.forEach(
      (_, i) =>
        ($('#mode' + i).onclick = () => {
          mode = i;
          menu();
        }),
    );
    bind({
      red: () => {
        player = 1;
        menu();
      },
      black: () => {
        player = -1;
        menu();
      },
      difficulty: (e) => (level = +e.target.value),
      problem: (e) => (problem = +e.target.value),
      start: () => (mode === 3 ? edit() : start()),
      resume: () => start(saved),
      skin,
      history: historyList,
      daily: () => {
        mode = 2;
        problem = A.day % 30;
        start();
      },
    });
  }
  function skin() {
    stats.skin = ((stats.skin || 0) + 1) % 3;
    style();
    A.save();
    A.toast(['沉香木', '青玉', '水墨'][stats.skin]);
  }
  function historyList() {
    A.popup(
      '最近战绩',
      stats.history.length
        ? stats.history
            .map((h, i) => btn('past' + i, `${names[h.mode]} · ${A.escape(h.end)} · ${h.frames.length} 手`))
            .join('')
        : '<p>完成对局后，可在这里回看最近十局。</p>',
    );
    stats.history.forEach(
      (h, i) =>
        ($('#past' + i).onclick = () => {
          $('#popup').close();
          start(structuredClone(h), true);
        }),
    );
  }
  function start(saved = null, archive = false) {
    stop();
    game = saved || {
      ...normal(),
      mode,
      player,
      problem,
      level,
      frames: [],
      end: '',
      ...(mode === 2
        ? { b: MateBook[problem].board, node: MateBook[problem].line }
        : mode === 3
          ? editor
          : {}),
    };
    ({ mode, player, problem, level } = game);
    editor = null;
    review = null;
    flipped = mode === 0 && player < 0;
    wood();
    if (!archive) A.save(game);
    show();
    think();
  }
  function edit() {
    editor = { b: Array(90).fill(0), side: 1 };
    editor.b[4] = -1;
    editor.b[85] = 1;
    editor.b[49] = 7;
    editorPanel();
  }
  function editorPanel() {
    paint();
    panel.innerHTML =
      `<small>选好棋子再点棋盘。双方将帅须在九宫，不可照面或先将对手。</small><div class="tools-grid">${[1, -1].flatMap((s) => [1, 2, 3, 4, 5, 6, 7].map((i) => btn('pen' + (s * i + 7), color(s) + X.glyph(s * i), pen === s * i ? 'gold' : ''))).join('')}${btn('erase', '擦除', !pen ? 'gold' : '')}${btn('clear', '清空')}</div>` +
      row(btn('turn', color(editor.side) + '先行'), btn('layout', '初始阵型')) +
      row(btn('back', '返回'), btn('playEdit', '开始对弈', 'gold'));
    for (let i = -7; i <= 7; i++)
      if (i)
        $('#pen' + (i + 7)).onclick = () => {
          pen = i;
          editorPanel();
        };
    bind({
      erase: () => {
        pen = 0;
        editorPanel();
      },
      clear: () => {
        editor.b.fill(0);
        paint();
      },
      turn: () => {
        editor.side *= -1;
        editorPanel();
      },
      layout: () => {
        editor.b = X.start();
        paint();
      },
      back: menu,
      playEdit: () =>
        X.valid(editor.b, editor.side) && X.legal(editor.b, editor.side).length
          ? start()
          : A.toast('局面不合法或无棋可走，请调整棋子或先行方'),
    });
  }
  function show() {
    paint();
    const { b, side } = view(),
      frames = game.frames,
      n = frames.length,
      rev = review !== null,
      diff = X.score(b, 1),
      last = frames[(review ?? n) - 1];
    const status = rev
      ? `复盘 · ${review} / ${n} 手`
      : bot()
        ? '电脑思考中…'
        : `${color(side)}方走棋${X.check(b, side) ? ' · 将军！' : ''}`;
    panel.innerHTML =
      (game.end && !rev
        ? A.result(game.end, `${n} 手 · ${names[mode]}`)
        : `<div class="readout">${status}　·　${mode === 2 ? '残局 ' + (problem + 1) : mode === 0 ? levels[level] : names[mode]}<small>${tip ? '建议 ' + X.notation(b, tip) + ' · 点亮圈确认' : last ? color(last.side) + '方 ' + last.text : mode === 2 ? '连续将军，找到最短杀法' : '点选或拖动棋子'}${rev ? '' : `　·　${Math.abs(diff) < 65 ? '均势' : (diff > 0 ? '红' : '黑') + '优'}（估值）`}</small><div class="odds"><i style="width:${50 + 45 * Math.tanh(diff / 850)}%"></i></div></div>`) +
      (n
        ? `<div class="moves">${frames.map((f, i) => btn('step' + i, `${i + 1}. ${f.text}`, i + 1 === (review ?? n) ? 'gold' : '')).join('')}</div>`
        : '') +
      (rev
        ? row(btn('prev', '上一步', '', !review), btn('next', '下一步'), btn('live', '回到对局')) +
          btn('branch', '从这里继续 · ' + (mode === 2 ? '同屏双人' : '新分支'), 'gold')
        : game.end
          ? row(
              btn('restart', '再来一局'),
              mode === 2 ? btn('more', '下一题', 'gold') : '',
              btn('review', '复盘', '', !n),
            )
          : row(
              btn('undo', '悔棋', '', !n || (mode === 0 && player < 0 && n === 1)),
              btn('hint', '提示', '', !!bot()),
              btn('review', '复盘', '', !n),
              btn('resign', mode === 2 ? '重试' : '认输'),
            )) +
      `<div class="tools-grid">${btn('flip', '翻转')}${btn('view', stats.flat ? '立体' : '俯视')}${btn('alerts', alerts ? '关预警' : '受攻提示', alerts ? 'gold' : '')}${btn('effects', lights ? '特效开' : '特效关')}${btn('skin', '换肤')}${btn('home', '菜单')}</div>`;
    frames.forEach((_, i) => ($('#step' + i).onclick = () => seek(i + 1)));
    const list = $('.moves');
    if (list) {
      const item = list.querySelector('.gold');
      list.scrollTop = item ? item.offsetTop - list.querySelector('button').offsetTop : 0;
    }
    bind({
      flip,
      view: () => {
        stats.flat = !stats.flat;
        A.save();
        show();
      },
      skin,
      alerts: () => {
        alerts = !alerts;
        show();
      },
      effects: () => {
        lights = !lights;
        clearFx();
        show();
      },
      home: menu,
      restart: restart,
      more: () => {
        problem = (problem + 1) % 30;
        start();
      },
      review: () => seek(0),
      prev: () => seek(review - 1),
      next: () => seek(review + 1),
      live: () => seek(n),
      branch: () => {
        game = {
          ...game,
          ...view(),
          frames: frames.slice(0, review),
          end: '',
          mode: mode === 2 ? 1 : mode,
        };
        mode = game.mode;
        review = null;
        A.save(game);
        show();
        think();
      },
      undo: () => {
        stop();
        do {
          const f = frames.pop();
          Object.assign(game, { b: f.b, side: f.side, node: f.node, end: '' });
        } while (frames.length && bot());
        A.save(game);
        show();
        think();
      },
      hint: () => {
        if (mode === 2) suggest(game.node.m);
        else search(true);
      },
      resign: () => {
        if (mode === 2) return restart();
        A.popup('确认认输？', btn('confirm', '认输并结束本局'));
        $('#confirm').onclick = () => {
          $('#popup').close();
          finish(color(mode === 0 ? player : side) + '方认输');
        };
      },
    });
  }
  function restart() {
    if (mode === 3) {
      editor = game.frames[0] || game;
      editor = { b: editor.b, side: editor.side };
    }
    start();
  }
  function seek(i) {
    stop();
    review = i >= game.frames.length ? null : Math.max(i, 0);
    show();
    think();
  }
  function finish(text, mate = false) {
    stop();
    game.end = text;
    if (mode === 2) {
      if (!stats.solved.includes(problem)) stats.solved.push(problem);
      A.award('破阵 · 首次解局');
      if (stats.solved.length === 30) A.award('三十局全破');
    } else if (mode === 0 && text.startsWith(color(player) + '方胜'))
      A.award('胜过电脑 · ' + levels[level]);
    stats.history = [structuredClone(game), ...stats.history].slice(0, 10);
    A.save(game);
    show();
    if (mate) {
      celebrate(color(-game.side), game.frames.at(-1).text, game.frames.length);
      return;
    }
    if (lights) {
      banner.hidden = false;
      banner.style.top = '50%';
      banner.style.opacity = 1;
      banner.textContent = text;
      timer = setTimeout(clearFx, 1400);
    }
  }
  function suggest(m) {
    if (!m) return;
    tip = m;
    sel = m[0];
    show();
  }
  function searchWorker() {
    if (location.protocol !== 'file:') return new Worker('../arcade/search.js?v=20');
    // Avoid an importScripts request across opaque file origins in unpacked copies.
    const script = `const X=(${createXiangqi.toString()})(); self.onmessage=({data:{board,side,level}})=>self.postMessage(X.analyze(board,side,level));`;
    const url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
    try {
      return new Worker(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function search(hint) {
    if (busy) return;
    busy = true;
    const { b, side } = game;
    const done = (m) => {
      worker?.terminate();
      worker = null;
      busy = false;
      const apply = () => (hint ? suggest(m) : move(m));
      if (A.paused) held = apply;
      else apply();
    };
    const fallback = () => done(X.choose(b, side, 1));
    try {
      worker = searchWorker();
      worker.onmessage = (e) => done(e.data.move);
      worker.onerror = (e) => {
        e.preventDefault();
        fallback();
      };
      worker.postMessage({ board: b, side, level: hint ? Math.max(2, level) : level });
    } catch {
      fallback();
    }
  }
  function think() {
    if (!bot() || busy || held) return;
    if (A.paused) {
      held = think;
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (A.paused) {
        held = think;
        return;
      }
      if (mode === 2) {
        const moves = Object.keys(game.node.replies);
        move(moves[0].split(',').map(Number));
      } else search(false);
    }, 350);
  }
  A.onPause((v) => {
    if (!v && held) {
      const act = held;
      held = null;
      act();
    }
  });
  function move(m) {
    const { b, side, node, frames } = game,
      [i, j] = m;
    if (mode === 2 && side === 1 && String(node.m) !== String(m)) {
      A.toast('这步不能完成目标连杀，再试试');
      sel = tip = null;
      paint();
      return;
    }
    frames.push({ b, side, m, node, text: X.notation(b, m) });
    if (mode === 2 && side < 0) game.node = node.replies[m];
    game.b = X.move(b, m);
    game.side = -side;
    sel = tip = null;
    if (!X.legal(game.b, -side).length)
      return finish(
        color(side) + '方胜 · ' + (X.check(game.b, -side) ? '绝杀' : '困毙'),
        X.check(game.b, -side),
      );
    if (frames.filter((f) => f.side === -side && String(f.b) === String(game.b)).length >= 2)
      return finish('三次重复 · 和棋');
    A.save(game);
    show();
    A.effect(b[j] ? 'heavy' : 'wood', 0.48);
    if (lights && !A.reduced) {
      const dx = cells[i].offsetLeft - cells[j].offsetLeft,
        dy = cells[i].offsetTop - cells[j].offsetTop;
      cells[j].firstChild.animate(
        [{ transform: `translate3d(${dx}px,${dy}px,3cqw)` }, { transform: 'translateZ(1.25cqw)' }],
        { duration: 180 },
      );
      if (b[j]) burst(i, j, b[i]);
    }
    think();
  }
  function tap(i) {
    if (editor) {
      editor.b[i] = pen;
      paint();
      return;
    }
    if (!game) {
      A.toast('请先选择模式并开始对弈');
      return;
    }
    if (game.end || review !== null || busy || bot() || A.paused) return;
    const { b, side } = game;
    if (sel !== null && X.legal(b, side, sel).some((m) => m[1] === i)) {
      move([sel, i]);
      return;
    }
    sel = sel !== i && b[i] * side > 0 ? i : null;
    tip = null;
    show();
  }
  cells.forEach((el, i) => {
    el.onclick = (e) => {
      if (e.detail === 0) tap(i);
    };
    el.onpointerdown = (e) => {
      if (e.button || drag) return;
      el.setPointerCapture(e.pointerId);
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        i,
        can: game && !game.end && !busy && !bot() && review === null && game.b[i] * game.side > 0,
      };
    };
    el.onpointermove = (e) => {
      if (drag?.id !== e.pointerId || !drag.can) return;
      let x = e.clientX - drag.x,
        y = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(x, y) < 7) return;
      if (!drag.moved) {
        sel = i;
        paint();
        drag.moved = true;
      }
      el.classList.add('dragging');
      el.style.transform = `translate(${x}px,${y}px)`;
    };
    el.onpointercancel =
      el.onlostpointercapture =
      el.onpointerup =
        (e) => {
          if (drag?.id !== e.pointerId) return;
          const d = drag;
          drag = null;
          el.style.transform = '';
          el.classList.remove('dragging');
          if (e.type !== 'pointerup') return;
          const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.sq');
          if (target && (d.moved || +target.dataset.square === i)) tap(+target.dataset.square);
        };
  });
  setupFinale();
  A.guide(
    '<p>受攻提示用红点标出可被吃的棋子；估值按子力和位置计算，不是胜率。点击棋谱可跳到该手。残局只接受目标步数内的连续将军。</p>',
  );
  menu();
})();
