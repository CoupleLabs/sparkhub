# 来源复查与本地证据

复查针对正式馆藏中已登记的链接。编辑记录、下载的原始材料、审核意见和 SHA-256 摘要仅放在被 Git 忽略的 `.sparkhub/` 目录中。静态构建不会读入这些文件。向其他人提供证据前另行核对授权。

## 选择复查对象

```sh
npm run --silent evidence -- list
npm run --silent evidence -- queue
npm run --silent evidence -- list bg-be-gone
npm run --silent evidence -- check https://github.com/cristeigabriela/bg-be-gone/releases/tag/v1.2.0
npm run --silent evidence -- history
```

`list` 汇总不同馆藏对同一网址的引用，标明作品 ID 和用途。可按精确 URL 或作品 ID 过滤。奖项依据和版本发布页优先排列。`queue` 仅保留仍有待核实引用的 URL。结果页被多件作品共用时，每件作品单独核验。

`check` 要求指定已登记的 URL 或 ID。仅对允许直接访问的条目发送 HEAD 请求，不跟随跳转。Devpost 及注明需浏览器人工访问的信源跳过网络请求，标为 `manual`。如网站还有其他访问限制，请改用人工复查。

| 状态 | 下一步 |
| --- | --- |
| `unchecked` / `manual` | 选择适合的核验方式 |
| `responded` | 仅表示收到成功响应。奖项及版本仍需查看原文 |
| `redirect` | 核实返回的目标地址和作品身份，再决定是否更改馆藏 |
| `restricted` | 401、403、429、451 等受限响应保留待复查 |
| `temporary` | 超时、服务器异常或不支持 HEAD 等情况稍后再试 |
| `missing` | 404 或 410 先查作者原站和主办方清单 |
| `verified` / `confirmed-missing` / `pending` | 人工核实、人工确认失效或继续待查，均保留记录，不自动下架 |

## 记录结论

核对后将以下 JSON 保存为本地文件，例如 `.sparkhub/review.json`。

```json
{
  "workId": "bg-be-gone",
  "status": "verified",
  "publishedAt": "2026-12-01",
  "note": "GitHub v1.2.0 版本记录列出了 Windows 和 Linux 安装包。"
}
```

```sh
npm run --silent evidence -- review https://github.com/cristeigabriela/bg-be-gone/releases/tag/v1.2.0 .sparkhub/review.json
```

- `discoveredAt` 是首次发现日期，`publishedAt` 是原作或所核对版本的发布日期，`resultDate` 是官方结果日期。三者均可省略，已知时填 `YYYY-MM-DD`。有明确结果日期的届次会在引用中保留原有日期。
- `checkedAt` 记录网络检查时间，`verifiedAt` 记录人工复核操作时间。未确定的原始日期留空。赛事举办日不能替代公告日。
- 每次复查追加记录，使用 `history` 查看历史。重新请求后可能重新进入待查清单。

## 留存及校验

人工取得许可后，把文件保存在公开目录之外。将说明保存为 `.sparkhub/copy.json`，填入文件路径、许可依据和副本用途。仅处理非空、最多 25 MB 的本地文件。

```json
{
  "file": ".sparkhub/release-facts.json",
  "permission": "自制的版本事实摘记，仅供内部核验",
  "note": "核对版本号、发布日期、安装包平台"
}
```

```sh
npm run --silent evidence -- save https://github.com/cristeigabriela/bg-be-gone/releases/tag/v1.2.0 .sparkhub/copy.json
npm run --silent evidence -- verify
```

副本按内容摘要存入 `.sparkhub/copies/`。同一份材料可以关联不同网址，同一网址可保留多版材料。相同网址重复保存相同内容不会增加记录。`verify` 重新计算摘要，缺失或内容不符时以非零状态退出。备份时将 `evidence.json` 与 `copies/` 一并保存。
