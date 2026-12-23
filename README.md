# 幻湾 Arcade

[游戏目录](https://tjhhhhhwwh.github.io/ai-games/#catalog) · [站内原创](https://tjhhhhhwwh.github.io/ai-games/#originals) · [独立新作](https://tjhhhhhwwh.github.io/ai-games/#indie) · [创作练习](https://tjhhhhhwwh.github.io/ai-games/#prompts) · [投稿](https://tjhhhhhwwh.github.io/ai-games/submit.html)

静态站，内容与代码分开维护。手机、电脑都可直接玩本站游戏。外部入口包括游戏、演示、工具和下载等，不代表都能立即试玩。按 `/` 搜索，`Esc` 关闭详情。收藏与最佳成绩仅保存在浏览器中，不使用外部统计服务。旧收藏继续使用 `blue-isle:stars` 和原条目 ID。

## 数据归属和编辑

- `data/games.json`：作品主表。`c` 编号来自 2026-12-22 快照，`hw-` 为站内原创，`ext-` 为独立采编。保留必要的[来源与许可说明](./CREDITS.txt)。外部项目均保留自己的权利。封面是本地原创主题插画，不是游戏截图。
- `data/prompts.json`：独立编写的练习，`gameId` 可选，指向作品稳定 ID，不再依赖网址相等。`url` 指参考来源或本站作品页。模型及作者信息来自公开参考项目，不是对练习效果的承诺。
- `data/editions.json`：`featured` 是精选海报、`leads` 是推荐顺序、`topics` 是专题。最新收录取最近 24 项。已收录条目改网址时请保留 ID；不要重复使用已删除的 ID。暂时打不开请标记复核，不要凭一次响应删除。
- `catalog.js`、`games/*.html`、`sitemap.xml` 和首页目录脚本的缓存版本均由 `tools/build.mjs` 生成，**不要手改生成物**。目录及练习正文、封面、游戏均不依赖远端 API。`games/` 专供生成页面，不放其他文件。

## 手动采编流程

在仓库根目录运行，使用 Node.js 22+ 标准库，不用安装 npm 依赖。仅采集需要已登录的 GitHub CLI。输出放在仓库之外，避免未经审核的稿件被 Pages 发布。下列两个操作都是按需执行，不定时运行，不会改动线上内容。

```sh
node tools/discover.mjs > ../candidates.json
node tools/check-links.mjs > ../links.json
```

1. 候选来自 GitHub 公开仓库搜索和本仓库最近 100 个打开的 Issue 中带 `[投稿]` 的表单；归一化入口及出处去重，不自动打开投稿网址。搜索标签不是 AI 参与证明。检查作者身份、项目说明、AI 使用依据、同作异名和设备限制。不要执行未知下载。
2. 外链工具依赖 `curl`，只对已发布且在工具允许列表中的普通 HTTPS 页面做限速 HEAD，不跟随跳转，排除带查询参数、下载和未审核地址。拒绝、跳转、超时或 404 都需人工复核。已知整个平台拒绝 HEAD 时不做重复请求。检查结果仅是编辑报告，不覆盖收录状态。
3. 选中候选后**另建** `../reviewed.json`。参考下方结构，替换为真实资料，自写介绍。仅记录可公开内容。`added` 是收录日，`collection` 从 23 开始。可选状态：`入口待复核`、`页面可访问（未实际试玩）`、`已实测可玩`（另附 `playtest` 日期/设备/操作结果）、`相关工具/演示页可访问（非完整游戏）`。投稿不等于授权转载。

```json
[{
  "decision": "通过", "id": "ext-example", "collection": 23, "added": "2026-12-23",
  "title": "作品名称", "author": "作者公开署名", "model": "未披露",
  "source": "https://example.org/devlog", "url": "https://example.org/game",
  "note": "自己编写的玩法摘要", "tags": ["探索", "休闲"],
  "evidence": "作者在开发日志描述的 AI 参与环节", "status": "入口待复核"
}]
```

```sh
node tools/review.mjs ../reviewed.json          # 校验，不写入
node tools/review.mjs ../reviewed.json --apply  # 整批校验后入库，不发布
node tools/build.mjs                           # 重新生成全部页面
node tools/build.mjs --check                   # 验证产物与数据一致
node --test tools/test.mjs                     # 运行数据回归测试
python3 -m http.server 8000 --bind 127.0.0.1   # 访问 http://127.0.0.1:8000/
```

4. 复核变更与预览，按需把新 ID 加入专题。提交数据与生成物，推送到 `main` 后由 GitHub Pages 从仓库根目录发布。不要提交未审核候选或个人联系方式。
