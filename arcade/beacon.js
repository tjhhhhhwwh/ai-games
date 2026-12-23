'use strict';
(() => {
  const stage = document.querySelector('.stage'),
    panel = document.querySelector('#panel');
  stage.innerHTML = `<canvas width="960" height="760" aria-label="雾灯骑士与守塔人战斗场景"></canvas>`;
  const canvas = stage.firstChild,
    c = canvas.getContext('2d');
  const foes = [
    ['盐雾渡口', '潮鬼', 16, [5, 0, 9]],
    ['碎镜湾', '礁石卫', 23, [9, 4, 0, 12]],
    ['鸦桥', '夜鸦', 26, [5, 7, 10, 0]],
    ['沉钟庭', '执钟人', 32, [12, 0, 15, 6]],
    ['长夜灯塔', '无光侯', 45, [6, 14, 8, 0, 19]],
  ];
  const weapons = ['雾银剑', '返潮盾', '灯芯石'];
  let level, hp, max, enemy, round, power, atk, armor, drain, items, phase, log;
  const nextHit = () => foes[level][3][round % foes[level][3].length];
  function room() {
    round = 0;
    enemy = foes[level][2];
    phase = 'fight';
    log = '远方传来钟声，' + foes[level][1] + '挡住了去路。';
    render();
  }
  function reset() {
    level = armor = power = drain = 0;
    hp = max = 38;
    atk = 6;
    items = [];
    room();
  }
  function bar(x, y, val, total, color) {
    c.fillStyle = '#06111c';
    c.fillRect(x, y, 340, 17);
    c.fillStyle = color;
    c.fillRect(x, y, (340 * val) / total, 17);
  }
  function text(x, y, str, size, col = '#ffe3af', align = 'left') {
    c.font = `bold ${size}px system-ui`;
    c.fillStyle = col;
    c.textAlign = align;
    c.fillText(str, x, y);
  }
  function paint() {
    const [area, foe, life] = foes[level];
    c.save();
    c.translate(0, 83);
    c.scale(1, 1.45);
    paintWorld(canvas, 'RPG', `beacon${level}`);
    c.restore();
    const g = c.createLinearGradient(0, 0, 0, 760);
    g.addColorStop(0, '#091427');
    g.addColorStop(0.34, '#0a142126');
    g.addColorStop(0.76, '#0a1323a8');
    g.addColorStop(1, '#050f20');
    c.fillStyle = g;
    c.fillRect(0, 0, 960, 760);
    function poly(points, color) {
      c.fillStyle = color;
      c.beginPath();
      for (let [x, y] of points) c.lineTo(x, y);
      c.closePath();
      c.fill();
    }
    function actor(x, evil) {
      let hue = evil ? ['#ff9167', '#fbdc7e', '#e599ff', '#ffa25e', '#ff6665'][level] : '#6cfbff';
      c.save();
      c.translate(x, 590);
      if (evil) c.scale(-1 - level * 0.075, 1 + level * 0.075);
      c.fillStyle = '#050a13ad';
      c.beginPath();
      c.ellipse(0, 2, 141, 16, 0, 0, 7);
      c.fill();
      poly(
        [
          [-38, -151],
          [34, -146],
          [61, -4],
          [23, -5],
          [4, -72],
          [-33, -5],
          [-66, -3],
        ],
        '#070f1d',
      );
      poly(
        [
          [-39, -169],
          [-94, -53],
          [-162, -21],
          [-87, -25],
          [-115, -8],
          [-12, -21],
          [24, -158],
        ],
        evil ? '#7c2540' : '#12617e',
      );
      poly(
        [
          [-44, -143],
          [-139, -30],
          [-81, -45],
        ],
        hue + '73',
      );
      poly(
        [
          [-38, -165],
          [-19, -212],
          [29, -206],
          [51, -166],
          [23, -137],
          [64, -109],
          [17, -64],
          [-35, -89],
          [-68, -132],
        ],
        '#121929',
      );
      poly(
        [
          [-38, -165],
          [-19, -212],
          [29, -206],
          [-20, -188],
        ],
        '#72869f',
      );
      poly(
        [
          [-67, -133],
          [-28, -153],
          [16, -138],
          [-13, -103],
        ],
        '#41516b',
      );
      if (evil)
        poly(
          [
            [-32, -174],
            [-64, -254],
            [-8, -210],
            [16, -252],
            [27, -208],
            [61, -242],
            [41, -176],
          ],
          '#28172e',
        );
      c.shadowColor = hue;
      c.shadowBlur = 17;
      poly(
        [
          [4, -177],
          [46, -182],
          [14, -166],
        ],
        hue,
      );
      poly(
        [
          [47, -83],
          [145, -207],
          [83, -87],
          [50, -58],
        ],
        hue,
      );
      poly(
        [
          [53, -84],
          [145, -207],
          [61, -80],
        ],
        '#fff',
      );
      poly(
        [
          [30, -109],
          [92, -52],
          [26, -86],
        ],
        '#e8b477',
      );
      if (evil) {
        for (let j = 0; j <= level; j++) {
          c.beginPath();
          c.arc(-60 - j * 13, -192 - j * 9, 5, 0, 7);
          c.fillStyle = hue;
          c.fill();
        }
      }
      c.restore();
    }
    actor(231, false);
    if (enemy > 0) actor(738, true);
    text(480, 60, `第 ${level + 1} 幕  /  ${area}`, 34, '#ffe1a4', 'center');
    text(45, 125, `雾灯骑士   ${hp} / ${max}`, 29, '#adf4ff');
    text(915, 125, `${foe}   ${enemy} / ${life}`, 29, '#ffd5bd', 'right');
    bar(45, 145, hp, max, '#65f2e5');
    bar(575, 145, enemy, life, '#ff805a');
    text(
      480,
      669,
      phase === 'fight'
        ? nextHit()
          ? `敌意  ·  ${nextHit() >= 9 ? '重击' : '突刺'}  ${nextHit()}`
          : '敌意  ·  蓄力（本回合不攻击）'
        : phase === 'loot'
          ? '战斗胜利 · 选择遗物'
          : phase === 'won'
            ? '长夜已尽 · 灯塔重燃'
            : '雾灯熄灭',
      35,
      '#fff2cc',
      'center',
    );
    text(
      480,
      725,
      `灯能   ${'◆ '.repeat(power)}${'◇ '.repeat(3 - power)}    /    攻击 ${atk}    护甲 ${armor}`,
      26,
      '#b4d9ed',
      'center',
    );
  }
  function render() {
    paint();
    const button = (id, t, disabled = false) =>
      `<button data-do="${id}" ${disabled ? 'disabled' : ''}>${t}</button>`;
    panel.innerHTML = `<div class="readout" role="status">${log}<small>${items.join(' · ') || '旅途刚刚开始'}</small></div>${phase === 'fight' ? `<div class="lineup">${button('cut', '挥刀 ' + atk)}${button('guard', '迎击')}${button('fire', '灯焰 ' + (atk * 3 + 2), power < 3)}</div><small>挥刀 +1 能量；迎击格挡 8 点并 +2 能量，遇重击反伤 5 点。灯焰消耗 3 能量并回复 4 点生命。</small>` : phase === 'loot' ? weapons.map((s, i) => button(i, s + ' · ' + ['攻击 +2', '护甲 +2', '上限 +6，挥刀吸血 +1'][i])).join('') : ''}${button('reset', phase === 'fight' ? '重新冒险' : '从头再来')}`;
  }
  panel.onclick = (e) => {
    let act = e.target.dataset.do;
    if (!act) return;
    if (act === 'reset') {
      reset();
      return;
    }
    if (phase === 'loot') {
      items.push(weapons[act]);
      if (act === '0') atk += 2;
      else if (act === '1') armor += 2;
      else {
        drain++;
        max += 6;
        hp += 6;
      }
      hp = Math.min(max, hp + 6);
      level++;
      room();
      return;
    }
    if (phase !== 'fight') return;
    let incoming = nextHit(),
      guard = act === 'guard',
      fire = act === 'fire';
    if (fire && power < 3) return;
    let dmg = guard ? (incoming >= 9 ? 5 : 0) : fire ? atk * 3 + 2 : atk;
    enemy = Math.max(0, enemy - dmg);
    power = fire ? 0 : Math.min(3, power + (guard ? 2 : 1));
    hp = Math.min(max, hp + (guard ? 0 : fire ? 4 : drain));
    let taken = enemy ? Math.max(0, incoming - armor - (guard ? 8 : 0)) : 0;
    hp = Math.max(0, hp - taken);
    round++;
    log = `造成 ${dmg} 点伤害，承受 ${taken} 点伤害。`;
    if (!enemy) {
      phase = level === 4 ? 'won' : 'loot';
      log =
        phase === 'won'
          ? `灯火照亮归途。你带着 ${hp} 点生命走出了长夜。`
          : '敌人消散了。选一件遗物并回复 6 点生命。';
    } else if (!hp) {
      phase = 'lost';
      log = '倒在了' + foes[level][0] + '。看准重击再迎击。';
    }
    render();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      canvas.animate(
        [
          { filter: 'brightness(1.55)', transform: 'translateY(4px)' },
          { filter: 'none', transform: 'none' },
        ],
        { duration: 280 },
      );
  };
  reset();
})();
