# 分段 Segmented

> 在 2–5 个互斥值里选一个，全部选项一眼可见；受控 value + onChange，选中块滑到选中项（240ms ease-in-out）。

状态：stable · 组件：Segmented

## 引入

```tsx
import { Segmented } from 'nacre'
```

## 用法

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre'

export function SegmentedUsage() {
  const range = signal<'today' | 'week' | 'month'>('today')
  return (
    <Segmented
      accessibilityLabel="时间段"
      value={range()}
      onChange={(value) => range.set(value)}
      options={[
        { value: 'today', label: '今日' },
        { value: 'week', label: '本周' },
        { value: 'month', label: '本月' },
      ]}
    />
  )
}
```

## 示例

### 带计数

count 跟在名称后，等宽数字；读屏名合成「待处理 3」。

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre'

const sessionTabs = () => [
  { value: 'current' as const, label: '当前会话' },
  { value: 'pending' as const, label: '待处理', count: '3' },
  { value: 'closed' as const, label: '已关闭' },
]

export function SegmentedCounts() {
  const tab = signal<'current' | 'pending' | 'closed'>('current')
  return <Segmented accessibilityLabel="会话" value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
}
```

### 尺寸

xs 24（区块标题行里）/ sm 28（默认）/ md 32；没有 lg。同一行的控件用同一档。

手机：手机档 xs 28 / sm 32（默认，iOS 分段）/ md 40，铺满整行时各项等宽；每个选项的点击区上下补到 44。

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre'

const sessionTabs = () => [
  { value: 'current' as const, label: '当前会话' },
  { value: 'pending' as const, label: '待处理', count: '3' },
  { value: 'closed' as const, label: '已关闭' },
]

export function SegmentedSizes() {
  const tab = signal<'current' | 'pending' | 'closed'>('pending')
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md'] as const).map((size) => (
        <Segmented size={size} accessibilityLabel={`$会话 ${size}`} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
      ))}
    </View>
  )
}
```

### 铺满

fill 让分段铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按内容宽再平分多出来的宽；空间紧时先把左右内边收到 8，不先截断文字。窄栏里不放计数。

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre'

export function SegmentedFill() {
  const filter = signal('all')
  return (
    <View class="w-57.5 max-w-full">
      <Segmented
        fill
        testID="seg-fill"
        accessibilityLabel="会话筛选"
        value={filter()}
        onChange={(v) => filter.set(v)}
        options={[
          { value: 'all', label: '全部' },
          { value: 'on', label: '在线' },
          { value: 'todo', label: '待办' },
          { value: 'closed', label: '已关闭' },
        ]}
      />
    </View>
  )
}
```

### 禁用

整组不可点、降到 40% 不透明度。

```tsx
import { Segmented } from 'nacre'

export function SegmentedDisabled() {
  return (
    <Segmented
      disabled
      accessibilityLabel="时间段（无权限）"
      value="today"
      onChange={() => {}}
      options={[
        { value: 'today', label: '今日' },
        { value: 'week', label: '本周' },
      ]}
    />
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 整组只停一次：进组落在选中的那一段，再按离开这一组 |
| ← → | 左右键直接选中相邻段，到头回绕；页签模式另有 Home / End 到首尾。横排页签把上下键留给页面 |
| Space / Return | 选中聚焦的段 |

## 无障碍

- 默认是单选组（radio group，nsh/base RadioGroup）：选中态读作 checked；切内容面板（预览 / 代码、页面分区）时给 tabs，是一组页签（nsh/base Tabs），选中态读作 selected。accessibilityLabel 写这组选的是什么（「时间段」）。
- 选中段用比轨道亮的底和一层近影。键盘导航另加 1pt 内环，两态字重与宽度相同。

## 该用 / 不该用

**该用**

- 项数少且都要一眼看到
- 可带计数（「待处理 3」）
- 选项文字短（2–4 个字）

**不该用**

- 超过 5 项（用选择框）
- 当导航用
- 用字重表示选中

## API

### Segmented

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly SegmentedOption<T>[]` | — | 按显示顺序排列的分段，每项含值、标签和可选计数。 |
| `value` * | `T` | — | 当前值（受控）：照组件库统一契约 `value + onChange`，不收 Signal（漏传回调会静默失效） |
| `onChange` * | `(value: T) => void` | — | 选中另一项时调用；选项的 testID 是 `${testID}-${value}` |
| `size` | `'xs' \| 'sm' \| 'md'` | — | xs 24（区块标题行里）/ sm 28（默认）/ md 32 |
| `accessibilityLabel` | `string` | — | 整组的读屏名（「时间段」） |
| `testID` | `string` | — | 分段组的测试标识前缀。 |
| `disabled` | `boolean` | — | 禁用整组分段。 |
| `tabs` | `boolean` | — | 切内容面板（预览 / 代码、页面内分区）时给 true：用页签语义（nsh/base Tabs），读屏读成一组页签，方向键切到哪个就显示哪个； 默认是选一个值（单选组语义）。外观相同，创建时读一次 |
| `fill` | `boolean` | — | 铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按自己的内容宽再平分多出来的宽，sm 的左右内边收到 8， 窄栏里先让出内边、不先截断文字。默认按内容宽（手机一律铺满） |
| `focusRef` | `(focus: () => void) => void` | — | 拿到一个「把焦点交给选中的那一段」的函数（焦点区域的入口、F6 落点） |

\* 必填

## 相关

- 选择 Select（select）
- 单选 Radio（radio）
