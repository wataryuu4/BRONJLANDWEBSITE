# DCD《祀学日记》NFC 隐藏角色页使用说明

本分支（`feat/dcd-nfc-character-pages`）提供简洁的单屏「工事中」NFC 隐藏页：无页眉页脚、无下滑长页，采用 Isle 岛海景背景（`assets/isle-sea.jpg`）、高对比度居中多语言警示带、斜置叠层立绘卡、双线印章与斜角名签对话框。

## 一、固定路径一览

> 所有 `/nfc/` 页面均不会出现在官网任何公开导航中，且已设置 `noindex, nofollow`。

| 角色 | 编号 | 罗马字 | 永久路径 | 线上地址（合并到 `main` 后） | 立绘 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| NFC 门禁页（无角色链接） | — | — | `/nfc/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/` | — |
| 笫咲影 | `NO.01` | `TSƏ QIAW JING` | `/nfc/zxy-7k3m/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/zxy-7k3m/` | `zxy.webp` |
| 爱丽斯 | `NO.02` | `ALYSE BUZZ` | `/nfc/alice-9r4p/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/alice-9r4p/` | `alice.webp` |
| 洛小儚 | `NO.03` | `LWO QIAW MƏNG` | `/nfc/lxm-5v2n/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/lxm-5v2n/` | `lxm.webp` |
| 苄 | `NO.??` | `BENZYL` | `/nfc/bian-4x8q/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/bian-4x8q/` | `nfc-bian.jpg`（神秘剪影卡） |

## 二、修改文案或新增角色

编辑 `content/nfc-characters.json` 即可：

- **修改文字**：直接改动 `topTape` / `bottomTape`（上下警示带），或各角色的 `stamp`（印章）、`message`（对话框提示）。
- **无立绘神秘角色**：将 `portrait` 留空 `""` 并设 `"silhouette": true`，会自动渲染与同系列尺寸一致的暗紫半调神秘剪影卡（参考 `苄`）。
- **后续升级为博客/寄语**：将 `status` 改为 `"active"`，并在 `entries` 数组中填入 `{ "date": "YYYY-MM-DD", "title": "标题", "body": "正文" }`，无需更换 NFC 链接。

完成后运行：

```bash
npm run build && npm test
```
