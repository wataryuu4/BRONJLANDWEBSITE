# DCD《祀学日记》NFC 隐藏角色页使用说明

本分支（`feat/dcd-nfc-character-pages`）提供简洁的单屏「筹备中 / 工事中」NFC 隐藏页，无页眉页脚与下滑长页，整体风格对齐官网 DCD 档案刊物风（温纸色底纹、衬线字体、斜角印章），不同角色以官方立绘和对应色系区分。

## 一、固定路径一览

> 所有 `/nfc/` 页面均不会出现在官网任何公开导航中，且已设置 `noindex, nofollow`。

| 角色 | 罗马字 | 永久路径 | 线上地址（合并到 `main` 后） |
| :--- | :--- | :--- | :--- |
| NFC 门禁页（无角色链接） | — | `/nfc/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/` |
| 笫咲影 | `TSƏ QIAW JING` | `/nfc/zxy-7k3m/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/zxy-7k3m/` |
| 爱丽斯 | `ALYSE BUZZ` | `/nfc/alice-9r4p/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/alice-9r4p/` |
| 洛小儚 | `LWO QIAW MƏNG` | `/nfc/lxm-5v2n/` | `https://wataryuu4.github.io/BRONJLANDWEBSITE/nfc/lxm-5v2n/` |

## 二、修改文案或新增角色

编辑 `content/nfc-characters.json` 即可：

- **修改文字**：直接改动对应角色的 `stamp`（印章文字）或 `message`（对话框提示文字）。
- **新增角色**：将立绘放入 `assets/`（如暂未完成可将 `portrait` 留空 `""`），并在 `characters` 数组新增一条记录（含 `id`、`slug`、`name`、`romanized`、`theme`）。
- **后续升级为博客/寄语**：将 `status` 改为 `"active"`，并在 `entries` 数组中填入 `{ "date": "YYYY-MM-DD", "title": "标题", "body": "正文" }`，无需更换 NFC 链接。

完成后运行：

```bash
npm run build && npm test
```
