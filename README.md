<div align="center">
  <a href="https://tjhhhhhwwh.github.io/ai-games/"><img src="./art/harbor.png" alt="幻湾 Arcade · 港湾夜色" width="800"></a>

# 幻湾 Arcade

**从一条提示词，走进一个可以玩的世界。**

[进入游戏大厅](https://tjhhhhhwwh.github.io/ai-games/#games) · [站内可玩](https://tjhhhhhwwh.github.io/ai-games/#originals) · [逛逛 Prompt 库](https://tjhhhhhwwh.github.io/ai-games/#prompts)

</div>

幻湾是一间可以边玩边学的 AI 游戏厅。你可以按题材寻找独立创作者的作品，也可以打开一款幻湾原创，玩上几分钟，再跟着配套练习试着做出自己的版本。

## [新游特辑](https://tjhhhhhwwh.github.io/ai-games/#premiere)

[海克斯大乱斗 · 5v5 同人版](https://tjhhhhhwwh.github.io/ai-games/games/guest-hex.html) 和 [运输船](https://tjhhhhhwwh.github.io/ai-games/games/guest-ship.html) 由第三方网页提供，在点击「开始游戏」后联网加载，推荐使用键鼠。飞车和鹈鹕骑行提供原站链接及备用入口。每款作品的详情页均附项目来源。

[几猫国产3A大作 · V1](./games/hw-jimao.html) 是站内可玩的 3D 射击游戏。键鼠或手机横屏双摇杆，切断三处中继后登船撤离。

## 第一局，想玩什么？

| 幻湾原创 | 玩法 | 可以尝试的改造 |
| --- | --- | --- |
| [楚汉棋苑 · 中国象棋](https://tjhhhhhwwh.github.io/ai-games/games/hw-xiangqi.html) | 五档皮卡鱼、同屏对弈、30 道连将杀、棋谱库与复盘评分。[经典棋盘](./arcade/xiangqi-classic.html) 仍可用。 | 在设置里试看「绝杀」并调整书法入场节奏。 |
| [雾灯誓约](https://tjhhhhhwwh.github.io/ai-games/games/hw-beacon.html) | 四职业九层冒险，在精英、遗物、奇遇和营地间抉择。 | 设计一种与灼烧联动的遗物。 |
| [风隙航线](https://tjhhhhhwwh.github.io/ai-games/games/hw-glide.html) | 三种机体飞越六片空域，挑战竞速、无尽与个人航迹。 | 设计一条双向气流带。 |
| [潮汐灯阵](https://tjhhhhhwwh.github.io/ai-games/games/hw-lights.html) | 三章 24 关，破解棱镜与共鸣，挑战最少步数。 | 设计带冷却时间的灯。 |
| [深海拾忆](https://tjhhhhhwwh.github.io/ai-games/games/hw-pairs.html) | 潜入深海，挑战漂移和限时模式，收集 18 种生物。 | 设计结冰牌面。 |
| [星港航线](https://tjhhhhhwwh.github.io/ai-games/games/hw-trail.html) | 24 段航程、方向箭头、虫洞和能量补给。 | 为星港设计两段式机关。 |

这些游戏都能在手机或电脑浏览器里直接玩。想找点意外的灵感？回到大厅点 **「随机开一局」**。喜欢的作品可以点爱心收藏，收藏和最佳成绩保存在当前浏览器中。

## 分享你的作品

欢迎[推荐一款游戏](https://tjhhhhhwwh.github.io/ai-games/submit.html)，也欢迎[反馈失效链接或申请更正、移除](https://github.com/tjhhhhhwwh/ai-games/issues/new)。

外部作品归各自创作者所有，部分需要登录、下载或使用桌面设备。封面包括作品预览与标注的主题海报。[来源与许可说明](./CREDITS.txt)

## 本地运行

完整体验请在目录中执行 `python3 -m http.server 8080 --bind 127.0.0.1`。运行 `node --test tests/*.test.mjs` 验证规则、残局和关卡。雾灯誓约、风隙航线、潮汐灯阵、深海拾忆、星港航线在首次操作后播放内置电子配乐。游戏内「设置」可分别调节音乐和音效、换用本地文件或恢复内置音乐。五款游戏共用本机音量偏好，不影响象棋。素材说明见 `arcade/retro/CREDITS.txt` 和 `arcade/sfx/CREDITS.txt`。增强版与经典棋盘均内置古琴《广陵散》《流水》，开局或首次操作棋盘时播放，可切歌或关闭。自选录音仅在本机使用，不上传。皮卡鱼下载期间先由内置引擎走棋，就绪后从下一手接管。

棋苑和《几猫》按非商业用途提供。棋谱和资讯从站点快照同步。皮卡鱼在本机运行，首次载入可能重载一次，需要 HTTPS 或 localhost；无法启用时自动切换到内置引擎。[引擎源码与许可](./arcade/xiangqi-web/engine/about.html) · [NNUE 使用条件](https://github.com/official-pikafish/Networks)。
