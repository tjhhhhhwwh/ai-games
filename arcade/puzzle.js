'use strict';
(() => {
  const A = Arcade,
    B = Boards,
    { game, stage, panel, stats, btn, bind, row, select, $ } = A;
  const pairs = game === 'pairs',
    lights = game === 'lights',
    trail = game === 'trail';
  const names = [
    '小丑鱼',
    '月光水母',
    '珊瑚蟹',
    '蓝鲸',
    '玫瑰海星',
    '绿海龟',
    '蝴蝶鱼',
    '紫晶水母',
    '帝王蟹',
    '白鲸',
    '金砂海星',
    '棱皮龟',
    '蓝吊鱼',
    '桃花水母',
    '蓝花蟹',
    '独角鲸',
    '薄荷海星',
    '赤蠵龟',
  ];
  const shapes = [
    '<path d="M69 47L96 26L91 53L97 75L68 60Z M35 34L46 16L67 39"/><ellipse cx="43" cy="52" rx="34" ry="24"/><path d="M36 31Q26 48 38 74M61 34Q53 51 63 70" stroke="#fffae9" stroke-width="8" fill="none"/><circle cx="22" cy="48" r="5" fill="#112944"/>',
    '<path d="M19 55C13 -4 87 -4 81 55Q73 65 65 54Q57 69 48 55Q40 67 34 55Q25 66 19 55"/><path d="M26 57Q41 70 29 81M47 59Q59 70 43 91M69 58Q57 75 74 85" stroke="currentColor" stroke-width="6" fill="none"/><path d="M30 33Q38 18 52 21" stroke="#fff9" stroke-width="6" fill="none"/><circle cx="37" cy="46" r="4" fill="#0c2239"/><circle cx="57" cy="46" r="4" fill="#0c2239"/>',
    '<path d="M28 57L9 36L4 18L15 25L23 15L25 36L40 48M71 57L91 36L96 18L85 25L77 15L75 36L60 48"/><path d="M30 56L10 60L7 77M34 66L21 72L19 85M70 56L90 60L93 77M66 66L79 72L81 85" fill="none" stroke="currentColor" stroke-width="6"/><ellipse cx="50" cy="55" rx="30" ry="21"/><circle cx="38" cy="49" r="5" fill="#162038"/><circle cx="62" cy="49" r="5" fill="#162038"/>',
    '<path d="M77 50Q64 13 26 28C-7 39 4 88 51 78Q86 73 84 42L97 22L81 29L64 18Z"/><path fill="#f0fbff" d="M9 57Q34 71 70 59Q29 96 9 57"/><circle cx="25" cy="48" r="4.5" fill="#112539"/><path d="M50 54L60 80L39 62"/>',
    '<path d="M50 5L63 35L97 40L71 61L78 93L50 74L21 93L29 61L3 40L38 35Z"/><circle cx="40" cy="50" r="4.5" fill="#2e2544"/><circle cx="60" cy="50" r="4.5" fill="#2e2544"/><path d="M43 60Q50 66 57 60" fill="none" stroke="#fff" stroke-width="3"/>',
    '<path d="M43 44Q-5 -1 10 49L34 59L26 83L45 78L50 93L55 78L74 83L66 59L90 49Q105 -1 57 44"/><circle cx="50" cy="21" r="15"/><circle cx="44" cy="17" r="3" fill="#122"/><circle cx="56" cy="17" r="3" fill="#122"/><ellipse cx="50" cy="55" rx="24" ry="28" stroke="#f1ffd7" stroke-width="4"/><path d="M50 35L67 48L60 68H40L33 48Z" fill="#0b31496e"/>',
  ];
  function animal(i) {
    const hue = [26, 181, 8, 203, 346, 144, 53, 268, 334, 192, 47, 218, 209, 320, 195, 235, 169, 15][i];
    return `<svg viewBox="0 0 100 100" style="color:hsl(${hue} 89% ${i === 9 ? 92 : 65}%)" aria-hidden="true"><g transform="${i >= 6 && i < 12 ? 'translate(100 0) scale(-1 1)' : ''}">${shapes[i % 6]}${i === 15 ? '<path d="M22 36L4 4L13 43" fill="#fffbd5"/>' : ''}</g></svg>`;
  }
  const chapters = lights
    ? ['初潮 · 十字灯', '折光 · 棱镜', '双生 · 共鸣']
    : trail
      ? ['近地港', '单行星带', '虫洞走廊']
      : ['自由潜水', '限时寻宝', '漂移潮汐'];
  stats.best ??= {};
  stats.stars ??= {};
  stats.found ??= [];
  let level = 0,
    mode = 0,
    w = 4,
    s,
    playing = false,
    tip = -1,
    hover = -1,
    previous = performance.now(),
    untilSave = 0,
    drag = null;
  const levelName = (n) => `第 ${n + 1} 关　${'★'.repeat(stats.stars[n] || 0)}`;
  function create(daily = false) {
    let t = pairs
      ? {
          w,
          deck: B.deck(w, daily ? A.day : Date.now()),
          open: [],
          done: [],
          tries: 0,
          combo: 0,
          score: 0,
          preview: 3,
          clock: w === 4 ? 60 : 130,
          lock: 0,
        }
      : lights
        ? B.lamps(level)
        : B.route(level);
    return { ...t, mode, level, daily, hints: 0 };
  }
  function menu() {
    playing = false;
    A.scene('menu');
    s = create();
    tip = hover = -1;
    paint();
    const total = Object.values(stats.stars).reduce((a, b) => a + b, 0);
    panel.innerHTML =
      row(
        ...chapters.map((v, i) =>
          btn('mode' + i, pairs ? v.slice(0, 2) : `第${'一二三'[i]}章`, mode === i ? 'gold' : ''),
        ),
      ) +
      (pairs
        ? row(
            btn('small', '浅海 4 × 4', w === 4 ? 'gold' : ''),
            btn('large', '深渊 6 × 6', w === 6 ? 'gold' : ''),
          )
        : select(
            'level',
            Array.from({ length: 8 }, (_, i) => levelName(i + mode * 8)),
            level % 8,
            chapters[mode],
          )) +
      `<div class="readout">${pairs ? chapters[mode] + ' · 图鉴 ' + stats.found.length + '/18' : `星章 ${total} / 72　·　${lights ? '最少 ' + s.par + ' 步' : s.path.length + ' 座港口'}`}<small>${guide()}　${pairs ? '最佳 ' + (stats.best[mode + '-' + w] || 0) + ' 分' : ''}</small></div>` +
      btn('start', pairs ? '开始潜水' : '开始挑战', 'gold') +
      (A.state && !A.state.end ? btn('resume', '继续上局') : '') +
      row(btn('daily', '每日挑战'), pairs ? btn('album', '海洋图鉴') : btn('progress', '章节进度'));
    chapters.forEach(
      (_, i) =>
        ($('#mode' + i).onclick = () => {
          mode = i;
          level = mode * 8;
          menu();
        }),
    );
    bind({
      level: (e) => {
        level = mode * 8 + Number(e.target.value);
        menu();
      },
      small: () => {
        w = 4;
        menu();
      },
      large: () => {
        w = 6;
        menu();
      },
      start: () => start(),
      daily: () => {
        level = A.day % 24;
        mode = pairs ? A.day % 3 : Math.floor(level / 8);
        w = 4;
        start(create(true));
      },
      resume: () => start(A.state),
      album,
      progress: () =>
        A.popup(
          '章节进度',
          chapters
            .map(
              (ch, i) =>
                `<p>${ch}　${Array.from({ length: 8 }, (_, j) => stats.stars[i * 8 + j] || 0).join(' · ')} 星</p>`,
            )
            .join(''),
        ),
    });
  }
  function guide() {
    return pairs
      ? [
          '开局记忆 3 秒，连续配对得分翻倍。',
          '在氧气耗尽前找齐所有配对。',
          '配对失败后，未翻开的牌循环移动一格。',
        ][mode]
      : lights
        ? [
            '翻转自己与上下左右，点亮全部灯。',
            '菱形棱镜翻转自身和四个斜角。',
            '点击带环的灯，远端同伴也会翻转。',
          ][mode]
        : [
            '一笔走完所有星港，最后抵达旗标。',
            '按箭头方向离开，拾取闪电补给 5 能量。',
            '从紫色入口跃迁到蓝色出口，无法逆行。',
          ][mode];
  }
  function album() {
    A.popup(
      '海洋图鉴 · ' + stats.found.length + '/18',
      '<div class="album">' +
        names
          .map((n, i) => `<div>${stats.found.includes(i) ? animal(i) + n : '◇<br>未发现'}</div>`)
          .join('') +
        '</div>',
    );
  }
  function start(t = create()) {
    s = t;
    ({ mode, level, w } = t);
    playing = true;
    A.effect('start');
    tip = hover = -1;
    previous = performance.now();
    draw();
  }
  function paint() {
    let visible = pairs ? null : lights && hover >= 0 ? B.field(s, hover) : [];
    let pathLines = '';
    if (trail) {
      let points = playing ? s.visited : s.path.slice(0, Math.min(6, s.path.length - 1));
      let xy = (i) => `${(i % s.w) + 0.5},${Math.floor(i / s.w) + 0.5}`;
      pathLines = `<svg class="routeLines" viewBox="0 0 ${s.w} ${s.w}"><polyline points="${points.map(xy).join(' ')}"/></svg>`;
    }
    const cells = Array.from({ length: s.w ** 2 }, (_, i) => {
      let cls = 'tile',
        text = '',
        label = '';
      if (pairs) {
        const animalId = s.deck[i],
          seen =
            s.done.includes(i) ||
            s.open.includes(i) ||
            (playing ? s.preview > 0 : i % 4 === 0 || i % 4 === 3 || i === 5 || i === 10);
        cls += seen ? ' face' : ' back';
        if (s.done.includes(i)) cls += ' matched';
        label = seen ? names[animalId] : '暗牌';
        text = seen ? animal(animalId) : '<span>✧</span>';
      } else if (lights) {
        const special = s.prisms.includes(i),
          twin = s.twins.includes(i);
        cls +=
          (s.lit[i] ? ' lit' : '') +
          (special ? ' prism' : '') +
          (twin ? ' twin' : '') +
          (visible.includes(i) ? ' range' : '');
        label = (special ? '棱镜' : twin ? '共鸣灯' : '灯') + (s.lit[i] ? '亮' : '暗');
        text = `<span>${special ? '◇' : twin ? '◎' : '✦'}</span>`;
      } else {
        const visited = playing ? s.visited : s.path.slice(0, 6),
          arr = s.arrows[i];
        cls += !s.path.includes(i) ? ' reef' : visited.includes(i) ? ' passed' : '';
        if (i === visited.at(-1)) cls += ' here';
        if (s.warp.includes(i)) cls += i === s.warp[0] ? ' portal' : ' exit';
        text = !s.path.includes(i)
          ? ''
          : i === visited.at(-1)
            ? '➤'
            : i === s.path.at(-1)
              ? '⚑'
              : s.warp.includes(i)
                ? '◎'
                : arr !== undefined
                  ? { 1: '→', '-1': '←', [s.w]: '↓', [-s.w]: '↑' }[arr - i]
                  : s.fuel.includes(i)
                    ? 'ϟ'
                    : '•';
        label = s.path.includes(i) ? '星港 ' + text : '陨石';
        if (i === visited.at(-1) && arr !== undefined)
          text = { 1: '→', '-1': '←', [s.w]: '↓', [-s.w]: '↑' }[arr - i];
        text = `<span>${text}</span>`;
      }
      return `<button class="${cls}${i === tip ? ' marked' : ''}" data-i="${i}" aria-label="${Math.floor(i / s.w) + 1}行${(i % s.w) + 1}列 ${label}" ${!playing || s.end ? 'disabled' : ''}>${text}</button>`;
    }).join('');
    stage.innerHTML = `<div class="game-grid" style="--n:${s.w}">${pathLines}${cells}</div>`;
  }
  function status() {
    if (pairs)
      return `${s.done.length / 2} / ${s.deck.length / 2} 对　·　${s.score} 分　×${s.combo}${s.preview > 0 ? '　记忆 ' + Math.ceil(s.preview) + 's' : mode === 1 ? '　' + Math.ceil(s.clock) + 's' : ''}`;
    return lights
      ? `第 ${level + 1} 关 · ${s.moves.length}/${s.limit} 步　亮 ${s.lit.filter(Boolean).length}/${s.lit.length}`
      : `第 ${level + 1} 关 · ${s.visited.length}/${s.path.length} 港　能量 ${s.energy}`;
  }
  function draw() {
    paint();
    A.save(s);
    A.scene(s.end ? 'done' : 'play');
    const win = s.end === 'won';
    panel.innerHTML =
      (s.end
        ? A.result(
            win
              ? pairs
                ? '潜水成功'
                : '闯关成功　' + '★'.repeat(s.stars)
              : pairs
                ? '氧气耗尽'
                : '步数用尽',
            status(),
          )
        : `<div class="readout"><b id="score">${status()}</b><small>${guide()}</small></div>`) +
      (win && !pairs && level < 23 ? btn('next', '下一关', 'gold') : '') +
      (!s.end && !pairs
        ? row(
            btn('undo', '撤回', '', lights ? !s.moves.length : s.visited.length <= 1),
            btn('hint', '提示'),
          )
        : '') +
      row(btn('retry', '重新开始'), pairs ? btn('album', '图鉴') : '', btn('home', '菜单'));
    bind({
      home: menu,
      retry: () => start(create(s.daily)),
      album,
      next: () => {
        level++;
        mode = Math.floor(level / 8);
        start();
      },
      undo: () => {
        A.effect('undo');
        if (lights) B.toggle(s, s.moves.pop());
        else B.undo(s);
        tip = -1;
        draw();
      },
      hint: () => {
        A.effect('hint');
        s.hints++;
        if (lights) {
          let ans = B.solve(s);
          if (ans.length + s.moves.length > s.limit) A.toast('剩余步数不足，建议先撤回');
          tip = ans[0];
        } else {
          const wrong = s.visited.findIndex((p, i) => p !== s.path[i]);
          if (wrong !== -1) {
            A.toast('先撤回到高亮港，再沿推荐路线前进');
            tip = s.path[wrong - 1];
          } else tip = s.path[s.visited.length];
        }
        draw();
      },
    });
  }
  function finish() {
    s.end = 'won';
    A.effect('win', 0.5);
    s.stars = Math.max(1, 3 - (s.hints ? 1 : 0) - (lights ? s.moves.length > s.par : s.undo > 0));
    if (pairs) {
      let k = mode + '-' + w;
      stats.best[k] = Math.max(stats.best[k] || 0, s.score);
      if (stats.found.length === 18) A.award('深海博物学家');
    } else stats.stars[level] = Math.max(s.stars, stats.stars[level] || 0);
    A.award(pairs ? chapters[mode] + ' · 满载而归' : chapters[mode] + ' · 破局');
    if (Object.keys(stats.stars).length === 24) A.award('全章通关');
  }
  function tap(i) {
    if (!playing || s.end || A.paused) return;
    tip = hover = -1;
    if (pairs) {
      if (s.preview > 0 || s.lock > 0 || s.open.includes(i) || s.done.includes(i)) return;
      if (!s.open.length) A.effect('flip');
      s.open.push(i);
      if (s.open.length === 2) {
        s.tries++;
        let [a, b] = s.open;
        if (s.deck[a] === s.deck[b]) {
          s.combo++;
          s.score += s.combo === 1 ? 100 : 200;
          s.done.push(a, b);
          s.open = [];
          if (!stats.found.includes(s.deck[i])) stats.found.push(s.deck[i]);
          if (s.done.length === s.deck.length) finish();
          else A.effect(s.combo > 1 ? 'combo' : 'match');
        } else {
          s.combo = 0;
          s.lock = 0.8;
          A.effect('miss', 0.28);
        }
      }
    } else if (lights) {
      s.moves.push(i);
      B.toggle(s, i);
      if (s.lit.every(Boolean)) finish();
      else if (s.moves.length === s.limit) {
        s.end = 'lost';
        A.effect('lose');
      } else A.effect(s.lit[i] ? 'on' : 'off', 0.33);
    } else {
      const back = i === s.visited.at(-2);
      if (back) B.undo(s);
      else if (!B.travel(s, i)) return;
      if (s.visited.length === s.path.length) finish();
      else if (!s.path.some((p) => B.travel({ ...s, visited: [...s.visited] }, p))) {
        A.effect('blocked');
        A.toast('前路不通，可以撤回或查看提示');
      } else A.effect(back ? 'undo' : s.fuel.includes(i) ? 'fuel' : s.warp[0] === i ? 'warp' : 'port', 0.31);
    }
    draw();
  }
  const index = (e) => e.target.closest('[data-i]')?.dataset.i;
  stage.onclick = (e) => {
    if (index(e) !== undefined && (!trail || e.detail === 0)) tap(+index(e));
  };
  stage.onpointerdown = (e) => {
    if (!trail || !playing || index(e) === undefined) return;
    drag = e.pointerId;
    stage.setPointerCapture(drag);
    tap(+index(e));
  };
  stage.onpointermove = (e) => {
    if (!playing || s.end) return;
    if (trail && drag === e.pointerId) {
      let target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]');
      if (target) tap(+target.dataset.i);
    }
    if (lights && e.pointerType === 'mouse') {
      let i = Number(index(e) ?? -1);
      if (i === hover) return;
      hover = i;
      const range = i < 0 ? [] : B.field(s, i);
      stage.querySelectorAll('.tile').forEach((el, k) => el.classList.toggle('range', range.includes(k)));
    }
  };
  stage.onlostpointercapture = stage.onpointerup = stage.onpointercancel = () => (drag = null);
  stage.onpointerleave = () => {
    if (lights) {
      hover = -1;
      stage.querySelectorAll('.range').forEach((el) => el.classList.remove('range'));
    }
  };
  A.onPause((v) => {
    previous = performance.now();
    if (v && playing) A.save(s);
  });
  if (pairs)
    setInterval(() => {
      const now = performance.now(),
        dt = Math.min(0.25, (now - previous) / 1000);
      previous = now;
      if (!playing || s.end || A.paused) return;
      if (s.preview > 0) {
        s.preview -= dt;
        if (s.preview <= 0) paint();
      } else {
        if (mode === 1) {
          s.clock -= dt;
          if (s.clock <= 0) {
            s.clock = 0;
            s.end = 'lost';
            A.effect('lose');
            draw();
            return;
          }
        }
        if (s.lock > 0) {
          s.lock -= dt;
          if (s.lock <= 0) {
            s.open = [];
            if (mode === 2) {
              let indexes = s.deck.map((_, i) => i).filter((i) => !s.done.includes(i)),
                cards = indexes.map((i) => s.deck[i]);
              indexes.forEach((i, k) => (s.deck[i] = cards[(k + cards.length - 1) % cards.length]));
              A.effect('tide');
              A.toast('潮水移动 · 暗牌顺移一格');
            }
            draw();
          }
        }
      }
      if (now > untilSave) {
        untilSave = now + 1500;
        A.save(s);
      }
      $('#score').textContent = status();
    }, 100);
  A.guide(
    pairs
      ? '<p>第一次配对得 100 分，连击每对 200 分。失误后连击归零。限时模式浅海 60 秒、深渊 130 秒。</p>'
      : `<p>${lights ? '普通灯翻转十字，棱镜只翻转自身和四个对角。共鸣灯也会切换另一盏共鸣灯。最少步数过关可获三星。' : '闪电补给 5 能量。虫洞只能从紫色进入，蓝色离开。沿原路回退可以撤销。不撤回通关可获三星。'}使用提示少一星。</p>`,
  );
  menu();
})();
