# 幻湾 Arcade · AI 游戏厅

[进入游戏大厅](https://tjhhhhhwwh.github.io/ai-games/) · [Prompt 库](https://tjhhhhhwwh.github.io/ai-games/#prompts) · [我的收藏](https://tjhhhhhwwh.github.io/ai-games/#favorites)

独立的蓝灰色静态网站，包含像素夜港插画、可滑动的编辑精选、网格与列表视图、游戏和提示词索引、组合筛选、收藏与随机推荐。点击「探索游戏」或通过 [游戏目录](https://tjhhhhhwwh.github.io/ai-games/#catalog) 直达目录。在筛选面板勾选「有关联 Prompt」，即可从游戏卡片进入相关练习。按 `/` 聚焦搜索，`Esc` 关闭详情。收藏仅保存在当前浏览器；随机推荐先展示作品详情，不会自动启动第三方游戏或下载。

## 本地运行与发布

在项目目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 `http://127.0.0.1:8000/`。无需安装项目依赖。GitHub Pages 发布源为 `main` 分支根目录，推送后由 GitHub 自动重新部署。

- `index.html`、`style.css`、`app.js`：页面、样式和交互。
- `art/`、`scenery.js`、`mark.svg`：原创像素夜港、精选海报、程序化卡面和标识。
- `catalog.js`：2026-12-22 的索引快照，405 个条目、21 个合集、207 个公开主题及对应的幻湾练习。条目也包括场景、工具、源码、下载等；同一作品可对应多条独立练习。访问状态不是实时可用性保证。

## 数据维护

游戏索引和提示词练习全部随站点发布。没有同步脚本、第三方 CDN、远程图片、在线字体或运行时 API。用户主动点击外链时才访问外部网站。收藏继续沿用原存储键及条目 ID。旧收藏里的提示词现在打开同主题练习，可通过「参考来源」找回原帖。

编辑 `catalog.js` 时，每行一条记录。新增条目使用稳定、唯一的 `id`，不要重用删除项的编号。游戏使用 `collection`、`tags`、`status`、`note`，练习使用 `topic`（参考主题）、`title`（本站练习标题）、`text`（本站撰写的正文）、`language`、`kind` 和 `game_url`。`author` 与 `model` 为参考信息，`url` 为作品入口或原帖。更新后同步修改 `index.html` 中对应文件的版本号。

目录封面由 `scenery.js` 在浏览器内生成，不是第三方截图。模型与来源是原项目的索引信息，不代表本站练习出自这些作者或经对应模型实测。详见 [数据来源与许可](./CREDITS.txt)。

[提交作品、更正或移除请求](https://github.com/tjhhhhhwwh/ai-games/issues/new)
