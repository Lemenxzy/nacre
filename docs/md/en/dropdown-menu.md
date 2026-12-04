# DropdownMenu

> DropdownMenu opens a set of actions from a button and closes after a choice. The same actions can appear in a long-press or context menu. Use the experimental MenuContent to embed rows in an existing popover or keep it open while making several choices.

Status: stable · Components: DropdownMenu, MenuContent, LongPressMenu, ContextMenuHost

## Import

```tsx
import { DropdownMenu, MenuContent, LongPressMenu, ContextMenuHost } from 'nacre'
```

## Usage

The most common case is the “More” at the end of a table row or the corner of a card: an IconButton triggers it, and its tooltip is hidden while the menu is open (tooltip={open() ? null : undefined}).

```tsx
import { signal, Text, View } from 'nsh'
import { DropdownMenu, IconButton, TEXT_SIZE } from 'nacre'

export function DropdownMenuUsage() {
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        trigger={(open) => <IconButton icon="more" label="Row actions" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
        items={() => [
          { label: 'View', onSelect: () => last.set('View') },
          { label: 'Assign', onSelect: () => last.set('Assign') },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Last action: ${last() || '—'}`}</Text>
    </View>
  )
}
```

## Examples

### Entries

heading for group titles, icon, shortcut at the end of the row, checked for a checkmark, disabled, separator for a divider, and destructive for dangerous items (placed last).

Phone: On phones rows are 44 tall and shortcut is hidden; icons, checks, disabled items, separators and destructive items work as on desktop.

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
            Actions
          </Button>
        )}
        items={() => [
          { type: 'heading', label: 'Chat' },
          { label: 'Copy link', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('Copy link') },
          { label: 'Export…', icon: 'export', shortcut: '⇧⌘E', onSelect: () => last.set('Export') },
          { label: 'Pin', checked: pinned(), onSelect: () => pinned.update((v) => !v) },
          { label: 'Transfer (no permission)', icon: 'reply', disabled: true },
          { type: 'separator' },
          { label: 'Delete chat', icon: 'trash', destructive: true, onSelect: () => last.set('Delete') },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Selected: ${last() || '—'}`}</Text>
    </View>
  )
}
```

### Conditional items

items is evaluated each time the menu opens; write permission-gated items as `cond && { … }`, and falsy values are skipped.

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
            Chat actions
          </Button>
        )}
        items={() => [
          { label: 'Mark for follow-up', icon: 'star', onSelect: () => {} },
          canTransfer() && { label: 'Transfer to another agent', icon: 'reply', onSelect: () => {} },
          { type: 'separator' },
          { label: 'End chat', icon: 'close', destructive: true, onSelect: () => {} },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Can transfer</Text>
      <Switch checked={canTransfer()} onChange={(next) => canTransfer.set(next)} accessibilityLabel="Can transfer" />
    </View>
  )
}
```

### Long-press menu

LongPressMenu: on phones a long press on content opens a menu (the touch counterpart of a context menu); the screen dims, the pressed content stays lit in place and the menu appears next to it. Entries are the same MenuEntry as DropdownMenu. On desktop the content renders as is and the menu comes from right-click. When the content has its own pressable view, pass children as a function and hand openMenu to that view's onLongPress.

Phone: Long-press the card to open the menu; tap the scrim to close it. Taps still go to the content.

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
          { label: 'Copy', icon: 'copy', onSelect: () => last.set('Copy') },
          { label: 'Delete', icon: 'trash', destructive: true, onSelect: () => last.set('Delete') },
        ]}
      >
        <View class="w-64 px-4 py-3 rounded-xl bg-card border border-border">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>Long-press this card</Text>
        </View>
      </LongPressMenu>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Last action: ${last() || '—'}`}</Text>
    </View>
  )
}
```

### Context menu

openContextMenu(items, e.pagePosition): opens at the right-click, with the same surface, rows, shortcut column and keyboard as DropdownMenu; its top-left corner sits at the pointer and it flips when there is no room. Mount ContextMenuHost once at the app root (like ToastHost). For “Delete” in a context menu, confirmAt(e.pagePosition, …) shows an inline confirmation at the same spot instead of a system dialog (ADR 0033).

Phone: Phones have no right-click: use LongPressMenu for long presses.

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
              { label: 'Copy chat ID', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('copy') },
              { label: 'Mark as to-do', icon: 'clipboard-list', onSelect: () => last.set('todo') },
              { type: 'separator' },
              {
                label: 'Delete',
                icon: 'trash',
                destructive: true,
                onSelect: () => {
                  void confirmAt(at, { title: 'Delete this chat?' }).then((ok) => last.set(ok ? 'deleted' : 'kept'))
                },
              },
            ],
            at,
          )
        }}
      >
        <Text class={`${TEXT_SIZE.body} text-foreground`}>Right-click this card</Text>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Last action：${last() || '—'}`}</Text>
    </View>
  )
}
```

### Open on hover

openOnHover: the menu also opens when the pointer rests on the trigger for 150ms, for dense “More” buttons such as at the end of table rows.

Phone: Phones have no hover: openOnHover does nothing and a tap opens the menu; rows are 44 tall and shortcuts are hidden.

```tsx
import { View } from 'nsh'
import { DropdownMenu, IconButton } from 'nacre'

export function DropdownMenuHover() {
  return (
    <DropdownMenu
      openOnHover
      trigger={(open) => <IconButton icon="more" label="More actions" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
      items={() => [
        { label: 'View details', icon: 'eye', onSelect: () => {} },
        { label: 'Copy ticket number', icon: 'copy', onSelect: () => {} },
        { label: 'Close', icon: 'check', onSelect: () => {} },
      ]}
    />
  )
}
```

### Embed menu rows in a popover

Put it in a Popover (flush: MenuContent has its own inset). onClose sets the Popover’s open to false and the Popover returns focus to the trigger. Items can carry an icon, a shortcut, a disabled or destructive state; group headings are written explicitly as type: "heading".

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
          <IconButton testID="demo-menuc-trigger" icon="more" label="More actions" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
        )}
      >
        <MenuContent
          testID="demo-menuc"
          width={220}
          onClose={() => open.set(false)}
          onSelect={(item) => last.set(item.label ?? '')}
          entries={[
            { type: 'heading', label: 'Chat' },
            { label: 'Mark as pending', icon: 'history', shortcut: '⌘P' },
            { label: 'Transfer', icon: 'reply' },
            { label: 'Export history', icon: 'download', disabled: true },
            { type: 'separator' },
            { label: 'End chat', icon: 'close', destructive: true },
          ]}
        />
      </Popover>
      <Text testID="demo-menuc-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Last chosen: ${last() || '—'}`}</Text>
    </View>
  )
}
```

### Checkable items that keep the menu open

closeOnSelect={false}: choosing only moves the check and the menu stays open so people can try several; Escape, a press outside or the trigger closes it. The check sits at the end of the row; the start shows an icon or a color swatch.

Phone: closeOnSelect={false}: choosing an item only moves the check and the menu stays open for more; tap outside or the trigger again to close it.

```tsx
import { signal, token } from 'nsh'
import { IconButton, MenuContent, Popover } from 'nacre'

const APPEARANCES = [
  { value: 'system', icon: 'monitor', label: () => 'System' },
  { value: 'light', icon: 'sun', label: () => 'Light' },
  { value: 'dark', icon: 'moon', label: () => 'Dark' },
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
        <IconButton testID="demo-menuc-theme-trigger" icon={icon()} label="Appearance" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-theme"
        width={220}
        closeOnSelect={false}
        entries={[
          ...APPEARANCES.map((a) => ({ label: a.label(), icon: a.icon, checked: appearance() === a.value, onSelect: () => appearance.set(a.value) })),
          { type: 'separator' },
          { type: 'heading', label: 'Accent' },
          { label: 'Longbridge teal', swatch: token('brand') as string, checked: skin() === 'teal', onSelect: () => skin.set('teal') },
          { label: 'Neutral', swatch: token('foreground') as string, checked: skin() === 'neutral', onSelect: () => skin.set('neutral') },
        ]}
      />
    </Popover>
  )
}
```

### Checking by value

Give items a value and MenuContent a value (an array for several): matching items are checked. It closes after a choice by default.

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
        <IconButton testID="demo-menuc-sort-trigger" icon="filter" label="Sort" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-sort"
        width={200}
        value={sort()}
        onSelect={(item) => item.value && sort.set(item.value)}
        onClose={() => open.set(false)}
        entries={[
          { label: 'Newest first', value: 'latest' },
          { label: 'Longest wait first', value: 'waiting' },
          { label: 'Unread first', value: 'unread' },
        ]}
      />
    </Popover>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Space / Return | Open from the trigger or choose the current item. DropdownMenu then closes. MenuContent can stay open with closeOnSelect={false}. |
| ↑ ↓ | Move between selectable items (skipping headings, separators and disabled items) |
| Home / End | Go to the first / last item |
| 字母键 | Jump to the item starting with that letter |
| Esc | Close and return focus to the trigger |

## Accessibility

- The trigger passes expanded, read as expanded / collapsed; an icon-only trigger is an IconButton whose label names the action (“Row actions”).
- MenuContent handles arrow keys and typeahead while mounted in a popover. Its checkable rows have the menuitemcheckbox role and announce their checked state.
- Checked items read as checked; plain items without onSelect read as disabled.
- Group titles must set type: 'heading' explicitly; screen readers and the keyboard both skip them.

## Do / Don’t

**Do**

- Mark dangerous items red (destructive), put them last and add a separator before them
- Set heading explicitly for group titles
- Put shortcuts in shortcut, not in the label
- For a custom menu row, import MENU_CURRENT_ROW and MENU_CURRENT_TEXT from the package entry point.

**Don’t**

- Use it to pick a value (use Select)
- Use the system Menu.popup for a context menu (use openContextMenu: the same surface and rows)
- Tuck one or two actions into a menu (show them as buttons)

## API

### DropdownMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | 触发器（一般是一枚 IconButton），按下开合。写成函数时拿到「菜单开着吗」：开着时把触发器的悬停提示收起 （NSH 不会替你收，提示会压在菜单第一行上，FINDINGS 49）。只调用一次，open 是读值函数，不会因开合重建触发器 |
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次打开时取值；`{ type: 'separator' }` 是分隔线，只有 label 没有 onSelect 的是组标题 |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` | 弹层落在触发器哪一侧，默认下 |
| `align` | `'start' \| 'center' \| 'end'` | `'end'` | 与触发器对齐，默认 end：这些菜单都在窗口右侧，靠右不出界 |
| `offset` | `number` | `4` |  |
| `openOnHover` | `boolean` | — | 指针停在触发器上 150ms 也展开（表格行尾「更多」）；悬停开着时再点触发器不收起 |

\* required

### MenuContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `entries` * | `readonly MenuContentEntry[]` | — | 项：普通项、组标题、分隔线、勾选项 |
| `onSelect` | `(item: MenuContentItem) => void` | — | 选了一项（项自己的 `onSelect` 先跑） |
| `closeOnSelect` | `boolean` | `true` | 选完要不要收起，默认 true：选完调 `onClose`。外观、主题色这类「连着试几个」的菜单传 false，选了只换勾、菜单留着， Esc、点外面、再点触发器才收起（由外面的 Popover 负责） |
| `onClose` | `() => void` | — | 选完收起（`closeOnSelect` 为 true 时）：一般是把外面 Popover 的 `open` 设成 false，焦点由 Popover 交回触发器 |
| `value` | `string \| readonly string[]` | — | 勾选值：单选给一个值，多选给数组；项的 `value` 命中就打勾 |
| `width` | `number` | — | 宽度（pt）；不给时随外面的面 |
| `testID` | `string` | — | 菜单的 testID；行是 `${testID}-item-${序号}`（序号按 entries 里滤掉假值后的位置数，分隔线、组标题也占号） |
| `accessibilityLabel` | `string` | — | 读屏对这个菜单的称呼 |

\* required

### LongPressMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次长按时取值；全是假值（没有可选项）时长按不响应 |
| `class` | `string` | — | 外层的布局类：依赖兄弟顺序的样式（`border-b last:border-b-0` 这类分隔线）写在这里，不写在 children 上 |
| `testID` | `string` | — |  |
| `placement` | `'top' \| 'bottom'` | `'bottom'` | 菜单落在内容哪一侧，默认下（放不下换到上） |
| `scrim` | `boolean` | `true` | 是否压暗内容以外的屏幕，默认压暗；false 时不画蒙层（聊天消息这类整屏都是内容的场景），点外面照样收起 |
| `inverse` | `boolean` | — | 菜单面反色（浅色模式深底白字、深色模式浅底黑字，微信长按消息的样子）：不压蒙层时菜单要和聊天背景拉开 |
| `children` * | `JSX.Element \| ((openMenu: () => void) => JSX.Element)` | — | 内容。内容里有自己接点按的视图（行点了进详情）时写成函数，把拿到的 `openMenu` 交给那个视图的 `onLongPress`： 长按只派给最里层接按压的视图，外层收不到；交给它后长按归菜单，松手也不再算一次点按 |

\* required

### ContextMenuHost

No props.

## Related

- Select (select)
- Popover (popover)
- GrowMenu (grow-menu)
- IconButton (icon-button)
- Button (button)
