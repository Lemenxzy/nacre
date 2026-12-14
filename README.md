# Nacre

Native TSX components for [NSH](https://nsh.dev) apps on desktop and touch: buttons, fields, filters, tables, overlays, chat and call widgets, one semantic token set for light and dark. Docs and a live playground: <https://nacre.chuzilaoxu.uk>.

> 公开仓库 <https://github.com/Lemenxzy/nacre> 是单向镜像：组件库在一个上游应用仓库里开发，改动合并后用 `scripts/sync-nacre.ts` 同步到这里。API 稳定前版本停在 0.x，不打 tag。
>
> 欢迎提 issue 和 PR。PR 在这里评审；被接受的改动由维护者移植到上游，再随下一次同步回到这里，所以 PR 会标为「已移植」后关闭，而不是直接合并。

**Contributing.** This repository is a one-way mirror: Nacre is developed inside an upstream app repository and synced here with `scripts/sync-nacre.ts`. Issues and pull requests are welcome. Pull requests are reviewed here; an accepted change is ported upstream by a maintainer and comes back with the next sync, so the PR is closed as "ported" rather than merged directly.

Nacre 是用于 NSH 原生 TSX 应用的组件库。它提供按钮、输入框、筛选、表格、弹层和触控控件，另有会话和电话组件。0.2.0 已在 NSH 0.9.0 nightly `edf8be2` 上验证。主题生成工具需要 Node.js 22.6 或更高版本。Node.js 22.6–22.17 需设置 `NODE_OPTIONS=--experimental-strip-types`。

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

用 `nsh run example` 打开原生桌面画廊。首页的会话看板可以暂停，点击指标可跳到对应示例。在「一份 TSX，多种外观」里调整圆角、高度、间距和输入框内边距，复制主题参数或源码。离开首页会还原临时参数。

「组件画廊」按分类或收藏筛选，⌘K / Ctrl+K 搜索组件和示例。进入文档后，F6 在侧栏、工具栏、正文和本页目录之间移动。需要集中检查所有基础控件时，打开侧栏「组件基线」。

桌面画廊与站点共用 `docs/gallery.json` 的精选顺序和看板数据。品牌图和工作台截图放在 `example/assets/site/`，站点构建时会同步到原有公开路径。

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

编程助手可通过 [csp-ui MCP 接入指南](docs/md/ai.md)配置本地服务。用 `search_components` 查找组件，用 `get_component` 按需读取示例、属性或完整文档。支持资源的客户端还可以直接读 `nacre://catalog` 和 `nacre://docs/zh-CN/field`。离线索引见[组件 JSON](docs/generated/catalog.json)。

组件开发与验收见[组件标准](docs/component-standard.md)，颜色、结构与动效规则见[设计 token](docs/tokens.md)。平台限制、绕法和源码中的历史编号可查阅[兼容性说明](FINDINGS.md)。具体 API 和可复制示例见[组件目录](docs/llms.txt)及[英文目录](docs/llms.en.txt)。每个导出的入口和稳定性记录在[导出清单](exports.json)。在 0.x 期间，stable API 的破坏性变更进入次版本。

### 0.2.0 迁移说明

尺寸名与语气名按[组件标准](docs/component-standard.md) §1、§2 统一。下面两处行为变了，升级时要改：

- `ListRow` 的 `size`：`md` 从 36 改为 32（原来 `sm` 的紧凑行），默认档改名 `lg`（36）。原来写 `size="md"` 的改成 `size="lg"`；原来的 `sm` 仍可用，等同新的 `md`。显式给了 `height` 时一律以它为准，不再被 `size` 盖掉；紧凑行的水平内边距不随 `height` 变，触控端定高不到 44 的可点行由 hitSlop 把点击区补到 44。
- `QueryTable` 的 `density` 与 `ColumnSettings` 的 `density` / `onDensity`：紧凑档叫 `compact`，`onDensity` 现在回调 `'compact'`（原为 `'dense'`），参数类型收窄为新增的 `TableDensityValue`（`'default' | 'compact'`），只存这两个值的调用方可以直接把 setter 传进去。输入一侧（`density`、`TableDensity`）仍认 `'dense'`、按紧凑画；读回旧版本存下的值时，校验要同时认 `'compact'` 和 `'dense'`。

其余旧名都还能用，已标弃用，两者都给时以新名为准：`ListActionRow` `size="md"` → `lg`，`IconBadge` `size="sm"` → `xs`，`Button` `tone="danger"` → `destructive`，`Badge` `tone="attention"` → `destructive`，`toast.show` 的 `kind` → `tone`（`error` → `destructive`），`QueryColumn` 的 `tone` → `emphasis`，`DescriptionList` `density="comfortable"` → `default`，`FloatSurface` 的 `bare` / `solid` / `mark` → `variant`（`shadow` / `solid` / `mark`）。

下面这些导出已删除，没有保留旧名，升级时要换：

- `nacre/chat` 的 `ChatTimeDivider` → `ChatSystemLine`（居中的系统行，撤回提示和系统文字消息都用它，可被定位、搜索命中、右键）。
- `nacre/chat` 的 `ChatComposerFrame` → `ComposerFrame`。
- `nacre/call` 的 `CallStatusCard` → `CallPanelHeader`（通话面板的表头，状态卡的其余部分由应用自己排）。
- `TouchTextArea` → `TextField` 加 `multiline`（行数用 `rows`）。
- `RailTabs` / `RailTabItem` → `Tabs variant="rail"`。
- `POPUP_CARD`、`fadeStyle`、`SHELL_CARD_CLASS`：没有替代。内容区不再画浮卡，弹出面用 `FloatSurface`。

`Avatar` 新增 `shape`（默认 `circle`，可选 `rounded`），以及按人取色的 `colorSeed` / `colorIndex`，原有写法不用改。`TEXT_SIZE` 升为 stable。

## 许可证

Apache-2.0，见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。`assets/icons` 与 `assets/icons-vw` 中的图标改自 [Lucide](https://lucide.dev)（ISC），许可声明见 [assets/LICENSE-lucide.txt](assets/LICENSE-lucide.txt)。
