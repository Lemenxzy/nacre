# Nacre

Native TSX components for [NSH](https://nsh.dev) apps on desktop and touch: buttons, fields, filters, tables, overlays, chat and call widgets, one semantic token set for light and dark. Docs and a live playground: <https://nacre.chuzilaoxu.uk>.

> 公开仓库 <https://github.com/Lemenxzy/nacre> 是单向镜像：组件库目前随长桥客服工作台一起演进，在工作台仓库的 `packages/ui` 里开发，合并后用 `scripts/sync-nacre.ts` 同步到公开仓库。欢迎提 issue；暂不接收 PR，镜像同步会覆盖公开仓库里的直接修改。API 稳定前版本停在 0.x，不打 tag。

Nacre 是用于 NSH 原生 TSX 应用的组件库。它提供按钮、输入框、筛选、表格、弹层和触控控件，另有会话和电话组件。0.1.0 候选版已在 NSH 0.8.0 nightly `96acc34` 上验证。主题生成工具需要 Node.js 22.6 或更高版本。Node.js 22.6–22.17 需设置 `NODE_OPTIONS=--experimental-strip-types`。

## 接入

把组件库克隆到应用旁边，在应用根目录执行以下命令。

```sh
git clone https://github.com/Lemenxzy/nacre ../nacre
nsh add --path ../nacre
node ../nacre/theme/theme-import.ts --app .
nsh check
nsh build
```

在应用的 `nsh.json` 将 `theme` 设为 `"theme.json"`。生成器写入应用的 `theme.json`、三套 `themes/*.json` 和应用配置的 `tailwind` 段。提交这些文件及 `nsh.lock`，CI 运行 `node ../nacre/theme/theme-import.ts --app . --check` 检查主题键和生成值。消费端可在 `themes/app.json` 的 `tokens` 加入自己的浅深色值，在 `skins` 覆写各皮肤的品牌色。在同一文件的 `tailwind` 中可覆写预设的字号或圆角。生成器保留应用配置中额外的字号、圆角和其他组。

```tsx
import { View, appInfo, effect, mount } from 'nsh'
import { Button, assertTheme, setUiLocale } from 'nacre'

setUiLocale('zh-CN')
mount(() => {
  if (appInfo().development) effect(assertTheme)
  return <View class="flex-1 bg-background"><Button>确定</Button></View>
})
```

| 入口 | 用途 |
| --- | --- |
| `nacre` | 通用组件、主题校验、文案与动效 |
| `nacre/chat` | 消息气泡、引用、时间线、输入区 |
| `nacre/call` | 电话状态卡与面板标题 |
| `nacre/testing` | 截图与真实平台判断 |
| `nacre/theme.json` | 共享结构值与浅深颜色 |
| `nacre/tailwind.json` | 圆角、字号、缓动预设 |

默认文案使用简体中文，可通过 `setUiLocale` 切换繁体中文、英语或日语。开发态 `assertTheme()` 在当前外观缺少自定义 token 时抛出含键路径的错误。内建键可由 NSH 兜底，系统字体在运行时用空值表示，CI 的文件比对覆盖这些声明。

## 画廊与验证

在线文档与交互画廊：<https://nacre.chuzilaoxu.uk>（中英文文档、全文搜索、桌面与触控画廊）。

站点源码在 `site/`，真实示例来自 Nacre 画廊。自行构建需要 Node.js 22.23.4+ 和与本仓库固定版本一致、已安装 Web 组件的 NSH CLI。在 `site/` 运行 `npm ci`、`npm run build`。本地浏览用 `npm run preview`，浏览器回归用 `npx playwright install chromium` 和 `npm test`。测试会将从文档复制的代码保存为 `test-results/select-consumer.tsx`，可用 `node scripts/check-example.mjs test-results/select-consumer.tsx` 在临时应用里验证。部署到有项目成员鉴权的 HTTPS 域名时，可在构建前用 `NACRE_SITE_ORIGIN` 指定站点源地址。

在组件库根目录运行以下命令。画廊通过自己的锁文件引用父目录的 Nacre。

```sh
nsh run example
nsh check example
nsh test example
node scripts/test-consumer.ts
node theme/theme-import.ts --check
node scripts/icons.ts --check
node scripts/ui-exports.ts --check
node scripts/ui-docs.ts --check
```

`scripts/test-consumer.ts` 创建目录外的独立应用，安装、生成并检查主题，然后通过六个入口完成构建与运行时验证。在 macOS 可追加 `--target macos` 运行真实窗口测试。

组件开发与验收见[组件标准](docs/component-standard.md)，颜色、结构与动效规则见[设计 token](docs/tokens.md)。平台限制、绕法和源码中的历史编号可查阅[兼容性说明](FINDINGS.md)。具体 API 和可复制示例见[组件目录](docs/llms.txt)及[英文目录](docs/llms.en.txt)。每个导出的入口和稳定性记录在[导出清单](exports.json)。在 0.x 期间，stable API 的破坏性变更进入次版本。

## 许可证

Apache-2.0，见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。`assets/icons` 与 `assets/icons-vw` 中的图标改自 [Lucide](https://lucide.dev)（ISC），许可声明见 [assets/LICENSE-lucide.txt](assets/LICENSE-lucide.txt)。
