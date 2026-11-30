# 图标页签 RailTabs

> 右栏最外侧切面板的竖向图标页签（Xcode 检查器、Zendesk 上下文栏）：每格图标 + 两三个字的短名，悬停提示是全称；受控 value + onChange，value 为 null 表示面板收起，collapsible 时再点当前项收起。

状态：experimental · 组件：RailTabs、TouchNavigationBar、TouchTabBar

## 引入

```tsx
import { RailTabs, TouchNavigationBar, TouchTabBar } from 'nacre'
```

## 用法

放进 60 宽的栏里（每格 52 × 46）；collapsible 时再点当前项 onChange(null)，面板收起后栏仍在、没有当前项。icon 可以是图标名，也可以是应用自己的 SVG 资源（按 token 着色）。

```tsx
import { Text, View, signal } from 'nsh'
import { RailTabs, Swap, TEXT_SIZE } from 'nacre'
import type { RailTabItem } from 'nacre'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): RailTabItem<Panel>[] => [
  { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' },
  { value: 'copilot', label: '智能回答', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' },
  { value: 'quickReply', label: '快捷语', shortLabel: '快捷语', icon: 'zap' },
]

export function RailTabsUsage() {
  const panel = signal<Panel | null>('member')
  const current = () => panels().find((p) => p.value === panel())
  return (
    <View class="flex-row w-[440px] max-w-full h-[240px] rounded-lg border border-border overflow-hidden">
      <View class="flex-1 p-3 bg-card">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>会话区</Text>
      </View>
      {/* 面板开合：RailTabs 在收起 / 打开前自己配好布局动画，面板宽度 0 ↔ 180 顺滑过去；面板之间切换用 Swap 换内容 */}
      <If when={current()}>
        {(item) => (
          <View testID="rail-tabs-usage-panel" class="w-[180px] p-3 border-l border-border bg-card overflow-hidden">
            <Swap value={item().value}>
              <Text testID="rail-tabs-usage-current" class="text-body font-medium text-foreground">{item().label}</Text>
            </Swap>
          </View>
        )}
      </If>
      <View class="w-[60px] items-center py-2 border-l border-border bg-background">
        <RailTabs
          testID="rail-tabs-usage"
          accessibilityLabel="面板"
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
          collapsible
        />
      </View>
    </View>
  )
}
```

## 示例

### 手机底部导航

当前页通过受控 value 驱动。底部点按切页，同时更新顶部标题。

```tsx
import { View, signal } from 'nsh'
import { TouchNavigationBar, TouchTabBar, hairlineBottom } from 'nacre'

export function RailTabsTouchNavigation() {
  const tabs = () => [
    { value: 'chats', label: '会话', icon: 'chat' as const },
    { value: 'me', label: '我的', icon: 'user' as const },
  ]
  const page = signal('chats')
  // 一块缩小的手机屏：导航栏、内容区（plane）、底部标签栏，导航与标签栏同用 background 底
  return <View class="mx-4 rounded-xl overflow-hidden bg-background border border-border">
    <View class={hairlineBottom()}><TouchNavigationBar title={tabs().find((t) => t.value === page())!.label} /></View>
    <View class="h-24 bg-plane" />
    <TouchTabBar testID="demo-touch-tabs" tabs={tabs()} value={page()} onChange={(v) => page.set(v)} />
  </View>
}
```

### 不可收起与横排

不给 collapsible 时再点当前项不变；orientation="horizontal" 排成一行，方向键换成 ← →。

```tsx
import { View, signal } from 'nsh'
import { RailTabs } from 'nacre'
import type { RailTabItem } from 'nacre'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): RailTabItem<Panel>[] => [
  { value: 'member', label: '客户资料', shortLabel: '资料', icon: 'user' },
  { value: 'copilot', label: '智能回答', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: '服务小记', shortLabel: '小记', icon: 'pencil' },
  { value: 'quickReply', label: '快捷语', shortLabel: '快捷语', icon: 'zap' },
]

export function RailTabsFixed() {
  const panel = signal<Panel | null>('copilot')
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <RailTabs
        testID="rail-tabs-fixed"
        accessibilityLabel="面板（不可收起）"
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
      <RailTabs
        testID="rail-tabs-row"
        orientation="horizontal"
        accessibilityLabel="面板（横排）"
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 整组只停一次：进组落在当前项（收起时落在第一项），再按离开这一组 |
| ↑ ↓（横排 ← →） | 切到相邻面板，到头回绕。鼠标点选后，方向键从刚点的项接着走 |
| Home / End | 到第一项 / 最后一项并切过去 |
| Space / Return | 按下聚焦的项：切过去；collapsible 时按当前项收起面板 |

## 无障碍

- 整组是一组页签（nsh/base Tabs，tablist + orientation），当前项读作 selected；面板收起时没有 selected 的项。accessibilityLabel 写这组切的是什么（「面板」）。
- 每项的读屏名与悬停提示都是 label（全称），短名只是看的；图标是装饰。
- 当前项换选中底、图标换强调色、短名换前景色，不改字重；不只靠底色区分。

## 该用 / 不该用

**该用**

- 短名两三个字（英文、日文一个词），全称写进 label
- 面板能收起时给 collapsible
- 项的 testID 已有约定时用 itemTestID

**不该用**

- 当应用主导航（用 Sidebar）
- 切同一区域里的视图（用 Segmented tabs）
- 只放图标不给短名

## API

### RailTabs

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly RailTabItem<T>[]` | — | 各项，按显示顺序；增减项（会话里多出「上下文」）时当前值由调用方决定落到哪一项 |
| `value` * | `T \| null` | — | 当前打开的面板；null 表示面板收起（没有选中项，栏本身仍在） |
| `onChange` * | `(value: T \| null) => void` | — | 选中另一项时给它的值；`collapsible` 时再点当前项给 null |
| `collapsible` | `boolean` | — | 再点当前项收起面板（Xcode 检查器、VS Code 活动栏同样）；默认 false：再点不变 |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | 默认 vertical（↑↓ 走）；horizontal 时排成一行、←→ 走 |
| `accessibilityLabel` | `string` | — | 整组的读屏名（「面板」） |
| `testID` | `string` | — | 整组的 testID；每项默认 `${testID}-${value}` |
| `itemTestID` | `(value: T) => string` | — | 每项的 testID，给了就不用默认规则（兼容应用里已有的 testID） |

\* 必填

### TouchNavigationBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` * | `string` | — |  |
| `left` | `TouchNavigationAction` | — |  |
| `right` | `TouchNavigationAction` | — |  |
| `testID` | `string` | — |  |

\* 必填

### TouchTabBar

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `V` | — |  |
| `tabs` * | `readonly TouchTab<V>[]` | — |  |
| `onChange` * | `(value: V) => void` | — |  |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 分段 Segmented（segmented）
- 侧栏 Sidebar（sidebar）
- 提示 Tooltip（tooltip）
