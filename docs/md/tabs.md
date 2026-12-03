# 下划线页签 Tabs

> 切一块区域里几个大分区的一级导航（GitHub Primer UnderlineNav）：当前项前景色 + 底部 2pt 指示条，其余次要色；放不下的项收进末尾「更多 ⌄」菜单，当前项在溢出里时换到可见的最后一位，不横向滚动。受控 value + onChange。

> 手机：切一块区域里几个大分区的一级导航：栏高 44，当前项前景色 + 底部 3pt 品牌色指示条，其余次要色；放不下时整条横向滚动、右缘渐隐。受控 value + onChange。

状态：experimental · 组件：Tabs、TabPanel

## 引入

```tsx
import { Tabs, TabPanel } from 'nacre'
```

## 用法

放在区域顶部，底部分隔线撑满根节点。通过 class 设置栏的左右内边距时，页签文字另有 8pt 内缩。桌面默认 sm 栏高 40pt，md 栏高 44pt，页签名称均用 body 字阶。「更多」在 sm 用 small，在 md 用 body。

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE, TOUCH } from 'nacre'
import type { TabItem } from 'nacre'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: '客户资料' },
  { value: 'assets', label: '资产' },
  { value: 'trading', label: '交易流水' },
  { value: 'access', label: '账户与权限' },
  { value: 'marketing', label: '营销' },
  { value: 'service', label: '服务' },
]

export function TabsUsage() {
  const section = signal<Section>('profile')
  return (
    <View class="rounded-lg border border-border overflow-hidden bg-card">
      <Tabs
        testID="tabs-usage"
        accessibilityLabel="客户资料分区"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-usage-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}
```

## 示例

### 放不下时

按顺序装，装不下的进「更多 ⌄」；从菜单里选中的项换到可见的最后一位，被挤下去的回到菜单。宽度变化时重新分配。

手机：手机上不收进「更多」：放不下时整条横向滚动，右缘渐隐，提示后面还有项。

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE, TOUCH } from 'nacre'
import type { TabItem } from 'nacre'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: '客户资料' },
  { value: 'assets', label: '资产' },
  { value: 'trading', label: '交易流水' },
  { value: 'access', label: '账户与权限' },
  { value: 'marketing', label: '营销' },
  { value: 'service', label: '服务' },
]

export function TabsOverflow() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-overflow"
        size="md"
        accessibilityLabel="客户资料分区"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-overflow-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}
```

### 切换时保留草稿

每个需要保留状态的页签配一个 TabPanel，名称与页签相同。active 只控制显隐。备注输入后切去资料、再回来，草稿还在。

```tsx
import { Text, View, signal } from 'nsh'
import { TabPanel, Tabs, TextField, TEXT_SIZE } from 'nacre'
import type { TabItem } from 'nacre'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: '客户资料' },
  { value: 'assets', label: '资产' },
  { value: 'trading', label: '交易流水' },
  { value: 'access', label: '账户与权限' },
  { value: 'marketing', label: '营销' },
  { value: 'service', label: '服务' },
]

function NoteDraft() {
  const draft = signal('')
  return (
    <TextField
      testID="tabs-note-draft"
      accessibilityLabel="备注草稿"
      placeholder="写备注"
      value={draft()}
      onChange={(value) => draft.set(value)}
    />
  )
}

export function TabsWithPanels() {
  const active = signal<'profile' | 'note'>('profile')
  const items = () => [
    { value: 'profile' as const, label: '客户资料' },
    { value: 'note' as const, label: '备注' },
  ]
  return (
    <View class="rounded-lg border border-border bg-card">
      <Tabs
        testID="tabs-panels"
        accessibilityLabel="客户资料分区"
        items={items()}
        value={active()}
        onChange={(value) => active.set(value)}
        class="px-2"
      />
      <Each of={items()} key={(item) => item.value}>
        {(item) => (
          <TabPanel active={active() === item().value} accessibilityLabel={item().label} class="p-4">
            <If
              when={item().value === 'note'}
              else={<Text class={`${TEXT_SIZE.body} text-foreground`}>林嘉怡</Text>}
            >
              <NoteDraft />
            </If>
          </TabPanel>
        )}
      </Each>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 整组只停一次：进组落在当前项；再按到「更多」，再按离开 |
| ← → | 在可见的项之间移动并直接切过去，到头回绕 |
| Home / End | 到第一项 / 最后一个可见项并切过去 |
| Space / Return | 在「更多」上：打开菜单，↑↓ 选、回车切过去 |

## 无障碍

- 整组是一组页签（nsh/base Tabs，tablist），当前项读作 selected；accessibilityLabel 写这组切的是什么（「客户资料分区」）。
- 「更多」读作按钮，带展开态；菜单里是被收起的项。
- TabPanel 给当前内容页 tabpanel 角色与名称。切走的页及其子控件退出布局和读屏树；需要卸载时由调用方移除对应的 TabPanel。
- 当前项靠颜色与指示条两种指示，字重不变，切换时别的项不挪动。

## 该用 / 不该用

**该用**

- 一个区域只有一排，二级视图放进内容区首行（Segmented xs 或下拉）
- 项名两到四个字
- 在滚动区里吸顶时给根节点一个与面同色的底

**不该用**

- 两排页签叠在一起
- 横向滚动放不下的项
- 当值选择用（用 Segmented）

## API

### Tabs

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly TabItem<T>[]` | — |  |
| `value` * | `T` | — | 当前项（受控） |
| `onChange` * | `(value: T) => void` | — | 选中另一项时调用；项的 testID 是 `${testID}-${value}`，「更多」是 `${testID}-more` |
| `size` | `'sm' \| 'md'` | `'sm'` | 桌面 sm 栏高 40、项高 28（默认），md 栏高 44、项高 32。页签文字均为 body，「更多」随尺寸取 small / body。 |
| `accessibilityLabel` | `string` | — | 整组的读屏名（「客户资料分区」） |
| `testID` | `string` | — |  |
| `trailing` | `JSX.Element` | — | 栏尾的操作（这一块的刷新这类），排在「更多」之后、不参与溢出计算 |
| `class` | `string` | — | 根节点的布局逃生口（左右内边距、外边距）；底部分隔线总是撑满根节点 |

\* 必填

### TabPanel

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `active` * | `boolean` | — | 是否为当前页。切走时隐藏内容，保留输入、分页等局部状态。 |
| `accessibilityLabel` * | `string` | — | 对应页签的名称 |
| `testID` | `string` | — |  |
| `class` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* 必填

## 相关

- 分段 Segmented（segmented）
- 图标页签 RailTabs（rail-tabs）
- 下拉菜单 DropdownMenu（dropdown-menu）
