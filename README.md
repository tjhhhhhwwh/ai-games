# 幻湾 Arcade

[游戏目录](https://tjhhhhhwwh.github.io/ai-games/#catalog) · [站内原创](https://tjhhhhhwwh.github.io/ai-games/#originals) · [独立新作](https://tjhhhhhwwh.github.io/ai-games/#indie) · [创作练习](https://tjhhhhhwwh.github.io/ai-games/#prompts) · [投稿](https://tjhhhhhwwh.github.io/ai-games/submit.html)

静态站，内容与代码分开维护。手机、电脑都可直接玩本站游戏。外部入口包括游戏、演示、工具和下载等，不代表都能立即试玩。按 `/` 搜索，`Esc` 关闭详情。收藏与最佳成绩仅保存在浏览器中，不使用外部统计服务。旧收藏继续使用 `blue-isle:stars` 和原条目 ID。

## 数据归属和编辑

- `data/games.json`：作品主表。`c` 编号来自 2026-12-22 快照，`hw-` 为站内原创，`ext-` 为独立采编。保留必要的[来源与许可说明](./CREDITS.txt)。外部项目均保留自己的权利。封面是本地原创主题插画，不是游戏截图。
- `data/prompts.json`：独立编写的练习，`gameId` 可选，指向作品稳定 ID，不再依赖网址相等。`url` 指参考来源或本站作品页。模型及作者信息来自公开参考项目，不是对练习效果的承诺。
- `data/editions.json`：`featured` 是精选海报、`leads` 是推荐顺序、`topics` 是专题。最新收录取最近 24 项。已收录条目改网址时请保留 ID；不要重复使用已删除的 ID。暂时打不开请标记复核，不要凭一次响应删除。
- `catalog.js`、`games/*.html`、`sitemap.xml` 和首页目录脚本的缓存版本均由 `tools/build.mjs` 生成，**不要手改生成物**。目录及练习正文、封面、游戏均不依赖远端 API。`games/` 专供生成页面，不放其他文件。

## 云端采编与发布

`.github/workflows/arcade.yml` 用北京时间每日 00:17、08:17、16:17 搜索 GitHub（每组最近更新 30 项），每小时第 17 分钟检查投稿（最近 100 个开放 Issue，每轮最多查询 30 个投稿仓库），每日 03:37 另作存量巡检。定时运行可能排队。巡检只探测允许列表内适合 HEAD 的页面，其他标记为未检查；异常及跳转列在该次 Actions 摘要，不因单次失败下架。

- `tools/run.mjs` 默认预演，工作流使用 `--apply`。只采纳公开、非派生、未归档仓库声明的同名 HTTPS GitHub Pages 项目页，不直接信任投稿正文、外部下载、重定向或脚本。需可读 README、游戏特征、明确的 AI 参与说明和可访问 HTML。未达标跳过，读取失败可在后续采集重试。收录只代表规则通过，未试玩或担保外站内容。
- `tools/policy.mjs` 通过仓库 ID、来源和规范化入口去重。规则检查作者、名称、标签、描述、README 和入口 HTML 的文字；不运行游戏或识别图片、远程脚本、后续外站变化，可能误报、漏报。敏感候选只记录仓库编号、版本摘要及类别；不是私密数据库。已进待审的项目不会因下次规则未命中而自行发布。
- 站长在 GitHub Actions 的「幻湾 · 采编与管理」选择 main 手动运行：`off 编号` 下线、`on 编号` 恢复、`approve 编号 版本摘要` 重新检测并通过、`reject 编号 版本摘要` 拒绝。内容变化须重新采集复核。`scan` 检索、`issues` 检查投稿、`audit` 巡检、`deploy` 重试发布。逐条执行，等待成功再操作。仅允许站长账号手动执行；不可在网页填入令牌。公共仓库源数据、历史及运行记录仍然公开，下线不是从历史中抹除。
- `data/moderation.json` 记录下线、待审和拒绝。发布前过滤下线作品与关联练习，并重建推荐、详情及站点地图。工作流提交变更并直接部署站点产物，排除原始数据、工具和配置。直接推送 main 也会构建并发布。若要关闭定时采集但保留部署，请移除 schedule，勿禁用整个发布工作流。

## 手动补充采编流程

在仓库根目录运行，使用 Node.js 22+ 标准库，不用安装 npm 依赖。仅采集需要已登录的 GitHub CLI。输出放在仓库之外，避免未经审核的稿件被 Pages 发布。以下命令仅输出本地报告，不会改动线上内容。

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
node --test tools/test.mjs tools/automation.test.mjs # 运行数据回归测试
python3 -m http.server 8000 --bind 127.0.0.1   # 访问 http://127.0.0.1:8000/
```

4. 复核变更与预览，按需把新 ID 加入专题。提交数据与生成物，推送到 `main` 后由工作流构建并部署到 GitHub Pages。不要提交未审核候选或个人联系方式。
