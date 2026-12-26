# DCD《祀学日记》NFC 隐藏角色页使用与维护指南

本分支（`feat/dcd-nfc-character-pages`）在不改动现网 `main` 分支和任何公开导航的前提下，新增了面向实体 NFC 周边的隐藏角色专属页体系。视觉语言严格对齐 `src/dcd.css` 的典雅档案刊物风，同时通过角色专属色调、半调网点底纹与线性徽记区分每一位角色。

## 一、当前固定路径一览

> 以下路径不会出现在官网任何公开页面中，且均已配置 `noindex, nofollow`，防止被搜索引擎收录。合并到 `main` 并触发 GitHub Pages 部署后，即可直接写入实体 NFC 芯片。

| 角色 | 罗马字 | 档案编号 | 本地预览路径 | 线上地址（合并到 `main` 后） | 当前状态 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 门禁入口（无角色链接） | — | — | `/nfc/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/` | 引导页 |
| 笫咲影 | `TSƏ QIAW JING` | `FILE 01` | `/nfc/zxy-7k3m/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/zxy-7k3m/` | 筹备中（含残页彩蛋） |
| 爱丽斯 | `ALYSE BUZZ` | `FILE 02` | `/nfc/alice-9r4p/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/alice-9r4p/` | 筹备中（含残页彩蛋） |
| 洛小儚 | `LWO QIAW MƏNG` | `FILE 03` | `/nfc/lxm-5v2n/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/lxm-5v2n/` | 筹备中（含残页彩蛋） |

## 二、如何新增一个角色页（约 3 分钟）

1. 将角色立绘图片放入 `assets/`（例如 `assets/cy.webp`）。如果立绘暂未完成，可将 `portrait` 留空 `""`，系统会自动渲染与同系列一致的半调网点占位卡。
2. 编辑 `content/nfc-characters.json`，在 `characters` 数组中追加一条记录（保持 `slug` 简短且带随机后缀，避免被轻易猜出）：
   - `id`: 唯一英文标识（用于本地感应次数记录 `bjd_nfc_visits_<id>`）
   - `slug`: 永久 URL 目录名（如 `cy-4m8k`，烧录进 NFC 后**请勿修改**）
   - `theme`: 该角色专属色板（`accent` / `accentDeep` / `tint` / `halftone` / `secondary` / `sealBg`）
   - `emblem`: 几何徽记，目前支持 `compass`、`key`、`prism`
   - `draftNotes`: 施工中/筹备中阶段可翻阅的“残页”彩蛋文本数组
3. 执行构建与校验：
   ```bash
   npm run build && npm test
   ```

## 三、如何升级为正式“角色博客 / 寄语”（无需更换 NFC 链接）

后续正式内容准备就绪后，只需编辑 `content/nfc-characters.json` 中对应角色的字段：

1. 将 `"status": "coming-soon"` 改为 `"status": "active"`。
2. 更新 `statusLabel`、`sealStamp`（如 `"手记连载中"`）与 `constructionTitle` / `constructionLead`。
3. 在 `entries` 数组中添加文章对象：
   ```json
   {
     "date": "2027-01-15",
     "tag": "角色寄语",
     "title": "第一篇岛屿随笔",
     "body": "正文内容，支持换行。"
   }
   ```
4. 重新运行 `npm run build && npm test` 并提交部署，用户轻触同一枚 NFC 周边即可直接看到最新内容。

## 四、分支交付说明

- 本次开发在独立分支 `feat/dcd-nfc-character-pages` 完成，`main` 分支和现网页面保持原状。
- 审核预览确认无误后，在 GitHub 创建 Pull Request 将该分支合并入 `main`，`.github/workflows/pages.yml` 会自动构建并部署到 GitHub Pages。
