import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url));
const games = ['beacon', 'glide', 'lights', 'pairs', 'trail'];

// Simulate the browser's asynchronous play acknowledgement without an audio device.
function setup(game, prefs = {}) {
  const events = {}, sounds = new Map();
  const document = { addEventListener(name, fn) { events[name] = fn; } };
  class Howl {
    constructor(options) {
      this.options = options;
      const path = options.src[0];
      assert.match(path, /^\.\.\/arcade\/retro\/[\w.]+$/);
      sounds.set(path.split('/').at(-1), this);
    }
    state() { return 'loaded'; }
    playing() { return !!this.running; }
    play() { this.running = true; }
    stop() { this.running = false; }
    pause() { this.stop(); }
    volume(level) { return this.gain = level ?? this.gain; }
    fade(_, level) { this.volume(level); }
  }
  const window = { Howl, addEventListener: document.addEventListener };
  vm.runInNewContext(read('arcade/retro.js').toString(), {
    Howl, Howler: {}, window, document, clearTimeout, setTimeout,
  });
  const mixer = window.createRetroMixer({
    game, btn: () => '', row: () => '', read: (key, fallback) => key === 'hw:retro' ? prefs : fallback,
  });
  return { mixer, events, sounds, document };
}

test('five HUD pages load local player before shell, and all referenced recordings ship', () => {
  const assets = new Set();
  for (const game of games) {
    const page = read(`games/hw-${game}.html`).toString();
    assert.match(page, /retro\/howler\.core\.min\.js.*retro\.js.*shell\.js/s);
    const { mixer, events, sounds } = setup(game);
    assert.ok([...sounds.values()].every((s) => !s.playing()));
    events.click({ isTrusted: true });
    assert.equal(sounds.get(`${game}.m4a`).options.loop, true);
    if (game === 'beacon') mixer.scene('fight');
    for (const name of sounds.keys()) assets.add(name);
  }
  assert.ok(assets.has('fight.m4a'));
  const dir = new URL('../arcade/retro/', import.meta.url);
  assert.deepEqual([...assets].sort(), readdirSync(dir).filter((f) => /\.(wav|m4a)$/.test(f)).sort());
  for (const name of assets) {
    const data = read('arcade/retro/' + name);
    if (name.endsWith('.wav')) assert.equal(data.toString('ascii', 0, 4), 'RIFF');
    else assert.equal(data.toString('ascii', 4, 8), 'ftyp');
  }
  for (const page of ['games/hw-xiangqi.html', 'arcade/xiangqi-classic.html'])
    assert.doesNotMatch(read(page).toString(), /retro\.js|howler\.core/);
});

test('late play acknowledgement respects pause; hiding stops both channels', () => {
  const { mixer, events, sounds, document } = setup('lights', { bg: 37, fx: 50 });
  const song = sounds.get('lights.m4a');
  events.click({ isTrusted: true });
  mixer.pause(true);
  song.options.onplay.call(song);
  assert.equal(song.playing(), false);
  mixer.scene('play');
  mixer.pause(false);
  song.options.onplay.call(song);
  assert.equal(song.volume(), 0.37);
  mixer.effect('start', 0.4);
  assert.equal(sounds.get('sfx_menu_select2.wav').volume(), 0.2);
  document.hidden = true;
  events.visibilitychange();
  assert.ok([...sounds.values()].every((s) => !s.playing()));
});

test('muted preferences skip downloads and stay muted after a gesture', () => {
  const { mixer, events, sounds } = setup('beacon', { effects: false, music: false });
  events.click({ isTrusted: true });
  mixer.scene('fight');
  mixer.effect('strike');
  assert.equal(sounds.size, 0);
});
