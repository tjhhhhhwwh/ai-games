'use strict';
// Don't load another site's game until the visitor asks to play.
const player = document.querySelector('#player');
const frame = player.querySelector('iframe');
const launch = document.querySelector('#launch');
const expand = document.querySelector('#expand');
launch.onclick = () => {
  player.hidden = false;
  frame.src = frame.dataset.src;
  frame.focus();
};
expand.hidden = !document.fullscreenEnabled;
expand.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await player.requestFullscreen();
    frame.focus();
  } catch {
    expand.hidden = true;
  }
};
document.addEventListener('fullscreenchange', () => {
  expand.textContent = document.fullscreenElement ? '退出全屏' : '全屏';
});
document.querySelector('#stop').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  frame.removeAttribute('src');
  player.hidden = true;
  launch.focus();
};
