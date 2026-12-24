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
  assert.deepEqual(
    files.filter((p) => /private-media|\.mp3$|GuanglingSan/i.test(p)),
    [],
  );
  assert.deepEqual(
    files.filter((p) => p.startsWith(chess + 'audio/')),
    [chess + 'audio/LiuShui.ogg'],
  );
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

test('W256, SIMD and the guqin recording match the reviewed originals', () => {
  assert.equal(
    sha(read(chess + 'engine/pikafish-w256.nnue')),
    '316da3939d66edacc730a313a1bdddb0619ad1b8158b1dc5bd8244af335c552b',
  );
  assert.equal(
    sha(read(chess + 'engine/w256/single-simd/pikafish.wasm')),
    '447f74b6257bf6d148956844044969a74d30a094221391e5cd5304e43a61bc62',
  );
  assert.equal(
    sha(read(chess + 'audio/LiuShui.ogg')),
    'cbb2f11db13811d8e227b47e9c954995449d1e737594bea5be5ffa5812384e5f',
  );
});
