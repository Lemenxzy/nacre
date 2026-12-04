# 下拉菜单 DropdownMenu

> DropdownMenu 提供从按钮打开、选完收起的动作菜单。长按或右键可使用同一组动作。需要把菜单行嵌入已有 Popover，或在多次勾选后才关闭时，使用实验性 MenuContent。

状态：stable · 组件：DropdownMenu、MenuContent、LongPressMenu、ContextMenuHost

## 引入

```tsx
import { DropdownMenu, MenuContent, LongPressMenu, ContextMenuHost } from 'nacre'
```

## 用法

最常见的是表格行尾、卡片角上的「更多」：IconButton 触发，开着时收起它的悬停提示（tooltip={open() ? null : undefined}）。

```tsx
import { signal, Text, View } from 'nsh'
import { DropdownMenu, IconButton, TEXT_SIZE } from 'nacre'

export function DropdownMenuUsage() {
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        trigger={(open) => <IconButton icon="more" label="行操作" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
        items={() => [
          { label: '查看', onSelect: () => last.set('查看') },
          { label: '分配', onSelect: () => last.set('分配') },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$上次操作：${last() || '—'}`}</Text>
    </View>
  )
}
```

## 示例

### 菜单项

heading 组标题、icon 图标、shortcut 行尾快捷键、checked 勾选、disabled 禁用、separator 分隔线、destructive 危险项（放最后）。

手机：手机上菜单行 44 高、不显示 shortcut；图标、勾选、禁用、分隔线与危险项同桌面。

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, TEXT_SIZE } from 'nacre'

export function DropdownMenuEntries() {
  const last = signal('')
  const pinned = signal(true)
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        align="start"
        trigger={(open) => (
          <Button variant="outline" icon="more" trailingIcon="chevron-down" expanded={open()} pressed={open()} tooltip={open() ? null : undefined}>
            操作
          </Button>
        )}
        items={() => [
          { type: 'heading', label: '会话' },
          { label: '复制链接', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('复制链接') },
          { label: '导出…', icon: 'export', shortcut: '⇧⌘E', onSelect: () => last.set('导出') },
          { label: '置顶', checked: pinned(), onSelect: () => pinned.update((v) => !v) },
          { label: '转接（无权限）', icon: 'reply', disabled: true },
          { type: 'separator' },
          { label: '删除会话', icon: 'trash', destructive: true, onSelect: () => last.set('删除') },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$选了：${last() || '—'}`}</Text>
    </View>
  )
}
```

### 条件项

items 每次打开时取值；按权限出现的项写成 `cond && { … }`，假值自动跳过。

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, Switch, TEXT_SIZE } from 'nacre'

export function DropdownMenuConditional() {
  const canTransfer = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <DropdownMenu
        align="start"
        trigger={(open) => (
          <Button variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            会话操作
          </Button>
        )}
        items={() => [
          { label: '标记为待跟进', icon: 'star', onSelect: () => {} },
          canTransfer() && { label: '转接给其他坐席', icon: 'reply', onSelect: () => {} },
          { type: 'separator' },
          { label: '结束会话', icon: 'close', destructive: true, onSelect: () => {} },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>有转接权限</Text>
      <Switch checked={canTransfer()} onChange={(next) => canTransfer.set(next)} accessibilityLabel="有转接权限" />
    </View>
  )
}
```

### 长按菜单

LongPressMenu：手机上长按内容弹菜单（触控端的右键菜单），整屏压暗、按住的内容原地留亮，菜单贴着它弹出；菜单项与 DropdownMenu 同一份 MenuEntry。桌面原样渲染内容，菜单走右键。内容里有自己接点按的视图时，children 写成函数，把 openMenu 交给那个视图的 onLongPress。

手机：长按卡片弹出菜单，点蒙层收起；点按仍交给内容自己。

```tsx
import { signal, Text, View } from 'nsh'
import { LongPressMenu, TEXT_SIZE } from 'nacre'

export function DropdownMenuLongPress() {
  const last = signal('')
  return (
    <View class="gap-2">
      <LongPressMenu
        testID="long-press-demo"
        items={() => [
          { label: '复制', icon: 'copy', onSelect: () => last.set('复制') },
          { label: '删除', icon: 'trash', destructive: true, onSelect: () => last.set('删除') },
        ]}
      >
        <View class="w-64 px-4 py-3 rounded-xl bg-card border border-border">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>长按这张卡片</Text>
        </View>
      </LongPressMenu>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$上次操作：${last() || '—'}`}</Text>
    </View>
  )
}
```

### 右键菜单

openContextMenu(items, e.pagePosition)：右键位置弹出，同 DropdownMenu 的面、行、快捷键列与键盘；左上角贴着指针往右下展开，放不下翻到另一侧。应用根挂一次 ContextMenuHost（和 ToastHost 一样）。右键里的「删除」用 confirmAt(e.pagePosition, …) 在原处弹气泡确认，不弹系统确认框（ADR 0033）。

手机：手机没有右键：长按用 LongPressMenu。

```tsx
import { signal, Text, View } from 'nsh'
import { confirmAt, openContextMenu, TEXT_SIZE } from 'nacre'

export function ContextMenuUsage() {
  const last = signal('')
  return (
    <View class="gap-2">
      <View
        testID="demo-context-target"
        class="w-64 px-4 py-3 rounded-xl bg-card border border-border"
        onContextMenu={(e) => {
          const at = e.pagePosition
          void openContextMenu(
            [
              { label: '复制会话编号', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('copy') },
              { label: '标记为待办', icon: 'clipboard-list', onSelect: () => last.set('todo') },
              { type: 'separator' },
              {
                label: '删除',
                icon: 'trash',
                destructive: true,
                onSelect: () => {
                  void confirmAt(at, { title: '确认删除此会话吗？' }).then((ok) => last.set(ok ? 'deleted' : 'kept'))
                },
              },
            ],
            at,
          )
        }}
      >
        <Text class={`${TEXT_SIZE.body} text-foreground`}>在这张卡片上右键</Text>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$上次操作：${last() || '—'}`}</Text>
    </View>
  )
}
```

### 悬停展开

openOnHover：指针停在触发器上 150ms 也展开，用在表格行尾这类密集的「更多」。

手机：手机没有悬停：openOnHover 不起作用，点按触发器展开；菜单行 44 高，不显示快捷键。

```tsx
import { DropdownMenu, IconButton } from 'nacre'

export function DropdownMenuHover() {
  return (
    <DropdownMenu
      openOnHover
      trigger={(open) => <IconButton icon="more" label="更多操作" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
      items={() => [
        { label: '查看详情', icon: 'eye', onSelect: () => {} },
        { label: '复制工单号', icon: 'copy', onSelect: () => {} },
        { label: '完结', icon: 'check', onSelect: () => {} },
      ]}
    />
  )
}
```

### 嵌入已有浮层的菜单行

放进 Popover（flush：MenuContent 自带内缩）。onClose 把 Popover 的 open 设成 false，焦点由 Popover 交回触发器。项可带图标、快捷键、禁用、危险态；组标题显式写 type: "heading"。

```tsx
import { signal, Text, View } from 'nsh'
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
| Space / Return | 在触发器上展开；在菜单项上选中。DropdownMenu 随后收起，MenuContent 可用 closeOnSelect={false} 保持展开 |
| ↑ ↓ | 在可选的项之间移动（跳过组标题、分隔线与禁用项） |
| Home / End | 到第一项 / 最后一项 |
| 字母键 | 跳到以该字母开头的项 |
| Esc | 收起，焦点回到触发器 |

## 无障碍

- 触发器传 expanded，读屏会说「已展开 / 已收起」；只有图标的触发器用 IconButton，label 写动作（「行操作」）。
- MenuContent 在浮层内用方向键移动，输入首字母可跳到匹配项。可勾选项使用 menuitemcheckbox 角色，读屏会报告 checked 状态。
- 勾选项读作 checked；没有 onSelect 的普通项读作禁用。
- 组标题必须显式写 type: 'heading'，读屏与键盘都跳过它。

## 该用 / 不该用

**该用**

- 危险项标红（destructive）放最后，前面加分隔线
- 组标题显式写 heading
- 快捷键写在 shortcut，不拼进 label
- 自绘菜单行从库入口引入 MENU_CURRENT_ROW，行内文字配 MENU_CURRENT_TEXT

**不该用**

- 用来选值（用 Select）
- 右键菜单用系统 Menu.popup（用 openContextMenu，同一套面与行）
- 只有一两项时还收进菜单（直接放按钮）

## API

### DropdownMenu

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | 触发器（一般是一枚 IconButton），按下开合。写成函数时拿到「菜单开着吗」：开着时把触发器的悬停提示收起 （NSH 不会替你收，提示会压在菜单第一行上，FINDINGS 49）。只调用一次，open 是读值函数，不会因开合重建触发器 |
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次打开时取值；`{ type: 'separator' }` 是分隔线，只有 label 没有 onSelect 的是组标题 |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` | 弹层落在触发器哪一侧，默认下 |
| `align` | `'start' \| 'center' \| 'end'` | `'end'` | 与触发器对齐，默认 end：这些菜单都在窗口右侧，靠右不出界 |
| `offset` | `number` | `4` |  |
| `openOnHover` | `boolean` | — | 指针停在触发器上 150ms 也展开（表格行尾「更多」）；悬停开着时再点触发器不收起 |

\* 必填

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

### LongPressMenu

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次长按时取值；全是假值（没有可选项）时长按不响应 |
| `class` | `string` | — | 外层的布局类：依赖兄弟顺序的样式（`border-b last:border-b-0` 这类分隔线）写在这里，不写在 children 上 |
| `testID` | `string` | — |  |
| `placement` | `'top' \| 'bottom'` | `'bottom'` | 菜单落在内容哪一侧，默认下（放不下换到上） |
| `scrim` | `boolean` | `true` | 是否压暗内容以外的屏幕，默认压暗；false 时不画蒙层（聊天消息这类整屏都是内容的场景），点外面照样收起 |
| `inverse` | `boolean` | — | 菜单面反色（浅色模式深底白字、深色模式浅底黑字，微信长按消息的样子）：不压蒙层时菜单要和聊天背景拉开 |
| `children` * | `JSX.Element \| ((openMenu: () => void) => JSX.Element)` | — | 内容。内容里有自己接点按的视图（行点了进详情）时写成函数，把拿到的 `openMenu` 交给那个视图的 `onLongPress`： 长按只派给最里层接按压的视图，外层收不到；交给它后长按归菜单，松手也不再算一次点按 |

\* 必填

### ContextMenuHost

没有属性。

## 相关

- 选择 Select（select）
- 浮层 Popover（popover）
- 账号菜单 GrowMenu（grow-menu）
- 图标钮 IconButton（icon-button）
- 按钮 Button（button）
