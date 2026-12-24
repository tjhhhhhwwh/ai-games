'use strict';
(() => {
  const A = Arcade,
    Q = Quest,
    { stage, panel, stats, $, btn, row, select, bind } = A;
  let s = null,
    job = 0,
    difficulty = 0;
  stats.book ??= [];
  stats.enemies ??= [];
  stats.kills ??= 0;
  stats.wins ??= 0;
  const regions = ['灰烬渡口', '暮鸦城', '长夜灯塔'],
    labels = ['普通', '危途', '噩梦'];
  const jobName = (i) => Q.jobs[i].name,
    enemyName = (e) => (e.elite ? '精英 · ' : '') + Q.foes[e.id][0];
  const art = (id, enemy = false, big = false) => {
    const hue = enemy
      ? ['#ff8c64', '#ffd084', '#ce9aff', '#fe84c5', '#ff635e', '#ff4036'][id]
      : Q.jobs[id].color;
    const head = enemy
      ? `<path fill="#251729" d="M-37 -162L-40 -220L-12 -195L6 -227L20 -197L52 -216L35 -147L0 -135Z"/><path fill="${hue}" d="M-39 -218L-18 -184L-1 -193L19 -180L51 -214L33 -165L-22 -164Z"/>`
      : `<path fill="#142035" d="M-44 -155L-21 -201L15 -209L43 -173L25 -135L-13 -126Z"/><path fill="#6490ae" d="M-45 -150L-21 -202L15 -209L-10 -180Z"/><path fill="${hue}" d="M-23 -201L14 -210L43 -172L16 -186Z"/>`;
    const weapons = [
      `<path fill="#dbfaff" d="M75 -63L137 -196L144 -170L87 -54Z"/><path fill="${hue}" d="M84 -58L137 -196L144 -170Z"/><path stroke="#d49b54" stroke-width="9" d="M56 -84L107 -58M82 -70L64 -29"/>`,
      `<path stroke="#ad8153" stroke-width="9" d="M72 -3L100 -186"/><path fill="${hue}" d="M86 -188L107 -235L122 -192L101 -166Z"/><circle cx="104" cy="-196" r="37" fill="none" stroke="${hue}" stroke-width="2"/>`,
      `<path stroke="#d9b980" stroke-width="7" fill="none" d="M72 -200Q154 -112 70 -25"/><path stroke="${hue}" stroke-width="2" fill="none" d="M72 -200L28 -114L70 -25M28 -114H157"/>`,
      `<path fill="#a67a42" d="M12 -109L65 -143L119 -112Q114 -37 65 -10Q12 -38 12 -109"/><path fill="#182a48" d="M23 -101L65 -132L107 -104L68 -24Z"/><path fill="${hue}" d="M50 -86L66 -110L83 -85L66 -53Z"/>`,
    ];
    return `<g transform="translate(${enemy ? 730 : 226} 507) scale(${enemy ? -1 : 1} 1)"><ellipse rx="125" ry="15" fill="#040b17aa"/><g class="${enemy ? 'villain' : 'knight'}"><g transform="scale(${big ? 1.26 : 1})">
 <path fill="${enemy ? '#631d3a' : '#164567'}" d="M-14 -151Q-87 -139 -110 -68L-195 -39L-128 -33L-154 -6L-28 -34L35 -92Z"/><path fill="${hue}" opacity=".77" d="M0 -150L-95 -107L-173 -61L-121 -74L-137 -50L-30 -103Z"/>
 <path fill="#0b1121" d="M-35 -107L-70 -10L-38 0L-4 -59L33 -1L73 -3L56 -21L33 -115Z"/><path fill="#465779" d="M-48 -75L-21 -70L-43 -28L-65 -35M15 -62L43 -76L59 -23L35 -21Z"/>
 <path fill="#142036" d="M-62 -114L-28 -159L22 -152L49 -105L84 -94L72 -61L19 -82L-61 -44L-38 -89Z"/>
 <path fill="#425473" d="M-62 -123L-21 -164L28 -145L-9 -121L-41 -94Z"/><path fill="${hue}" d="M-59 -123L-22 -164L23 -149L-15 -148L-43 -116Z M2 -106L30 -135L19 -92L-45 -70Z"/>
 ${head}<path fill="#060e20" d="M-18 -174L39 -173L27 -145L-9 -139Z"/><path fill="${hue}" d="M-8 -165L15 -159L11 -152L-2 -155M23 -159L35 -166L30 -156L22 -153Z"/>${weapons[enemy ? [0, 3, 2, 1, 0, 1][id] : id]}</g></g></g>`;
  };
  function bar(x, name, hp, max, col) {
    return `<g transform="translate(${x},54)"><text fill="white" font-size="30" font-weight="700">${name}</text><rect y="18" width="358" height="13" rx="6" fill="#020912"/><rect y="18" width="${(358 * hp) / max}" height="13" rx="6" fill="${col}"/><text y="66" fill="${col}" font-weight="650" font-size="26">${hp} / ${max}</text></g>`;
  }
  function paint() {
    let j = s?.job ?? job,
      e = s?.enemy,
      bg = s ? Math.floor(s.step / 3) : 0;
    const mapped = s && s.phase !== 'fight' && !['lost', 'won'].includes(s.phase);
    A.scene(s?.phase || 'menu');
    A.arena.style.setProperty('--sky', `url(../arcade/sky${bg}.webp)`);
    let interior = '';
    if (mapped) {
      interior = `<rect x="36" y="42" width="888" height="558" rx="30" fill="#061427b5" stroke="#facc7a5c"/><text x="80" y="113" font-size="38" fill="#ffdfa5">${regions[bg]}　/　${s.step + 1} 层</text>`;
      for (let i = 0; i < 9; i++) {
        let x = 92 + i * 97;
        for (let k = 0; k < s.map[i].length; k++) {
          let y = i === 8 ? 319 : 235 + k * 168;
          const col = i === s.step ? '#ffdb8e' : i < s.step && s.route[i] === k ? '#75f0de' : '#94a3bf';
          if (i < 8)
            for (let l = 0; l < s.map[i + 1].length; l++)
              interior += `<path d="M${x + 22} ${y} L${x + 75} ${i === 7 ? 319 : 235 + l * 168}" stroke="#aacbe97a" stroke-width="2" stroke-dasharray="5 6"/>`;
          interior += `<g ${i === s.step && s.phase === 'map' ? `data-route="${k}" role="button" tabindex="0" aria-label="选择${k ? '下' : '上'}路 · ${Q.kinds[s.map[i][k]]}"` : ''} transform="translate(${x} ${y})" fill="${col}" text-anchor="middle"><circle r="29" stroke="${col}" stroke-width="3" fill="#10223c"/><text y="11" font-size="32">${['⚔', '△', '◇', '▣', '?', '✦', '♛'][s.map[i][k]]}</text><text y="66" font-size="25">${Q.kinds[s.map[i][k]]}</text></g>`;
        }
      }
      interior +=
        '<text x="480" y="551" font-size="26" fill="#c1d9e7" text-anchor="middle">青色 · 足迹　　　金色 · 当前歧路</text>';
    } else
      interior =
        art(j) +
        art(e?.id ?? 5, true, e?.elite || e?.boss || !s) +
        (s
          ? bar(42, jobName(j), s.hp, s.max, '#69fbe2') +
            bar(560, enemyName(e), e.hp, e.max, '#ffa77d') +
            `<text x="480" y="600" fill="#ffdf87" text-anchor="middle" font-size="31">灯火 ${'◆ '.repeat(s.mp)}${'◇ '.repeat(3 - s.mp)}　　 ${e.minion ? '影卫 × ' + e.minion : e.fire ? '灼烧 ' + e.fire : '第 ' + (e.turn + 1) + ' 回合'}</text>`
          : `<text x="480" y="88" text-anchor="middle" font-size="33" fill="#ffe9b0" letter-spacing="11">漫漫长夜 · 以灯为誓</text><text x="480" y="606" font-size="26" fill="#bbdeed" text-anchor="middle" letter-spacing="8">序章　灰烬渡口</text>`);
    stage.innerHTML = `<svg viewBox="0 0 960 650" role="img" aria-label="${mapped ? '冒险路线' : '灯塔上的对决'}">${interior}</svg>`;
  }
  // Map nodes and the touch-sized route buttons use the same game action.
  function chooseRoute(event) {
    const node = event.target.closest('[data-route]');
    if (!node || A.paused || s?.phase !== 'map') return;
    event.preventDefault();
    $('#route' + node.dataset.route)?.click();
  }
  stage.onclick = chooseRoute;
  stage.onkeydown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') chooseRoute(event);
  };
  function menu() {
    s = null;
    paint();
    let j = Q.jobs[job];
    panel.innerHTML =
      `<div class="modes">${Q.jobs.map((v, i) => btn('job' + i, v.name + (i === 3 && stats.kills < 2 ? ' · 锁' : ''), job === i ? 'gold' : '')).join('')}</div><div class="readout">${j.skill}　<small>${j.desc} · 生命 ${j.hp} / 攻击 ${j.atk}</small></div>` +
      select('difficulty', labels, difficulty, '冒险难度') +
      btn('start', '启程 · 随机旅途', 'gold') +
      (A.state && !['won', 'lost'].includes(A.state.phase)
        ? btn('resume', `继续 · ${jobName(A.state.job)} / ${A.state.step + 1} 层`)
        : '') +
      row(btn('daily', '每日远征'), btn('book', '旅人图鉴'));
    Q.jobs.forEach(
      (_, i) =>
        ($('#job' + i).onclick = () => {
          if (i === 3 && stats.kills < 2) return A.toast('累计击败两名敌人解锁守灯人');
          job = i;
          menu();
        }),
    );
    bind({
      start: () => begin(Date.now()),
      daily: () => begin(A.day),
      difficulty: (e) => (difficulty = +e.target.value),
      resume: () => {
        s = A.state;
        job = s.job;
        difficulty = s.difficulty;
        render();
      },
      book,
    });
  }
  function book() {
    A.popup(
      '旅人图鉴',
      `<p>累计击败 ${stats.kills} · 登塔 ${stats.wins} · 最远 ${stats.best || 0} 层</p><p>遭遇：${stats.enemies.map((i) => Q.foes[i][0]).join('、') || '暂无'}</p>` +
        Q.items
          .map(([n, d], i) => `<small>${stats.book.includes(i) ? n + '　' + d : '◇　尚未发现'}</small>`)
          .join(''),
    );
  }
  function begin(seed) {
    s = Q.create(seed, job, difficulty);
    A.effect('start');
    render();
  }
  function advance(msg) {
    if (s.phase === 'camp' || s.phase === 'event') A.effect('equip');
    Q.advance(s, msg);
    render();
  }
  function render() {
    stats.best = Math.max(stats.best || 0, s.step + 1);
    A.save(s);
    paint();
    const e = s.enemy,
      j = Q.jobs[job];
    let ui = '',
      events = {
        home: menu,
        bag: () =>
          A.popup(
            '行囊 · ' + s.coins + ' 金币',
            s.bag.map((i) => `<p>${Q.items[i].join(' · ')}</p>`).join('') ||
              '<p>击败敌人即可选择遗物。</p>',
          ),
      };
    switch (s.phase) {
      case 'map':
        ui =
          `<small>${s.log}</small>` +
          s.map[s.step]
            .map((k, i) => {
              events['route' + i] = () => {
                Q.enter(s, i);
                A.effect(k === 6 ? 'boss' : k === 3 ? 'loot' : 'route');
                if (s.enemy && !stats.enemies.includes(s.enemy.id)) stats.enemies.push(s.enemy.id);
                render();
              };
              return btn(
                'route' + i,
                (i ? '下路' : '上路') +
                  '　·　' +
                  Q.kinds[k] +
                  ([0, 5, 6].includes(k)
                    ? ' / ' + Q.foes[Q.type(s, i)][0]
                    : ['', ' / 修整', ' / 25 金币', ' / 选择遗物', ' / 旧神契约'][k]),
              );
            })
            .join('');
        break;
      case 'fight': {
        const atk = Q.intent(s);
        ui =
          `<div class="readout">${enemyName(e)} · ${atk ? '将攻击 ' + atk : '正在蓄力'}　<small>护甲 ${e.armor} · ${s.log}</small></div>` +
          row(btn('hit0', '挥击 +1'), btn('hit1', '格挡 +2'),
              btn('hit2', j.skill + ' · 2', '', s.mp < 2), btn('hit3', '灯焰 · 3', 'gold', s.mp < 3)) +
          `<small>${j.skill}：${j.desc}。灯焰重击并回复 6。</small>`;
        for (let i = 0; i < 4; i++)
          events['hit' + i] = () => {
            const hit = Q.hit(s, i);
            const cue = { won: 'win', lost: 'lose', loot: 'loot' }[s.phase];
            A.effect(cue || (hit.crit ? 'crit' : ['strike', 'guard', 'skill', 'flame'][i]), 0.48);
            if (s.phase === 'loot' || s.phase === 'won') {
              stats.kills++;
              if (stats.kills === 2) A.award('守灯人的认可');
              if (s.phase === 'won') {
                stats.wins++;
                A.award(jobName(job) + ' · 登塔');
              }
            }
            render();
            if (s.phase === 'fight' && !A.reduced) {
              $('.knight').animate(
                [
                  { transform: 'translateX(0)' },
                  { transform: 'translateX(85px)' },
                  { transform: 'translateX(0)' },
                ],
                { duration: 320 },
              );
              $('.villain').animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 350 });
              stage.insertAdjacentHTML(
                'beforeend',
                `<div class="damage">${hit.crit ? '暴击 ' : ''}−${hit.dealt}</div><div class="damage own">${hit.taken ? '−' + hit.taken : '格挡'}</div><div class="slash s${i}"></div>`,
              );
            }
          };
        break;
      }
      case 'loot':
      case 'shop': {
        const shop = s.phase === 'shop';
        ui = `<small>${s.log}　${shop ? '商店 · 每件 25 金币' : '选择一件遗物'}</small>`;
        s.offers.forEach((id, i) => {
          ui += btn('loot' + i, Q.items[id].join(' · '), '', shop && s.coins < 25);
          events['loot' + i] = () => {
            if (shop) s.coins -= 25;
            Q.equip(s, id);
            A.effect('equip');
            if (!stats.book.includes(id)) stats.book.push(id);
            advance('获得 ' + Q.items[id][0]);
          };
        });
        if (shop) {
          ui += btn('pass', '不购买，离开');
          events.pass = () => advance('保留了金币');
        }
        break;
      }
      case 'camp':
        ui = btn('rest', '围炉 · 回复 24 生命') + btn('forge', '磨剑 · 攻击 +3');
        events.rest = () => {
          Q.heal(s, 24);
          advance('重新燃起灯火');
        };
        events.forge = () => {
          s.atk += 3;
          advance('刀锋愈加锋利');
        };
        break;
      case 'event':
        ui =
          '<small>渡鸦带来一纸契约。它愿用月光换取你的鲜血。</small>' +
          btn('pact', '献祭 9 生命 · 攻击 +5', '', s.hp <= 9) +
          btn('ignore', '收取过路费 · 金币 +30');
        events.pact = () => {
          s.hp -= 9;
          s.atk += 5;
          advance('血契生效');
        };
        events.ignore = () => {
          s.coins += 30;
          advance('渡鸦飞远了');
        };
        break;
      default:
        ui =
          A.result(
            s.phase === 'won' ? '长夜破晓 · 登塔成功' : '灯火熄灭',
            `${jobName(job)} · ${s.step + 1} 层 · ${s.bag.length} 件遗物`,
          ) + btn('again', '新的旅途', 'gold');
        events.again = () => begin(Date.now());
    }
    panel.innerHTML =
      `<small class="vitals">${regions[Math.floor(s.step / 3)]}　${s.step + 1}/9　·　生命 ${s.hp}/${s.max}　攻 ${s.atk}　防 ${s.armor}</small>` +
      ui +
      row(btn('bag', `行囊 ${s.bag.length} · ${s.coins} 金`), btn('home', '菜单'));
    bind(events);
  }
  A.guide(
    '<p>挥击 +1 灯火，格挡抵挡 10 点并 +2 灯火。防御时反击 3 点。灼烧每回合衰减 1。精英更强，但胜利还会额外增加 2 点攻击。</p>',
  );
  menu();
})();
