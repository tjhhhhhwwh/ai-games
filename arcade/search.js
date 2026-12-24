importScripts('rules.js?v=20');
self.onmessage = ({ data: { board, side, level } }) =>
  self.postMessage(Xiangqi.analyze(board, side, level));
