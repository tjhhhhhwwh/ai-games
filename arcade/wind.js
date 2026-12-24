'use strict';
const Wind = (() => {
  const ships = [
    { name: '海燕', speed: 246, hp: 4, force: 840, color: '#ff944b' },
    { name: '隼翼', speed: 300, hp: 3, force: 1020, color: '#5debd5' },
    { name: '磐鲸', speed: 226, hp: 6, force: 700, color: '#be9aff' },
  ];
  const regions = ['霜雪群峰', '黄昏峡谷', '翡翠群岛', '云上遗迹', '熔岩裂谷', '霓虹海港'];
  function addGate(s) {
    let n = s.n + s.gates.length;
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    const t = s.seed / 4294967296,
      delta = (t - 0.5) * (162 + 12 * s.region);
    const last = s.gates.at(-1);
    s.gates.push({
      x: 700 + n * 390,
      y: n ? Math.max(155, Math.min(460, Math.round(last.y + delta))) : 300,
      gap: Math.max(89, 157 - s.region * 6 - n * 1.1),
      wind: n % 4 === 2 ? (t > 0.5 ? 1 : -1) : 0,
      fuel: n % 5 === 3,
    });
  }
  function start(region, mode, ship, seed) {
    let s = {
      region,
      mode,
      ship,
      seed,
      dist: 0,
      y: 300,
      v: 0,
      charge: 68,
      n: 0,
      score: 0,
      combo: 0,
      bestCombo: 0,
      lives: ships[ship].hp,
      gates: [],
      trace: [],
      tick: 0,
      end: '',
      target: mode === 1 ? 0 : 14 + region * 2,
    };
    for (let i = 0; i < 5; i++) addGate(s);
    return s;
  }
  function step(s, { up, dive, boost }) {
    if (s.end) return;
    const craft = ships[s.ship],
      g = s.gates[0],
      delta = g.x - 205 - s.dist;
    s.tick++;
    const powered = boost && s.charge > 0.5;
    s.charge = Math.max(0, s.charge - (powered ? 0.5 : 0));
    s.powered = !!powered;
    s.dist +=
      (craft.speed + (powered ? 134 : 0) + s.region * 5 + (s.mode === 1 ? Math.min(125, s.n * 2) : 0)) / 60;
    const wind = delta < 245 ? g.wind * 340 : 0;
    s.v = Math.min(
      315,
      Math.max(-315, s.v * 0.966 + ((dive ? 1.8 : up ? -1 : 1) * craft.force + wind) / 60),
    );
    s.y += s.v / 60;
    if (s.y < 85 || s.y > 555) {
      s.y = Math.max(85, Math.min(555, s.y));
      s.v = 0;
    }
    if (s.tick % 6 === 0 && s.trace.length < 1500) s.trace.push([Math.round(s.dist), Math.round(s.y)]);
    if (s.dist + 205 >= g.x) {
      const d = Math.abs(g.y - s.y);
      let reward = 0;
      s.n++;
      s.flash = s.tick;
      if (d > g.gap - 12) {
        s.lives--;
        s.combo = 0;
        s.msg = '机翼受损 −1';
      } else if (d <= 48) {
        s.combo++;
        s.bestCombo = Math.max(s.combo, s.bestCombo);
        reward = 100 + 20 * (s.combo - 1);
        s.charge = Math.min(100, s.charge + (g.fuel ? 45 : 9));
        s.msg = (g.fuel ? '补能 ' : '穿环 ') + '+' + reward;
      } else {
        s.combo = 0;
        reward = d > g.gap - 40 ? 80 : 20;
        s.msg = (reward === 80 ? '擦边 ' : '通过 ') + '+' + reward;
      }
      s.score += reward;
      s.gates.shift();
      addGate(s);
      if (!s.lives) s.end = 'lost';
      else if (s.n === s.target) s.end = 'won';
    }
    if (s.mode === 2 && !s.end && s.tick >= (s.target * 1.39 + 0.5) * 60) s.end = 'timeout';
  }
  return { start, step, ships, regions };
})();
if (typeof module !== 'undefined') module.exports = Wind;
