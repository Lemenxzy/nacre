# 状态菜单触发行 GrowMenuTrigger

> 自定义状态点、计时与箭头，与菜单收起行共用内容。

状态：experimental · 组件：GrowMenuTrigger

## 引入

```tsx
import { GrowMenuTrigger } from 'nacre'
```

## 用法

收起行保留 28pt 点击高度。键盘焦点距行的左右各 6pt，上下各 4pt，文字与菜单项的起始位置对齐。

```tsx
import { Text, View, signal, windowSize } from 'nsh'
import type { ViewRef } from 'nsh'
import { GrowMenu, GrowMenuTrigger, Icon, PresenceDot, TEXT_SIZE } from 'nacre'

export function GrowMenuTriggerUsage() {
  const open = signal(false)
  const byKeyboard = signal(false)
  const status = signal<'online' | 'break'>('online')
  const elapsed = signal('02:15')
  const online = () => '在线'
  const resting = () => '休息'
  const currentLabel = () => status() === 'online' ? online() : resting()
  const anchor = signal({ left: 0, bottom: 0, width: 240 })
  let trigger: ViewRef | undefined
  const label = () => `$切换状态 · ${currentLabel()}`
  const body = () => <><PresenceDot kind={status()} label={currentLabel()} /><Text class={`${TEXT_SIZE.small} text-foreground`}>{currentLabel()}</Text><Text class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{elapsed()}</Text><Icon name="chevron-down" size={14} color="muted-foreground" /></>
  return <View>
    <GrowMenuTrigger testID="status-trigger" inset={14} label={label()} expanded={open()} viewRef={(node) => trigger = node} onPress={(e) => {
      byKeyboard.set(e.clickCount === 0)
      trigger?.measure().then((frame) => {
        if (!frame) return
        anchor.set({ left: frame.pagePosition.x - 1, bottom: windowSize().height - frame.pagePosition.y - frame.bounds.size.height - 1, width: 240 })
        open.set(true)
      })
    }}>{body()}</GrowMenuTrigger>
    <GrowMenu testID="status-panel" open={open()} onClose={() => open.set(false)} returnFocus={() => trigger} focusFirst={byKeyboard()} left={anchor().left} bottom={anchor().bottom} width={anchor().width}
      items={[{
        label: status() === 'online' ? resting() : online(),
        presence: status() === 'online' ? 'break' : 'online',
        onSelect: () => {
          status.set(status() === 'online' ? 'break' : 'online')
          elapsed.set('00:00')
        },
      }]}
      footer={<GrowMenuTrigger footer testID="status-close" label={label()} onPress={() => open.set(false)}>{body()}</GrowMenuTrigger>} />
  </View>
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦入口 |
| Space / Return | 触发动作 |

## 无障碍

- label 必填，读作按钮；焦点有可见指示。

## 该用 / 不该用

**该用**

- 保留业务读屏名
- 按下只换底色，不缩放

**不该用**

- 嵌套可点控件

## API

### GrowMenuTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — |  |
| `expanded` | `boolean` | — |  |
| `footer` | `boolean` | — | 菜单内的收起行，焦点提示左右各内缩 4pt、上下各 4pt。 |
| `inset` | `number` | — | 内容左内缩，触发行默认 4pt，菜单底行默认 12pt（行区内缩 4 + 行内边距 8）。原地展开时可传触发内容的实际偏移。 |
| `size` | `'sm' \| 'md'` | — | 28pt 紧凑入口或 36pt 侧栏行。 |
| `onPress` * | `(event: PressEvent) => void` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 自定义状态点、文字、计时和箭头；不额外包 Text |

\* 必填
