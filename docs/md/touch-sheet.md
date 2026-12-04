# 底部面板 TouchSheet

> 在手机底部展开一块临时操作区域。标题和搜索框固定在顶部，结果列表可滚动。

状态：experimental · 组件：TouchSheet、TouchSearchField、TouchTrigger

## 引入

```tsx
import { TouchSheet, TouchSearchField, TouchTrigger } from 'nacre'
```

## 搜索并选择

点按语言字段，输入关键词筛选语言。点选结果后收起面板并更新字段。

```tsx
import { signal, View } from 'nsh'
import { SelectTrigger, TouchGroup, TouchRow, TouchSearchField, TouchSheet, TouchTrigger } from 'nacre'

export function TouchSheetSearch() {
  const open = signal(false)
  const query = signal('')
  const value = signal('')
  const title = () => '语言'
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

## 无障碍

- TouchTrigger 的 label 提供字段名和当前值，expanded 跟随面板开合。
- TouchSheet 的 title 是面板的读屏名称。

## 该用 / 不该用

**该用**

- 把搜索框传给 top，让列表滚动时仍能输入
- 在 onClose 中更新打开状态

**不该用**

- 用底部面板代替桌面的确认对话框
- 为普通选值重写 SelectMenu 或 ComboboxPopover 已有的交互

## API

### TouchSheet

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### TouchSearchField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — |  |
| `onChange` * | `(value: string) => void` | — |  |
| `testID` | `string` | — |  |
| `placeholder` | `string` | — |  |
| `inputRef` | `(node: InputRef) => void` | — |  |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |
| `surface` | `'secondary' \| 'card'` | — | 放在 plane 底（弹层、分组页）上时用 card：secondary 与 plane 几乎同色，看不出框 |

\* 必填

### TouchTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `onPress` * | `() => void` | — |  |
| `disabled` | `boolean` | — |  |
| `block` | `boolean` | — |  |
| `label` | `string` | — |  |
| `expanded` | `boolean` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

## 相关

- 对话框 Dialog（dialog）
- 选择 Select（select）
- 组合框 Combobox（combobox）
