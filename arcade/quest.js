'use strict';
const Quest = (() => {
  const jobs = [
    {
      name: '霜刃剑士',
      skill: '裂甲斩',
      desc: '造成两倍攻击，敌人护甲 −2（本场）',
      hp: 58,
      atk: 8,
      color: '#76f7fe',
    },
    {
      name: '余烬法师',
      skill: '星火雨',
      desc: '造成攻击伤害，叠加 5 点持续灼烧',
      hp: 46,
      atk: 9,
      color: '#ff9773',
    },
    {
      name: '逐月游侠',
      skill: '追风箭',
      desc: '三次独立暴击判定，每箭造成 65% 攻击',
      hp: 51,
      atk: 8,
      color: '#8affbb',
    },
    {
      name: '守灯人',
      skill: '圣光壁',
      desc: '本回合格挡 18 并反弹敌方全部攻击',
      hp: 64,
      atk: 7,
      color: '#ffdf7a',
    },
  ];
  const items = [
    ['裂潮剑', '攻击 +3'],
    ['鲸骨甲', '常驻格挡 +2'],
    ['血色珊瑚', '造成直接伤害时回复 3'],
    ['荆棘环', '防御时反伤 +6'],
    ['星火瓶', '命中叠加 2 点灼烧'],
    ['隼之眼', '暴击率 +25%'],
    ['鲸心', '生命上限 +14，回复 14'],
    ['回光镜', '每次战斗开始获得 2 灯火'],
    ['烬羽', '灯焰伤害 +12，额外回复 5'],
  ];
  const foes = [
    ['雾中斥候', [5, 0, 13]],
    ['赤潮铁卫', [8, 6, 0, 16]],
    ['葬钟鸦', [0, 15, 6, 9]],
    ['沉船祭司', [6, 8, 0, 18]],
    ['不眠猎手', [9, 12, 6, 0, 20]],
    ['无光侯', [9, 0, 20, 7]],
  ];
  const kinds = ['战斗', '营地', '商店', '宝箱', '奇遇', '精英', '首领'];
  function next(s, n) {
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((s.seed / 4294967296) * n);
  }
  function create(seed, job, difficulty) {
    let j = jobs[job],
      s = {
        seed,
        job,
        difficulty,
        max: j.hp,
        hp: j.hp,
        atk: j.atk,
        armor: 0,
        mp: 0,
        coins: 12,
        bag: [],
        step: 0,
        phase: 'map',
        route: [],
        log: '雾潮将至，选一条通往灯塔的路。',
      };
    s.map = Array.from({ length: 9 }, (_, i) =>
      i === 8
        ? [6]
        : i === 0
          ? [0, 0]
          : i === 7
            ? [1, 2]
            : i % 2 === 0
              ? [0, 5]
              : [1 + next(s, 2), 3 + next(s, 2)],
    );
    s.types = s.map.map((_, i) => next(s, Math.min(5, i + 2)));
    return s;
  }
  const count = (s, id) => s.bag.filter((v) => v === id).length;
  function loot(s) {
    const pool = items.map((_, i) => i).filter((i) => i !== 7 || !count(s, 7));
    s.offers = Array.from({ length: 3 }, () => pool.splice(next(s, pool.length), 1)[0]);
  }
  function heal(s, n) {
    s.hp = Math.min(s.max, s.hp + n);
  }
  function equip(s, id) {
    s.bag.push(id);
    if (id === 0) s.atk += 3;
    if (id === 1) s.armor += 2;
    if (id === 6) {
      s.max += 14;
      heal(s, 14);
    }
  }
  function advance(s, msg) {
    s.step++;
    s.phase = 'map';
    s.log = msg;
    s.enemy = null;
  }
  function type(s, col) {
    return s.step === 8 ? 5 : (s.types[s.step] + col) % Math.min(5, s.step + 2);
  }
  function enter(s, col) {
    let k = s.map[s.step][col];
    s.route[s.step] = col;
    s.phase = ['fight', 'camp', 'shop', 'loot', 'event', 'fight', 'fight'][k];
    s.log = '';
    if (s.phase !== 'fight') {
      loot(s);
      return;
    }
    const id = type(s, col),
      boss = k === 6,
      elite = k === 5,
      max = Math.floor((boss ? 126 : 22 + s.step * 5 + (elite ? 20 : 0)) * (1 + 0.2 * s.difficulty));
    s.enemy = {
      id,
      elite,
      boss,
      max,
      hp: max,
      turn: 0,
      stage: 1,
      fire: 0,
      armor: elite ? 2 : id === 1 ? 1 : 0,
      minion: 0,
    };
    s.mp = count(s, 7) * 2;
    s.log = boss ? '无光侯举起战斧，半血时将召唤影卫。' : '观察敌人的下一步，防御可积攒 2 灯火。';
  }
  function intent(s) {
    const e = s.enemy,
      pattern = e.stage === 2 ? [0, 25, 12, 9] : foes[e.id][1],
      base = pattern[e.turn % pattern.length];
    return (
      (base ? base + Math.floor(s.step / 3) + s.difficulty * 2 + (e.elite ? 3 : 0) : 0) + (e.minion ? 4 : 0)
    );
  }
  function hit(s, a) {
    const cost = [0, 0, 2, 3][a];
    if (s.phase !== 'fight' || cost === undefined || s.mp < cost) return;
    let e = s.enemy,
      attack = intent(s),
      guard = s.armor,
      reflect = 0,
      damage = 0,
      crit = false;
    s.mp = Math.min(3, s.mp - cost + (a === 0 ? 1 : a === 1 ? 2 : 0));
    const strike = (n) => {
      let critical = next(s, 100) < (s.job === 2 ? 22 : 8) + 25 * count(s, 5);
      crit ||= critical;
      damage += Math.max(1, Math.round(n * (critical ? 2 : 1)) - e.armor);
    };
    if (a === 0) strike(s.atk);
    if (a === 1) {
      guard += 10;
      reflect = attack ? 3 + 6 * count(s, 3) : 0;
    }
    if (a === 2)
      switch (s.job) {
        case 0:
          e.armor -= 2;
          strike(s.atk * 2);
          break;
        case 1:
          strike(s.atk);
          e.fire += 5;
          break;
        case 2:
          for (let i = 0; i < 3; i++) strike(s.atk * 0.65);
          break;
        case 3:
          guard += 18;
          reflect = attack;
          strike(s.atk);
          break;
      }
    if (a === 3) {
      strike(s.atk * 2 + 7 + 12 * count(s, 8));
      heal(s, 6 + 5 * count(s, 8));
    }
    if (damage) {
      heal(s, 3 * count(s, 2));
      e.fire += 2 * count(s, 4);
    }
    const burn = e.fire;
    e.fire = Math.max(0, burn - 1);
    const dealt = damage + reflect + burn;
    e.hp = Math.max(0, e.hp - dealt);
    const taken = e.hp ? Math.max(0, attack - guard) : 0;
    s.hp = Math.max(0, s.hp - taken);
    e.turn++;
    if (e.minion) e.minion--;
    s.log = `${crit ? '暴击！' : ''}造成 ${dealt}${burn ? `（含灼烧 ${burn}）` : ''} · 承伤 ${taken}`;
    if (!s.hp) s.phase = 'lost';
    else if (!e.hp) {
      if (e.boss) s.phase = 'won';
      else {
        s.phase = 'loot';
        s.coins += e.elite ? 36 : 19;
        heal(s, 5);
        if (e.elite) s.atk += 2;
        loot(s);
        s.log += e.elite ? ' · 精英击破，攻击 +2，金币 +36' : ' · 回复 5，金币 +19';
      }
    } else if (e.boss && e.hp <= e.max / 2 && e.stage === 1) {
      e.stage = 2;
      e.turn = 0;
      e.minion = 3;
      s.log += ' · 二阶段！影卫助战三回合';
    }
    return { dealt, taken, crit };
  }
  return { jobs, items, foes, kinds, create, heal, hit, intent, type, enter, equip, advance };
})();
if (typeof module !== 'undefined') module.exports = Quest;
