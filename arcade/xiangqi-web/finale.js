'use strict';
// Top layer only: don't request OS fullscreen or take focus from other apps.
window.showXiangqiMate = function ({
  host = document.body,
  winner,
  last,
  count,
  preview = false,
  still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  soundOn,
  mateVoice,
  muted,
  effect,
  volume = 1,
  onError,
}) {
  if (document.querySelector('#mate[open]')) return;
  const cues = [],
    playingClips = [];
  let exitTimer, playTimer;
  const dialog = document.createElement('dialog');
  dialog.id = 'mate';
  dialog.setAttribute('aria-label', '绝杀');
  host.append(dialog);
  dialog.onclose = () => {
    cues.splice(0).forEach(clearTimeout);
    playingClips.splice(0).forEach((clip) => clip?.pause());
    clearTimeout(exitTimer);
    clearTimeout(playTimer);
    mateVoice?.pause();
    dialog.remove();
  };
  dialog.className = (winner === '黑' ? 'obsidian ' : '') + (still ? 'still' : '');
  dialog.innerHTML = `<div class="vortex"></div><div class="shock"></div><div class="cut"></div>
    <div class="mateArt">
    <div class="victor"><span>${winner} 方 胜</span></div>
    <svg viewBox="0 0 740 360" role="img" aria-label="绝杀">
    <defs><linearGradient id="goldInk" x2="0.2" y2="1"><stop stop-color="#f3ad43"/><stop offset=".3" stop-color="#fff6c7"/><stop offset=".56" stop-color="#ffd061"/><stop offset=".8" stop-color="#ec8626"/><stop offset="1" stop-color="#ffd66e"/></linearGradient>
    <filter id="paper" x="-10%" width="120%" y="-10%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".076 .19" numOctaves="3" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter></defs>
    <g filter="url(#paper)" fill="url(#goldInk)">
    <g class="firstInk" transform="translate(38 16) skewX(-9)">
    <path d="M96 17Q108 6 131 34L69 123L114 116L146 72Q166 74 169 95L76 197L147 176Q123 204 47 236L34 212L99 138L49 158L31 139Q71 96 96 17M26 276Q102 245 151 209L118 249L41 299L20 285ZM143 32L99 91L135 34Z"/>
    <path fill-rule="evenodd" d="M210 13L244 28L224 53L280 36L302 54L248 116L309 96L336 113L310 194L286 213L281 193L190 216L188 251Q184 282 214 281Q283 280 325 249L340 202L348 268Q333 307 220 314Q148 319 155 265L166 141L136 158Q192 86 210 13ZM181 130L223 120L257 66L210 78ZM193 155L191 193L225 182L225 147ZM253 141L250 178L284 169L296 130Z"/>
    <path d="M177 297Q219 332 322 285Q256 326 193 317M52 314L127 254L111 273Z"/></g>
    <g class="lastInk" transform="translate(392 16) skewX(-9)">
    <path d="M72 44Q180 66 280 114L270 143Q182 91 82 63ZM231 10L264 36Q149 127 22 148Q161 77 231 10ZM12 192Q97 166 303 138L325 162Q236 165 29 218ZM154 119Q185 115 195 133L188 283L165 325L97 269L153 278Z"/>
    <path d="M96 202L123 218Q64 277 1 286Q65 239 96 202M208 188Q278 230 368 250L312 283Q271 274 208 188M220 188L346 237L300 226ZM28 162L119 120L86 142Z"/>
    </g></g></svg>
    <div class="finalMove">${preview ? '特 效 预 览' : `第 ${count} 手　 ·　 `}</div></div>
    <button id="skipMate">跳过 ›</button>`;
  if (!preview) dialog.querySelector('.finalMove').append(document.createTextNode(last));
  if (!still) {
    for (let i = 0; i < 84; i++) {
      const spark = document.createElement('i'),
        angle = Math.random() * Math.PI * 2,
        dist = 18 + Math.random() * 57;
      spark.style.cssText = `--x:${Math.cos(angle) * dist}vmax;--y:${Math.sin(angle) * dist}vmax;--a:${angle}rad;--t:${0.65 + Math.random() * 1.6}s;--delay:${0.18 + Math.random() * 0.48}s`;
      dialog.append(spark);
    }
  }
  dialog.showModal();
  dialog.querySelector('#skipMate').onclick = () => dialog.close();
  if (soundOn && (!mateVoice || muted)) {
    // Align the three impacts with the calligraphy and winner seal.
    for (const [delay, key, volume, speed] of [
      [200, 'metal', 0.65, 0.77],
      [480, 'heavy', 0.98, 0.72],
      [730, 'bell', 0.46, 0.61],
    ]) {
      cues.push(
        setTimeout(() => {
          if (dialog.open) playingClips.push(effect(key, volume, speed));
        }, delay),
      );
    }
  } else if (soundOn && mateVoice && !muted) {
    mateVoice.volume = volume;
    mateVoice.currentTime = 0;
    playTimer = setTimeout(
      () => {
        if (dialog.open) mateVoice.play().catch(() => onError?.('请检查播报音频或播放权限'));
      },
      still ? 0 : 190,
    );
  }
  exitTimer = setTimeout(() => dialog.close(), still ? 2200 : 3550);
};
