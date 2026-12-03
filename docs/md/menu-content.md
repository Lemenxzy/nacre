# 菜单内容 MenuContent

> 可嵌入的菜单内容：一列菜单行（项、组标题、分隔线、勾选项），放进 Popover 用。行、标识与勾和 GrowMenu 同一套，自带方向键、Home / End 与首字母跳转；closeOnSelect={false} 时选了不收，适合外观、主题色这类要连着试几个的菜单。

状态：experimental · 组件：MenuContent

## 引入

```tsx
import { MenuContent } from 'nacre'
```

## 用法

放进 Popover（flush：MenuContent 自带内缩）。onClose 把 Popover 的 open 设成 false，焦点由 Popover 交回触发器。项可带图标、快捷键、禁用、危险态；组标题显式写 type: "heading"。

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, MenuContent, Popover, TEXT_SIZE } from 'nacre'

export function MenuContentUsage() {
  const open = signal(false)
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next) => open.set(next)}
        flush
        trigger={({ open, ref }) => (
          <IconButton testID="demo-menuc-trigger" icon="more" label="更多操作" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
        )}
      >
        <MenuContent
          testID="demo-menuc"
          width={220}
          onClose={() => open.set(false)}
          onSelect={(item) => last.set(item.label ?? '')}
          entries={[
            { type: 'heading', label: '会话' },
            { label: '标记待处理', icon: 'history', shortcut: '⌘P' },
            { label: '转接', icon: 'reply' },
            { label: '导出记录', icon: 'download', disabled: true },
            { type: 'separator' },
            { label: '结束会话', icon: 'close', destructive: true },
          ]}
        />
      </Popover>
      <Text testID="demo-menuc-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$上次选择：${last() || '—'}`}</Text>
    </View>
  )
}
```

## 示例

### 勾选项，选了不收

closeOnSelect={false}：选一项只换勾，菜单留着，可以连着试；Esc、点外面、再点触发器才收起。勾在行尾，行首是图标或色点（swatch）。

手机：closeOnSelect={false}：选一项只换勾，菜单留着，可以连着选；点外面或再点触发器才收起。

```tsx
import { signal, token } from 'nsh'
import { IconButton, MenuContent, Popover } from 'nacre'

const APPEARANCES = [
  { value: 'system', icon: 'monitor', label: () => '跟随系统' },
  { value: 'light', icon: 'sun', label: () => '浅色' },
  { value: 'dark', icon: 'moon', label: () => '深色' },
] as const

export function MenuContentCheckable() {
  const open = signal(false)
  const appearance = signal<string>('system')
  const skin = signal<string>('teal')
  const icon = () => APPEARANCES.find((a) => a.value === appearance())?.icon ?? 'monitor'
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-theme-trigger" icon={icon()} label="外观" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-theme"
        width={220}
        closeOnSelect={false}
        entries={[
          ...APPEARANCES.map((a) => ({ label: a.label(), icon: a.icon, checked: appearance() === a.value, onSelect: () => appearance.set(a.value) })),
          { type: 'separator' },
          { type: 'heading', label: '主题色' },
          { label: '长桥青', swatch: token('brand') as string, checked: skin() === 'teal', onSelect: () => skin.set('teal') },
          { label: '中性', swatch: token('foreground') as string, checked: skin() === 'neutral', onSelect: () => skin.set('neutral') },
        ]}
      />
    </Popover>
  )
}
```

### 按值打勾

项给 value，MenuContent 给 value（多选给数组）：命中的打勾。默认选完收起。

```tsx
import { signal } from 'nsh'
import { IconButton, MenuContent, Popover } from 'nacre'

export function MenuContentValue() {
  const open = signal(false)
  const sort = signal('latest')
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-sort-trigger" icon="filter" label="排序" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-sort"
        width={200}
        value={sort()}
        onSelect={(item) => item.value && sort.set(item.value)}
        onClose={() => open.set(false)}
        entries={[
          { label: '最新消息在前', value: 'latest' },
          { label: '等待最久在前', value: 'waiting' },
          { label: '未读在前', value: 'unread' },
        ]}
      />
    </Popover>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ↑ ↓ | 在可点的行之间移动，到头回绕；还没有当前行时 ↓ 到第一行、↑ 到最后一行 |
| Home / End | 到第一行 / 最后一行 |
| 字母 / 数字 | 跳到标签以它开头的下一行（连打拼前缀） |
| Space / Return | 选中当前行；closeOnSelect 为 true 时随后收起 |
| Esc | 收起（由外面的 Popover 负责），焦点回到触发器 |

## 无障碍

- 整块的 role 是 menu；普通行读作 menuitem，可勾选的行读作 menuitemcheckbox 并带 checked。
- 悬停与方向键共用一行淡品牌底，只有底色、不加内环（当前项本身就是焦点指示）；已选值保留行尾勾，危险项保留语义色。
- 挂着时方向键与字母键归它：只放在浮层里，不铺在页面上。

## 该用 / 不该用

**该用**

- 自绘菜单行从库入口取 MENU_CURRENT_ROW，行内文字配 MENU_CURRENT_TEXT
- 放进 Popover 并加 flush
- 要连着试的设置（外观、主题色）用 closeOnSelect={false}
- 组标题显式写 heading
- 危险项标红放最后

**不该用**

- 铺在页面上当列表（用 ListRow / 列表）
- 按钮弹出的一列动作且没有别的需求（直接用 DropdownMenu）
- 从固定选项里选一个表单值（用 SelectMenu / Combobox）
- 右键菜单（用 openContextMenu）

## API

### MenuContent

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `entries` * | `readonly MenuContentEntry[]` | — | 项：普通项、组标题、分隔线、勾选项 |
| `onSelect` | `(item: MenuContentItem) => void` | — | 选了一项（项自己的 `onSelect` 先跑） |
| `closeOnSelect` | `boolean` | `true` | 选完要不要收起，默认 true：选完调 `onClose`。外观、主题色这类「连着试几个」的菜单传 false，选了只换勾、菜单留着， Esc、点外面、再点触发器才收起（由外面的 Popover 负责） |
| `onClose` | `() => void` | — | 选完收起（`closeOnSelect` 为 true 时）：一般是把外面 Popover 的 `open` 设成 false，焦点由 Popover 交回触发器 |
| `value` | `string \| readonly string[]` | — | 勾选值：单选给一个值，多选给数组；项的 `value` 命中就打勾 |
| `width` | `number` | — | 宽度（pt）；不给时随外面的面 |
| `testID` | `string` | — | 菜单的 testID；行是 `${testID}-item-${序号}`（序号按 entries 里滤掉假值后的位置数，分隔线、组标题也占号） |
| `accessibilityLabel` | `string` | — | 读屏对这个菜单的称呼 |

\* 必填

## 相关

- 下拉菜单 DropdownMenu（dropdown-menu）
- 账号菜单 GrowMenu（grow-menu）
- 浮层 Popover（popover）
- 选择 Select（select）
