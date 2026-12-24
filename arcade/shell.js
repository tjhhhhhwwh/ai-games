'use strict';
const Arcade = (() => {
  const $ = (s) => document.querySelector(s),
    arena = $('#arena'),
    game = arena.className,
    stage = $('.stage'),
    panel = $('#panel'),
    how = $('.console p').textContent;
  const escape = (x) =>
    String(x).replace(
      /[&<>"']/g,
      (v) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[v],
    );
  const date = new Date(),
    day = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const key = 'hw:v2:' + game,
    read = (k, f) => {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? f;
      } catch {
        return f;
      }
    };
  let saved = read(key, {});
  if (typeof saved !== 'object' || Array.isArray(saved)) saved = {};
  const stats = saved.stats && typeof saved.stats === 'object' ? saved.stats : {};
  let paused = false,
    handler = () => {},
    toastTimer;
  const customSettings = [];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const btn = (id, text, cls = '', disabled = false) =>
    `<button id="${id}" class="${cls}" ${disabled ? 'disabled' : ''}>${text}</button>`;
  const row = (...parts) => `<div class="lineup">${parts.join('')}</div>`;
  function select(id, values, selected, label) {
    return `<label class="choice">${label}<select id="${id}" aria-label="${label}">${values.map((x, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
  }
  $('.console p').remove();
  if ($('.console .meta')) $('.console .meta').textContent = '幻湾原创   /   ARCADE  02';
  $('.console').insertAdjacentHTML(
    'beforeend',
    `<div id="tools">${btn('pauseGame', '暂停')}${btn('help', '玩法')}${btn('settings', '设置')}${btn('badges', '成就')}${btn('fs', '全屏')}</div><small id="storage" hidden>无法保存到本机，本局仍可继续。</small>`,
  );
  arena.insertAdjacentHTML(
    'beforeend',
    '<dialog id="popup"></dialog><div id="notice" hidden role="status"></div>',
  );
  if ($('.field')) {
    const icons = {
      pauseGame: 'M8 5v14M16 5v14',
      help: 'M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
      settings: 'M3 6h7m4 0h7M3 12h12m4 0h2M3 18h2m4 0h12M10 4v4M15 10v4M9 16v4',
      badges: 'M7 4h10v5a5 5 0 0 1-10 0ZM7 6H3q0 6 5 6m9-6h4q0 6-5 6M12 14v5M7 20h10',
      fs: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    };
    for (const control of $('#tools').children) {
      const label = control.textContent;
      control.title = label;
      control.setAttribute('aria-label', label);
      control.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[control.id]}"/></svg><span>${label}</span>`;
    }
  }
  const dialog = $('#popup');
  function save(state = saved.state) {
    saved = { state, stats };
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {
      $('#storage').hidden = false;
    }
  }
  function toast(msg) {
    const n = $('#notice');
    n.textContent = msg;
    n.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (n.hidden = true), 2100);
  }
  function award(name) {
    stats.badges ??= [];
    if (!stats.badges.includes(name)) {
      stats.badges.push(name);
      toast('成就解锁 · ' + name);
      save();
    }
  }
  // Only the five HUD pages load the retro mixer; chess keeps its own player.
  const retro = window.createRetroMixer?.({game, read, btn, row, $, toast});
  let soundOn = read('hw:effects', true);
  const clips = {
    metal: 'metal-clang',
    heavy: 'punch-hit',
    bell: 'bell-ding',
    wood: 'footstep-wood-1',
    card: 'card-place-1',
    cloth: 'cloth-1',
  };
  const bank = new Map();
  function sample(key) {
    if (!bank.has(key)) {
      const clip = new Audio(`../arcade/sfx/${clips[key]}.wav`);
      clip.preload = 'auto';
      bank.set(key, clip);
    }
    return bank.get(key);
  }
  function effect(key, volume = 0.4, speed = 1) {
    if (retro) return retro.effect(key, volume);
    if (!soundOn || document.hidden || !Object.hasOwn(clips, key)) return;
    const clip = sample(key);
    clip.volume = volume;
    clip.preservesPitch = false;
    clip.playbackRate = speed;
    clip.currentTime = 0;
    clip.play().catch(() => {});
    return clip;
  }
  if (game === 'xiangqi') for (const key of ['metal', 'heavy', 'bell', 'wood']) sample(key);
  function freeze(v) {
    if (paused === v) return;
    paused = v;
    retro?.pause(v);
    handler(v);
  }
  function popup(title, body, close = '返回游戏') {
    freeze(true);
    dialog.innerHTML = `<h2>${title}</h2>${body}${btn('dismiss', close, 'gold')}`;
    if (!dialog.open) dialog.showModal();
    $('#dismiss').onclick = () => dialog.close();
  }
  dialog.onclose = () => {
    if (!dialog.open) freeze(false);
  };
  $('#pauseGame').onclick = () => popup('已暂停', '<p>休息一下，回来接着玩。</p>', '继续');
  $('#help').onclick = () => popup('玩法指南', `<p>${escape(how)}</p>` + (helpText || ''));
  let helpText = '';
  $('#settings').onclick = () => {
    popup(
      '游戏设置',
      retro ? retro.controls : row(btn('sfx', '游戏音效'), btn('motion', '减少动效')) +
        '<p>进度、战绩和图鉴只保存在本浏览器。可选择自己的背景音乐，仅在本页播放。</p><label class="filePicker">选择本地音乐<input type="file" accept="audio/*" id="musicFile"></label>' +
        row(btn('musicSwitch', music.paused ? '播放音乐' : '暂停音乐', '', !music.src)),
    );
    const motion = $('#motion');
    motion.setAttribute('aria-pressed', arena.classList.contains('lessMotion'));
    motion.onclick = () => {
      let on = arena.classList.toggle('lessMotion');
      motion.setAttribute('aria-pressed', on);
      try {
        localStorage.setItem('hw:motion', JSON.stringify(on));
      } catch {}
    };
    if (retro) retro.settings();
    else classicSettings();
    for (const add of customSettings) add(dialog, $('#dismiss'));
  };
  function classicSettings() {
    const sfx = $('#sfx');
    sfx.setAttribute('aria-pressed', soundOn);
    sfx.onclick = () => {
      soundOn = !soundOn;
      sfx.setAttribute('aria-pressed', soundOn);
      try {
        localStorage.setItem('hw:effects', JSON.stringify(soundOn));
      } catch {}
      if (!soundOn) bank.forEach((clip) => clip.pause());
    };
    const play = $('#musicSwitch');
    function toggle() {
      if (music.paused) music.play().catch(() => toast('请检查音频格式'));
      else music.pause();
      play.textContent = music.paused ? '播放音乐' : '暂停音乐';
    }
    $('#musicFile').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (music.src.startsWith('blob:')) URL.revokeObjectURL(music.src);
      music.src = URL.createObjectURL(file);
      play.disabled = false;
      toggle();
    };
    play.onclick = toggle;
  }
  const music = new Audio();
  music.loop = true;
  music.volume = 0.3;
  arena.classList.toggle('lessMotion', read('hw:motion', reduced));
  $('#badges').onclick = () =>
    popup(
      '我的成就',
      stats.badges?.length
        ? stats.badges.map((b) => `<p>✦　${escape(b)}</p>`).join('')
        : '<p>完成挑战，收集这款游戏的成就。</p>',
    );
  const full = () => {
    const button = $('#fs');
    const label = document.fullscreenElement || arena.classList.contains('immersive') ? '退出全屏' : '全屏';
    (button.querySelector('span') || button).textContent = label;
    button.title = label;
    button.setAttribute('aria-label', label);
  };
  $('#fs').onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (arena.classList.contains('immersive')) arena.classList.remove('immersive');
    else
      try {
        await arena.requestFullscreen();
      } catch {
        arena.classList.add('immersive');
      }
    full();
  };
  document.addEventListener('fullscreenchange', full);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !paused) $('#pauseGame').click();
  });
  function bind(map) {
    for (let id in map) {
      let el = $('#' + id);
      if (el) el[el.tagName === 'SELECT' ? 'onchange' : 'onclick'] = map[id];
    }
  }
  function result(title, text) {
    return `<div class="result"><strong>${escape(title)}</strong><small>${escape(text)}</small></div>`;
  }
  return {
    $,
    arena,
    game,
    stage,
    panel,
    stats,
    save,
    get state() {
      return saved.state;
    },
    get paused() {
      return paused;
    },
    scene: (name) => {
      if (arena.dataset.scene === name) return;
      arena.dataset.scene = name;
      retro?.scene(name);
    },
    onPause: (fn) => (handler = fn),
    guide: (html) => (helpText = html),
    day,
    btn,
    row,
    select,
    bind,
    result,
    award,
    effect,
    music,
    get soundOn() {
      return soundOn;
    },
    addSetting: (fn) => customSettings.push(fn),
    popup,
    toast,
    escape,
    get reduced() {
      return arena.classList.contains('lessMotion');
    },
  };
})();
