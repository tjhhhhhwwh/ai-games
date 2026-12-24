'use strict';
// Existing CC0 recordings only. The names below also identify the upstream WAVs.
if (window.Howl)
  window.createRetroMixer = function ({ game, read, btn, row, $, toast }) {
    const base = '../arcade/retro/';
    const songs = {
      beacon: 'Title Screen',
      fight: 'Level 3',
      glide: 'Level 2',
      lights: 'Ending',
      pairs: 'Moon Chime',
      trail: 'Level 1',
    };
    const cues = {
      start: 'menu_select2',
      win: 'sounds_fanfare1',
      lose: 'sounds_negative2',
      ...{
        beacon: {
          strike: 'wpn_sword3',
          guard: 'sounds_impact10',
          skill: 'wpn_laser4',
          flame: 'exp_short_hard1',
          crit: 'exp_shortest_hard4',
          loot: 'coin_cluster2',
          equip: 'sounds_powerup6',
          boss: 'alarm_loop4',
          route: 'menu_move2',
        },
        glide: {
          boost: 'wpn_laser7',
          crash: 'exp_short_soft1',
          gate: 'sounds_Blip2',
          ring: 'coin_single3',
          charge: 'sounds_powerup3',
          record: 'sounds_fanfare3',
        },
        lights: { on: 'sounds_high2', off: 'sounds_button3', undo: 'menu_move1', hint: 'sounds_high4' },
        pairs: {
          flip: 'sounds_button11',
          match: 'coin_double2',
          combo: 'coin_cluster1',
          miss: 'sounds_error3',
          tide: 'sounds_interaction10',
        },
        trail: {
          port: 'sounds_Blip3',
          warp: 'movement_portal5',
          fuel: 'sounds_powerup5',
          blocked: 'sounds_error7',
          undo: 'menu_move1',
          hint: 'sounds_high4',
        },
      }[game],
    };
    const saved = read('hw:retro', {});
    const percent = (value, fallback) =>
      Number.isInteger(value) && value >= 0 && value <= 100 ? value : fallback;
    const prefs = {
      music: saved.music !== false,
      effects: saved.effects ?? read('hw:effects', true),
      bg: percent(saved.bg, 26),
      fx: percent(saved.fx, 65),
    };
    function save() {
      try {
        localStorage.setItem('hw:retro', JSON.stringify(prefs));
      } catch {}
    }
    const samples = new Map();
    function prepare() {
      if (!prefs.effects || samples.size) return;
      for (const [key, file] of Object.entries(cues))
        samples.set(key, new Howl({ src: [base + 'sfx_' + file + '.wav'] }));
    }
    function quiet() {
      for (const clip of samples.values()) if (clip.playing()) clip.stop();
    }
    function effect(key, volume = 0.4) {
      if (!prefs.effects || !prefs.fx || blocked || document.hidden) return;
      const clip = samples.get(key);
      // Never queue old actions for playback after a slow download or a pause.
      if (clip?.state() !== 'loaded') return;
      if (clip.playing()) clip.stop();
      clip.volume((volume * prefs.fx) / 100);
      clip.play();
    }

    let active = false,
      blocked = false,
      scene = 'menu',
      local = null;
    const tracks = new Map();
    const starting = new Set();
    const selected = () => (local ? 'local' : game === 'beacon' && scene === 'fight' ? 'fight' : game);
    function label(message) {
      const el = $('#trackName');
      if (el) el.textContent = message || (local ? local.name : '8-BIT  /  ' + songs[selected()]);
    }
    function track(id) {
      if (!tracks.has(id)) {
        const custom = id === 'local';
        const song = new Howl({
          src: [custom ? local.url : base + id + '.m4a'],
          format: custom ? [local.format] : ['m4a'],
          html5: custom || id === 'pairs',
          loop: true,
          volume: 0,
          onload() {
            if (tracks.get(id) === this) sync();
          },
          onloaderror() {
            if (tracks.get(id) !== this) return;
            if (custom) {
              restore();
              label('本地文件无法播放，已恢复内置音乐');
            } else {
              label('音乐加载失败，请检查网络');
              toast('音乐加载失败，可在设置中重新开启');
            }
          },
          onplay() {
            // A scene or mute state may have changed during the browser's play promise.
            if (starting.delete(this) && tracks.get(id) === this) sync();
          },
          onplayerror() {
            starting.delete(this);
            if (tracks.get(id) === this) label('请轻触游戏画面继续播放');
          },
        });
        tracks.set(id, song);
      }
      return tracks.get(id);
    }
    // A separate timer per track lets a fast pause/resume cancel a pending fade-out.
    const stopping = new Map();
    function sync(immediate = false) {
      const audible = active && !blocked && !document.hidden && prefs.music && prefs.bg > 0;
      const current = audible ? track(selected()) : null;
      // Keep the map music audible until the battle track is ready on slow links.
      if (current && current.state() !== 'loaded' && !local && game === 'beacon') return;
      const scale = scene === 'menu' ? 0.65 : ['done', 'won', 'lost'].includes(scene) ? 0.4 : 1;
      for (const song of tracks.values()) {
        if (song.state() !== 'loaded' || starting.has(song)) continue;
        clearTimeout(stopping.get(song));
        stopping.delete(song);
        if (song !== current) {
          if (!song.playing()) continue;
          if (immediate || !song.volume()) song.pause();
          else {
            song.fade(song.volume(), 0, 140);
            stopping.set(
              song,
              setTimeout(() => {
                song.pause();
                stopping.delete(song);
              }, 160),
            );
          }
        } else {
          const gain = Math.max(1, Math.round(prefs.bg * scale)) / 100;
          if (!song.playing()) {
            starting.add(song);
            song.volume(0);
            song.play();
            continue;
          }
          if (immediate || song.volume() === gain) song.volume(gain);
          else song.fade(song.volume(), gain, 320);
        }
      }
    }
    function unlock(e) {
      if (e.isTrusted && !document.hidden) {
        active = true;
        if (Howler.ctx?.state === 'suspended') Howler.ctx.resume().catch(() => {});
        if (!tracks.get(selected())?.playing()) sync();
      }
    }

    function hide() {
      quiet();
      active = false;
      sync(true);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) hide();
    });
    window.addEventListener('pagehide', hide);
    prepare();
    // Use the unlocked HTML audio pool for the long, streamed underwater track.
    if (prefs.music && prefs.bg && game !== 'pairs') track(game);
    for (const name of ['click', 'keydown', 'touchend']) document.addEventListener(name, unlock, true);

    function restore() {
      if (!local) return;
      const song = tracks.get('local');
      if (song) {
        clearTimeout(stopping.get(song));
        stopping.delete(song);
        starting.delete(song);
        tracks.delete('local');
        song.unload();
      }
      URL.revokeObjectURL(local.url);
      local = null;
      if ($('#musicFile')) $('#musicFile').value = '';
      if ($('#restoreMusic')) $('#restoreMusic').disabled = true;
      label();
      sync();
    }
    const slider = (key, title) =>
      `<label class="mixLevel">${title}<input type="range" min="0" max="100" id="${key}" aria-label="${title}"><output for="${key}"></output></label>`;
    const controls =
      row(btn('musicSwitch', '背景音乐'), btn('sfx', '游戏音效')) +
      '<div class="mixPanel"><strong id="trackName" role="status"></strong>' +
      slider('bg', '音乐') +
      slider('fx', '音效') +
      '</div>' +
      '<label class="filePicker">本地音乐 · 仅在本页播放<input type="file" accept="audio/*" id="musicFile"></label>' +
      row(btn('restoreMusic', '恢复内置'), btn('motion', '减少动效')) +
      '<small>音量和游戏进度仅保存在本机。</small>';
    function settings() {
      blocked = false; // Allow live volume preview while the game simulation is paused.
      sync();
      label();
      for (const [key, selector] of [
        ['music', '#musicSwitch'],
        ['effects', '#sfx'],
      ]) {
        const button = $(selector);
        function update() {
          button.setAttribute('aria-pressed', prefs[key]);
          button.textContent = (key === 'music' ? '音乐' : '音效') + (prefs[key] ? ' · 开' : ' · 关');
        }
        update();
        button.onclick = () => {
          prefs[key] = !prefs[key];
          save();
          update();
          if (key === 'music') {
            const song = tracks.get(selected());
            if (prefs.music && song?.state() === 'unloaded') song.load();
            label();
            sync(true);
          } else if (!prefs.effects) quiet();
          else {
            prepare();
            effect('start');
          }
        };
      }
      for (const key of ['bg', 'fx']) {
        const el = $('#' + key);
        el.value = prefs[key];
        const display = () => {
          el.nextElementSibling.value = el.value + '%';
        };
        display();
        el.oninput = () => {
          prefs[key] = +el.value;
          save();
          display();
          if (key === 'bg') sync(true);
          else quiet();
        };
        if (key === 'fx') el.onchange = () => effect('start');
      }
      $('#restoreMusic').disabled = !local;
      $('#restoreMusic').onclick = restore;
      $('#musicFile').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const format = file.name.split('.').pop().toLowerCase();
        if (!Howler.codecs(format)) return label('不支持该格式，请换一个音频文件');
        restore();
        local = { name: file.name, url: URL.createObjectURL(file), format };
        $('#restoreMusic').disabled = false;
        label();
        if (!prefs.music) $('#musicSwitch').click();
        else sync();
      };
    }
    return {
      controls,
      settings,
      effect,
      pause(value) {
        blocked = value;
        if (value) quiet();
        sync(document.hidden);
      },
      scene(value) {
        scene = value;
        sync();
      },
    };
  };
