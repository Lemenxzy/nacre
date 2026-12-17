import type { GuideDoc } from '../types'

/** 更新日志：文档站「开始」分组的一页，MCP 经 get_component('changelog') 与 nacre://changelog 读到；包根目录的 CHANGELOG.md 由 ui-docs 从这里生成 */
export const doc: GuideDoc = {
  kind: 'guide',
  key: 'changelog',
  title: '更新日志',
  summary: '每个版本改了什么，升级时要改哪里。',
  markdown: `版本号写在 \`nsh.json\`，每个版本在仓库里有同名 tag（如 \`v0.3.0\`）。NSH 按版本号缓存模块，升级组件库时以 tag 为准。0.x 期间，stable API 的破坏性变更进入次版本；experimental 与 internal 的导出随时可能变，见导出清单 \`exports.json\`。

## 0.3.0（2026-12-17）

已在 NSH 正式版 0.10.0 上验证，也兼容 0.9。

### 升级时要改

- \`DropdownMenu\` 的 \`alignToValue\` 改名为 \`selectLike\`，行为不变，旧名不留别名。
- 删除导出 \`ChatTimeDivider\`（\`nacre/chat\`），改用 \`ChatSystemLine\`：居中的系统行，撤回提示和系统文字消息都用它，可被定位、搜索命中、右键。
- 删除导出 \`TOUCH_CELL\`，改用 \`touchCell()\`，配 \`touchSeparator()\` 使用。
- NSH 0.10 起，没写参数类型的 \`computed((previous) => …)\` 会被推成加载信息而报类型错（NSH #6341 在 0.10.0 之后修复）。组件库内部已按 \`(previous: T | undefined) => …\` 写明；应用里有同样写法的也要这样改。

### 改名，旧名仍可用

显示模式不再用布尔参数。旧参数标为弃用，新旧都给时以新参数为准：

| 组件 | 旧 | 新 |
|---|---|---|
| \`Tabs\`（rail） | \`compact\` | \`size: 'default' \\| 'sm'\` |
| \`ToolbarButton\` | \`compact\` | \`display: 'labeled' \\| 'icon'\` |
| \`Pager\`（\`QueryTable\` 的 \`pager\` 一并透传） | \`compact\` | \`variant: 'default' \\| 'minimal'\` |
| \`PaneHeader\` 返回钮 | \`back.compact\` | \`back.variant: 'labeled' \\| 'icon'\` |
| \`RadioRow\` | \`inline\` | \`variant: 'default' \\| 'inline'\` |
| \`Alert\` | \`inline\` | \`variant: 'default' \\| 'inline'\` |

### 新增

- stable：\`PanelLoading\`，面板统一的加载与空态。
- experimental：\`FormGroup\` / \`FormRow\`（分组设置卡），\`LanguagePicker\`，\`RecordDisclosure\`，\`DisclosureContent\`，\`SeparatedText\` / \`SeparatorDot\`（用圆点分隔的行内文字），\`SwipeRow\`（触控左滑操作），\`ChatSystemLine\`，\`bubbleRadii\`，\`textParts\` / \`joinText\`，\`touchContentInset\` / \`touchPageValue\` / \`touchTextStyle\` / \`TOUCH_PAGE_TOKENS\`。
- \`QueryTable\` 新增 \`headerAccessory\`：叠在表头行右端、不占列宽，适合放列设置钮。
- \`Tabs\` 新增 \`bar="pane"\`：页签栏与栏头同高（48）。
- \`Avatar\` 新增 \`shape\`（\`circle\` / \`rounded\`）与按人取色的 \`colorSeed\` / \`colorIndex\`。

### 改进与修复

- 消息气泡改为两侧同色的干净版，名字和时间移到气泡外，组头对齐收发气泡外沿。
- 统计横条的格子可点、可平分整行；\`StatCard\` 的环比固定在数字下面。
- 图标栏放大一号（格子 36、图标 20），当前页用实心图标；纯图标操作都有悬停提示。
- 筛选菜单与下拉按触发器和选项定宽；命令面板在窄窗口里不再偏左。
- \`QueryTable\` 换完一批后重查不再先看到骨架淡出；换页与筛选后的重建分帧进行。
- 动效散值收进 token；颜色主题与文档站色表同步更新。
- 文档站与画廊重做，手机画廊与 PC 画廊同一套结构。

## 0.2.0（2026-12-09）

尺寸名与语气名按组件标准（\`docs/component-standard.md\`）§1、§2 统一。

### 升级时要改

- \`ListRow\` 的 \`size\`：\`md\` 从 36 改为 32（原来 \`sm\` 的紧凑行），默认档改名 \`lg\`（36）。原来写 \`size="md"\` 的改成 \`size="lg"\`；原来的 \`sm\` 仍可用，等同新的 \`md\`。显式给了 \`height\` 时一律以它为准，不再被 \`size\` 盖掉；紧凑行的水平内边距不随 \`height\` 变，触控端定高不到 44 的可点行由 hitSlop 把点击区补到 44。
- \`QueryTable\` 的 \`density\` 与 \`ColumnSettings\` 的 \`density\` / \`onDensity\`：紧凑档叫 \`compact\`，\`onDensity\` 现在回调 \`'compact'\`（原为 \`'dense'\`），参数类型收窄为新增的 \`TableDensityValue\`（\`'default' | 'compact'\`），只存这两个值的调用方可以直接把 setter 传进去。输入一侧（\`density\`、\`TableDensity\`）仍认 \`'dense'\`、按紧凑画；读回旧版本存下的值时，校验要同时认 \`'compact'\` 和 \`'dense'\`。
- 下面这些导出已删除，没有保留旧名：
  - \`nacre/chat\` 的 \`ChatComposerFrame\` → \`ComposerFrame\`。
  - \`nacre/call\` 的 \`CallStatusCard\` → \`CallPanelHeader\`（通话面板的表头，状态卡的其余部分由应用自己排）。
  - \`TouchTextArea\` → \`TextField\` 加 \`multiline\`（行数用 \`rows\`）。
  - \`RailTabs\` / \`RailTabItem\` → \`Tabs variant="rail"\`。
  - \`POPUP_CARD\`、\`fadeStyle\`、\`SHELL_CARD_CLASS\`：没有替代。内容区不再画浮卡，弹出面用 \`FloatSurface\`。

### 改名，旧名仍可用

已标弃用，两者都给时以新名为准：\`ListActionRow\` \`size="md"\` → \`lg\`，\`IconBadge\` \`size="sm"\` → \`xs\`，\`Button\` \`tone="danger"\` → \`destructive\`，\`Badge\` \`tone="attention"\` → \`destructive\`，\`toast.show\` 的 \`kind\` → \`tone\`（\`error\` → \`destructive\`），\`QueryColumn\` 的 \`tone\` → \`emphasis\`，\`DescriptionList\` \`density="comfortable"\` → \`default\`，\`FloatSurface\` 的 \`bare\` / \`solid\` / \`mark\` → \`variant\`（\`shadow\` / \`solid\` / \`mark\`）。

### 其他

\`TEXT_SIZE\` 升为 stable。
`,
  en: {
    title: 'Changelog',
    summary: 'What changed in each version and what to change when upgrading.',
    markdown: `Each version has a tag of the same name in the repository (for example \`v0.3.0\`); the version is in \`nsh.json\`. NSH caches modules by version, so upgrade by tag. During 0.x, breaking changes to stable APIs go into minor versions; experimental and internal exports may change at any time, see \`exports.json\`.

## 0.3.0 (2026-12-17)

Verified on NSH 0.10.0; also works on 0.9.

### Changes required when upgrading

- \`DropdownMenu\`'s \`alignToValue\` is renamed \`selectLike\`. Behavior is unchanged and the old name has no alias.
- The \`ChatTimeDivider\` export (\`nacre/chat\`) is removed. Use \`ChatSystemLine\`: a centered system line used for recall notices and system text messages, which can be located, matched by search and right-clicked.
- The \`TOUCH_CELL\` export is removed. Use \`touchCell()\` together with \`touchSeparator()\`.
- From NSH 0.10, \`computed((previous) => …)\` without a parameter type is inferred as load info and fails type checking (NSH #6341 fixes it after 0.10.0). The library now writes \`(previous: T | undefined) => …\`; apps with the same pattern need the same change.

### Renamed, old names still work

Display modes no longer use booleans. The old props are deprecated; when both are given, the new one wins:

| Component | Old | New |
|---|---|---|
| \`Tabs\` (rail) | \`compact\` | \`size: 'default' \\| 'sm'\` |
| \`ToolbarButton\` | \`compact\` | \`display: 'labeled' \\| 'icon'\` |
| \`Pager\` (also through \`QueryTable\`'s \`pager\`) | \`compact\` | \`variant: 'default' \\| 'minimal'\` |
| \`PaneHeader\` back button | \`back.compact\` | \`back.variant: 'labeled' \\| 'icon'\` |
| \`RadioRow\` | \`inline\` | \`variant: 'default' \\| 'inline'\` |
| \`Alert\` | \`inline\` | \`variant: 'default' \\| 'inline'\` |

### Added

- stable: \`PanelLoading\`, the shared loading and empty state for panels.
- experimental: \`FormGroup\` / \`FormRow\` (grouped settings cards), \`LanguagePicker\`, \`RecordDisclosure\`, \`DisclosureContent\`, \`SeparatedText\` / \`SeparatorDot\` (inline text separated by dots), \`SwipeRow\` (swipe actions on touch), \`ChatSystemLine\`, \`bubbleRadii\`, \`textParts\` / \`joinText\`, \`touchContentInset\` / \`touchPageValue\` / \`touchTextStyle\` / \`TOUCH_PAGE_TOKENS\`.
- \`QueryTable\` adds \`headerAccessory\`: placed over the right end of the header row without taking column width, for a column settings button.
- \`Tabs\` adds \`bar="pane"\`: the tab bar matches the pane header height (48).
- \`Avatar\` adds \`shape\` (\`circle\` / \`rounded\`) and per-person colors through \`colorSeed\` / \`colorIndex\`.

### Improvements and fixes

- Chat bubbles are the same color on both sides, with names and times outside the bubble; group headers align with the outer edge of the bubbles.
- Stat strip cells can be pressed and can share the row evenly; \`StatCard\` keeps the change below the number.
- The icon rail is one size larger (36 cells, 20 icons) with filled icons for the current page; icon-only actions all have tooltips.
- Filter menus and dropdowns are sized by the trigger and options; the command palette no longer shifts left in narrow windows.
- \`QueryTable\` no longer flashes the skeleton when querying again after a batch; rebuilding after paging and filtering is spread over frames.
- Loose motion values moved into tokens; color themes and the docs site palette are updated.
- The docs site and galleries are rebuilt, with the same structure for the touch and desktop galleries.

## 0.2.0 (2026-12-09)

Size and tone names follow the component standard (\`docs/component-standard.md\`, §1, §2).

### Changes required when upgrading

- \`ListRow\` \`size\`: \`md\` changes from 36 to 32 (the old compact \`sm\` row) and the default size is renamed \`lg\` (36). Change \`size="md"\` to \`size="lg"\`; the old \`sm\` still works and equals the new \`md\`. An explicit \`height\` always wins over \`size\`; compact rows keep their horizontal padding regardless of \`height\`, and on touch a pressable row shorter than 44 gets hitSlop up to 44.
- \`QueryTable\` \`density\` and \`ColumnSettings\` \`density\` / \`onDensity\`: the compact value is \`compact\`, \`onDensity\` reports \`'compact'\` (was \`'dense'\`), and its parameter type narrows to the new \`TableDensityValue\` (\`'default' | 'compact'\`). Inputs (\`density\`, \`TableDensity\`) still accept \`'dense'\` as compact; when reading values stored by an older version, accept both \`'compact'\` and \`'dense'\`.
- These exports are removed without aliases:
  - \`ChatComposerFrame\` in \`nacre/chat\` → \`ComposerFrame\`.
  - \`CallStatusCard\` in \`nacre/call\` → \`CallPanelHeader\` (the call panel header; the app lays out the rest of the status card).
  - \`TouchTextArea\` → \`TextField\` with \`multiline\` (lines via \`rows\`).
  - \`RailTabs\` / \`RailTabItem\` → \`Tabs variant="rail"\`.
  - \`POPUP_CARD\`, \`fadeStyle\`, \`SHELL_CARD_CLASS\`: no replacement. Content areas no longer draw floating cards; use \`FloatSurface\` for popups.

### Renamed, old names still work

Deprecated; when both are given the new name wins: \`ListActionRow\` \`size="md"\` → \`lg\`, \`IconBadge\` \`size="sm"\` → \`xs\`, \`Button\` \`tone="danger"\` → \`destructive\`, \`Badge\` \`tone="attention"\` → \`destructive\`, \`toast.show\` \`kind\` → \`tone\` (\`error\` → \`destructive\`), \`QueryColumn\` \`tone\` → \`emphasis\`, \`DescriptionList\` \`density="comfortable"\` → \`default\`, \`FloatSurface\` \`bare\` / \`solid\` / \`mark\` → \`variant\` (\`shadow\` / \`solid\` / \`mark\`).

### Other

\`TEXT_SIZE\` becomes stable.
`,
  },
}
