# Bottom sheet · TouchSheet

> Present a temporary task from the bottom of a phone screen. The title and search field stay above the scrolling results.

Status: experimental · Components: TouchSheet, TouchSearchField, TouchTrigger

## Import

```tsx
import { TouchSheet, TouchSearchField, TouchTrigger } from 'nacre'
```

## Search and select

Tap the language field and type to filter the list. Choosing a result dismisses the sheet and updates the field.

```tsx
import { signal, View } from 'nsh'
import { SelectTrigger, TouchGroup, TouchRow, TouchSearchField, TouchSheet, TouchTrigger } from 'nacre'

export function TouchSheetSearch() {
  const open = signal(false)
  const query = signal('')
  const value = signal('')
  const title = () => 'Language'
  const languages = ['English', '日本語', '简体中文']
  return <View>
    <TouchTrigger label={value() ? `${title()}：${value()}` : title()} expanded={open()} onPress={() => { query.set(''); open.set(true) }}>
      <SelectTrigger accessibilityLabel={title()} placeholder={title()} value={value()} expanded={open()} />
    </TouchTrigger>
    <TouchSheet testID="demo-touch-sheet" open={open()} title={title()} contentHeight={176} onClose={() => open.set(false)}
      top={<TouchSearchField surface="card" value={query()} onChange={(v) => query.set(v)} />}>
      <TouchGroup><Each of={languages.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()))} key={(name) => name}>
        {(name) => <TouchRow label={name()} checked={name() === value()} onPress={() => { value.set(name()); open.set(false) }} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}
```

## Accessibility

- Give TouchTrigger a label with the field name and current value, and keep expanded in sync with the sheet.
- TouchSheet uses its title as the accessible name.

## Do / Don’t

**Do**

- Pass the search field to top so it stays visible while the list scrolls
- Update the open state in onClose

**Don’t**

- Use a bottom sheet for desktop confirmation dialogs
- Reimplement a standard picker already provided by SelectMenu or ComboboxPopover

## API

### TouchSheet

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — |  |
| `onClose` * | `() => void` | — |  |
| `title` * | `string` | — |  |
| `testID` | `string` | — |  |
| `left` | `TouchSheetAction` | — |  |
| `right` | `TouchSheetAction` | — |  |
| `footer` | `TouchSheetAction` | — | 底部确认按钮左边的次要操作（多选的「清空」）；只在 right 是 primary 时出现 |
| `top` | `JSX.Element` | — | 列表上方固定不滚的一行（搜索框） |
| `contentHeight` * | `number` | — | 首次显示时的列表高度估算。布局完成后使用实际内容高度，整张面板最高为屏高的 85%。 |
| `children` | `JSX.Element` | — |  |

\* required

### TouchSearchField

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — |  |
| `onChange` * | `(value: string) => void` | — |  |
| `testID` | `string` | — |  |
| `placeholder` | `string` | — |  |
| `inputRef` | `(node: InputRef) => void` | — |  |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |
| `surface` | `'secondary' \| 'card'` | — | 放在 plane 底（弹层、分组页）上时用 card：secondary 与 plane 几乎同色，看不出框 |

\* required

### TouchTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `onPress` * | `() => void` | — |  |
| `disabled` | `boolean` | — |  |
| `block` | `boolean` | — |  |
| `label` | `string` | — |  |
| `expanded` | `boolean` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

## Related

- Dialog (dialog)
- Select (select)
- Combobox (combobox)
