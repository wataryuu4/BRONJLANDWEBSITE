# 彼界岛 Bronjland 官网 V2.2

## V2.2 新增
- DCD 独立系列入口 `dcd-series.html`；保留原 `dcd.html` 为具体作品专题。
- DCD 专题独立样式 `src/dcd.css`，含专属导航、故事、人物、系统、影像、作品信息与 FAQ。其他页面沿用 V2.1。
- 角色与影像在 `content/site.json` 的 DCD 作品条目内配置 `characters`、`media`，DCD 资讯自动选取含 DCD 标签的条目。
- 保留原素材用法：主视觉作为背景、人物图片作为角色介绍配图，不设画廊。
- 原参考站未能访问，视觉设计为原创方案；原图不在压缩包内。浏览器运行测试受环境限制，构建与静态链接检查通过。

## V2.1 保留功能
- DCD / 此界岛分别为独立系列；DCD 中以太世界属于作品中的作品。
- TRPG / TCG 独立企划，不假定世界观归属或发行时间。
- 移除美术画廊；美术用于背景、作品封面、角色配图和文章插图。
- 资讯支持多标签 AND 筛选、关键词搜索、置顶、站内文章或外部直链。搜索仅限已录入条目。
- CnGal 社团和 DCD 资料入口；PV1 为真实收录条目。无自动同步。
- 邮箱在 `content/site.json` 的 `email` 配置，默认空。设置真实地址后构建，关于页与页脚生成 mailto 链接。

## 本地启动
需要 Node.js 18+，无 npm 依赖。

```powershell
npm run build
npm test
npm run preview
```
打开 http://127.0.0.1:8080/。

## 素材
保留原仓库 `assets` 中的全部图片。预览时复制这些图片至 `dist/assets/`，构建保留已有图片。原图不包含在压缩包中，缺图时尝试从原公开仓库远程加载；网络不可用时使用背景色。不要用旧 CSS/JS 覆盖 `portal.css` 或 `portal.js`。

## 发布资讯
编辑 `content/site.json` 的 `journal` 数组。下列为格式示例，不是实际公告：

```json
{
  "id": "example-announcement",
  "title": "公告标题",
  "category": "公告",
  "tags": ["DCD", "版本更新"],
  "date": "YYYY-MM-DD",
  "description": "摘要",
  "pinned": true,
  "draft": true,
  "sections": [{"title":"正文标题", "text":"正文内容"}]
}
```
把日期替换为真实日期，审核后 `draft: false` 再构建。`pinned: true` 将置顶。文章可选 `image` 封面或在 `sections` 中使用 `image`、`caption`。外部资讯使用 `url`（HTTPS）及 `source`，不必填 `sections`，自动直接跳转。现有资讯仅包含可核实的 PV1 外链；其他历史公告可按需录入。不要将内部未公开资料放在公开 GitHub 仓库（即使 draft=true）。

## 修改企划与作品
`series` 为系列入口；`works` 为具体作品；`worlds` 为此界岛系列的公开世界观导览；`projects` 为游戏企划。新增具体系列、作品的入口关系需同步调整 `series` 与生成模板。成员资料在 `members` 配置。提交前审核设定、文案、素材授权。

## 部署到原 GitHub Pages
建议在原仓库另建分支，备份后将 `dist/` 内部的文件合并到原仓库根目录，保留原 `assets` 图片和 `.nojekyll`。如果部署过 V2.0，需手动删除旧 `archive.html`、`archive-*.html`、`journal-site-guide.html`，这些旧页面已停用（V2.1 构建会从本地 dist 自动清理）。不要直接删除整个 assets 目录。检查线上首页、资讯和手机导航后再合并。原 `dcd.html`、`universe.html`、`journal.html` 等入口继续有效。

源码建议独立保留或纳入仓库；后续每次改数据时执行 build 并部署 dist 的内容。不要同时维护生成后的 HTML 与生成器。

## 本地接入说明

已将旧版网页图片复制到 `dist/assets/`，构建会保留这些图片。原图仍在暂存图库。GitHub Pages 工作流会先构建和检查，再发布 dist。旧版源码备份位于 .backups，不提交至 GitHub。

当前 GitHub 工作目录为 `site/`（已有 origin），其中根目录页面兼容原发布方式；源码位于 src、content，构建输出位于 dist，Actions 发布 dist。不要删除 site/.git。
