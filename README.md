# 蓝屿 Arcade · AI 游戏厅

[进入游戏大厅](https://tjhhhhhwwh.github.io/ai-games/) · [Prompt 库](https://tjhhhhhwwh.github.io/ai-games/#prompts) · [我的收藏](https://tjhhhhhwwh.github.io/ai-games/#favorites)

独立的蓝灰色静态网站，包含像素海岛插画、精选轮播、游戏和提示词索引、组合筛选、收藏与随机推荐。按 `/` 聚焦搜索，`Esc` 关闭详情。收藏仅保存在当前浏览器；随机推荐先展示作品详情，不会自动启动第三方游戏或下载。

## 本地运行与发布

在项目目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 `http://127.0.0.1:8000/`。无需安装项目依赖。GitHub Pages 发布源为 `main` 分支根目录，推送后由 GitHub 自动重新部署。

- `index.html`、`style.css`、`app.js`：页面、样式和交互。
- `scenery.js`、`mark.svg`：原创像素海岛、程序化卡面和标识。
- `catalog.js`：2026-12-22 的索引快照，405 个条目、21 个合集、207 个公开指令单元。条目也包括场景、工具、源码、下载等；指令可能是节选或同一作品的多轮内容。访问状态不是实时可用性保证。

## 来源与权利说明

列表及简介改编自 [momozi1996 / awesome-gpt-6.3-astra-games](https://github.com/momozi1996/awesome-gpt-6.3-astra-games/tree/8e73e65fa701884b925517632715412a1bb404a8)，按上游声明采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本项目将 `games.yaml` 和三份提示词文件的条目元数据转换为浏览器索引，调整了排序、字段、ID 和展示方式。项目非上游官方网站，也不代表原作者背书。

不托管游戏本体、不在仓库中重新发布第三方截图或提示词全文。浏览器按需从 GitHub Raw 读取对应版本的公开截图和提示词文件，失败时使用 jsDelivr 备用地址，提示词文件另有 GitHub 公共 API 备用通道；不可用时展示原创插画或来源链接。插画不是实机画面。第三方素材与文本的权利归原作者所有，请按其许可使用。更换数据版本须同时核对原文块顺序、索引和分组数量。

[提交作品、更正或移除请求](https://github.com/tjhhhhhwwh/ai-games/issues/new)
