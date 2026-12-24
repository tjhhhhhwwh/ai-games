import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const chess = 'arcade/xiangqi-web/';
const read = (path) => readFileSync(new URL(path, root));
const sha = (data) => createHash('sha256').update(data).digest('hex');

test('V1 script stays byte-identical with only the site menu added outside it', () => {
  const page = read('games/hw-jimao.html').toString();
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.equal(sha(script), '96ec824cb4f09ee11915322be8357555e79c6ff00f301774552e398555e10476');
  assert.ok(
    page.includes(
      `script-src 'sha256-${createHash('sha256').update(script.replace(/\r\n?/g, '\n')).digest('base64')}'`,
    ),
  );
});

test('chess publishes reviewed media only and preserves classic play and worker isolation', () => {
  const files = readdirSync(root, { recursive: true }).filter((p) => !p.startsWith('.git/'));
  const roots = files.includes('_site') ? ['', '_site/'] : [''];
  const mp3 = chess + 'audio/GuanglingSan.mp3';
  assert.deepEqual(
    files.filter((p) => /private-media|\.mp3$|GuanglingSan/i.test(p)).sort(),
    roots.map((prefix) => prefix + mp3).sort(),
  );
  for (const prefix of roots) {
    const audio = prefix + chess + 'audio/';
    assert.deepEqual(files.filter((p) => p.startsWith(audio)).sort(), [
      audio + 'GuanglingSan.mp3', audio + 'LiuShui.ogg',
    ]);
    assert.equal(sha(read(prefix + mp3)), 'f0e5bd3e7d9a1adc7fb1766c2085e9f9151cdff0005ff6a3e6e7d6e7c7945bca');
    assert.equal(sha(read(audio + 'LiuShui.ogg')), 'cbb2f11db13811d8e227b47e9c954995449d1e737594bea5be5ffa5812384e5f');
  }
  assert.deepEqual(
    files.filter((p) => p.startsWith(chess + 'assets/') && !/\.(js|css)$/.test(p)),
    [],
  );
  assert.deepEqual(read('xiangqi-isolation.js'), read(chess + 'xiangqi-isolation.js'));
  assert.match(read('arcade/xiangqi-classic.html').toString(), /hw-xiangqi.html/);
  for (const [, name] of read('games/hw-xiangqi.html')
    .toString()
    .matchAll(/(?:src|href)="\.\.\/arcade\/xiangqi-web\/([^"]+)"/g))
    assert.ok(read(chess + name).length);
});

test('W256 and SIMD match the reviewed originals', () => {
  assert.equal(
    sha(read(chess + 'engine/pikafish-w256.nnue')),
    '316da3939d66edacc730a313a1bdddb0619ad1b8158b1dc5bd8244af335c552b',
  );
  assert.equal(
    sha(read(chess + 'engine/w256/single-simd/pikafish.wasm')),
    '447f74b6257bf6d148956844044969a74d30a094221391e5cd5304e43a61bc62',
  );
});

test('classic board and search start without extra script downloads', () => {
  const page = read('arcade/xiangqi-classic.html').toString();
  const scripts = [...page.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].map((match) => match[1]);
  const names = ['shell', 'rules', 'puzzles', 'xiangqi-web/finale', 'xiangqi'];
  assert.deepEqual(scripts.map(sha), names.map((name) => sha(read(`arcade/${name}.js`))));
});

test('all five arcade games keep their scene, controls and exit in the game window', () => {
  for (const id of ['beacon', 'glide', 'lights', 'pairs', 'trail']) {
    const page = read(`games/hw-${id}.html`).toString();
    const arena = page.match(/<section id="arena"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.match(page, /<body class="playfield">/);
    assert.match(arena, /class="leave" href="\.\.\/#originals"/);
    assert.match(arena, /class="field"><div class="stage"/);
    assert.match(arena, /id="panel" role="group"/);
  }
});
