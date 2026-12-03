# DropdownMenu

> A set of actions opened from a button. Menu entries (MenuEntry) use type to tell item / heading / separator apart, and can carry an icon, a shortcut, a checkmark, a disabled state or a destructive style; the menu closes once an item is chosen.

Status: stable · Components: DropdownMenu, LongPressMenu, ContextMenuHost

## Import

```tsx
import { DropdownMenu, LongPressMenu, ContextMenuHost } from 'nacre'
```

## Usage

The most common case is the “More” at the end of a table row or the corner of a card: an IconButton triggers it, and its tooltip is hidden while the menu is open (tooltip={open() ? null : undefined}).

```tsx
import { Text, View, signal } from 'nsh'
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
import { Text, View, signal } from 'nsh'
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
import { Text, View, signal } from 'nsh'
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
import { Text, View, signal } from 'nsh'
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
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE, confirmAt, openContextMenu } from 'nacre'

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

## Keyboard

| Key | Action |
|---|---|
| Space / Return | On the trigger: open; on an item: choose it and close |
| ↑ ↓ | Move between selectable items (skipping headings, separators and disabled items) |
| Home / End | Go to the first / last item |
| 字母键 | Jump to the item starting with that letter |
| Esc | Close and return focus to the trigger |

## Accessibility

- The trigger passes expanded, read as expanded / collapsed; an icon-only trigger is an IconButton whose label names the action (“Row actions”).
- Checked items read as checked; plain items without onSelect read as disabled.
- Group titles must set type: 'heading' explicitly; screen readers and the keyboard both skip them.

## Do / Don’t

**Do**

- Mark dangerous items red (destructive), put them last and add a separator before them
- Set heading explicitly for group titles
- Put shortcuts in shortcut, not in the label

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

### LongPressMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次长按时取值；全是假值（没有可选项）时长按不响应 |
| `class` | `string` | — | 外层的布局类：依赖兄弟顺序的样式（`border-b last:border-b-0` 这类分隔线）写在这里，不写在 children 上 |
| `testID` | `string` | — |  |
| `placement` | `'top' \| 'bottom'` | `'bottom'` | 菜单落在内容哪一侧，默认下（放不下换到上） |
| `children` * | `JSX.Element \| ((openMenu: () => void) => JSX.Element)` | — | 内容。内容里有自己接点按的视图（行点了进详情）时写成函数，把拿到的 `openMenu` 交给那个视图的 `onLongPress`： 长按只派给最里层接按压的视图，外层收不到；交给它后长按归菜单，松手也不再算一次点按 |

\* required

### ContextMenuHost

No props.

## Related

- Select (select)
- GrowMenu (grow-menu)
- IconButton (icon-button)
- Button (button)
