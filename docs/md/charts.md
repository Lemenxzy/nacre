# 图表 ColumnChart / BarList

> 看板里的两种只读图：ColumnChart 是按时间排的柱图（每小时、每天的量），BarList 是按类别排的横条（各档占比）。都有一条淡色底轨，指向时其余变淡。

状态：experimental · 组件：ColumnChart、BarList

## 引入

```tsx
import { ColumnChart, BarList } from 'nacre'
```

## 柱图

参照 Panelo dashboard-pages-16 的 Sprint hours。每格一条淡色底轨表示「满格」，柱子按量升起；整张图只用品牌色的深浅：到 current 那一格为止是实色，之后还没到的淡一档；current 那一格外加一圈环、标签加粗。图上方放一行读数（固定高度）：不指向时说最值得看的那一格（最忙的时段），onActiveChange 告诉你指向了哪一格，读数换成那一格。换数据时柱子从原高度过渡（原生变换，不触发布局）。

```tsx
import { Button, ColumnChart, TEXT_SIZE } from 'nacre'
import type { ColumnDatum } from 'nacre'
import { Text, View, signal } from 'nsh'

const HOURS = [6, 14, 22, 9, 18, 27, 20, 12, 0, 0]

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

export function ColumnChartUsage() {
  const data = signal(hourly(HOURS, 7))
  const active = signal<number | null>(null)
  const unit = () => '个会话'
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? `$最忙 ${d.label} · ${d.value}${unit()}` : `${d.label} · ${d.value}${unit()}`
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <Text testID="column-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{readout()}</Text>
      <ColumnChart
        testID="column-usage"
        class="h-40"
        data={data()}
        accessibilityLabel="会话趋势"
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
      <View class="flex-row gap-2">
        <Button testID="column-shuffle" size="xs" onPress={() => data.set(hourly(HOURS.map((v) => (v === 0 ? 0 : Math.round(v * (0.4 + Math.random() * 1.2)))), 7))}>
          换一组数据
        </Button>
      </View>
    </View>
  )
}
```

## 示例

### 多格与全部强调

格多了间距收窄、标签按 1 / 2 / 3 / 4 / 6 / 8 / 12 隔格标；emphasis="all" 时全部用品牌色（一个序列、没有「当前」时）。

```tsx
import { ColumnChart } from 'nacre'
import { View } from 'nsh'

export function ColumnChartDaily() {
  const days = Array.from({ length: 30 }, (_, i) => ({
    key: `d${i}`,
    label: `11-${String(i + 1).padStart(2, '0')}`,
    value: Math.round(60 + 40 * Math.sin(i / 3) + (i % 7 === 5 || i % 7 === 6 ? -50 : 0)),
  }))
  return (
    <View class="w-110 max-w-full">
      <ColumnChart
        testID="column-daily"
        class="h-32"
        data={days}
        emphasis="all"
        accessibilityLabel="近 30 天"
        describe={(d) => `${d.label} ${d.value}`}
      />
    </View>
  )
}
```

### 横条列表

参照 Panelo dashboard-pages-16 的 Delivery。每行名称、底轨上的条、条末端的数值、行尾一列。数值总写在条外（前景色）：条里写字在各皮肤的品牌色上对比度保证不了，条右侧留了放数值的位置，到 100% 也放得下。tone：要强调的那一档 brand，其余 neutral，不好的档 warning / destructive。

```tsx
import { BarList } from 'nacre'
import type { BarListItem } from 'nacre'
import { View } from 'nsh'

const LEVELS = (): BarListItem[] => [
  { key: '5', label: '非常满意', ratio: 0.615, value: '61.5%', trailing: '8', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: '满意', ratio: 0.308, value: '30.8%', trailing: '4', testID: 'bar-4' },
  { key: '3', label: '一般', ratio: 0, value: '0%', trailing: '0', testID: 'bar-3' },
  { key: '2', label: '不满意', ratio: 0.077, value: '7.7%', trailing: '1', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: '非常不满意', ratio: 0, value: '0%', trailing: '0', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  return (
    <View class="w-100 max-w-full">
      <BarList testID="bar-usage" items={LEVELS()} />
    </View>
  )
}
```

## 无障碍

- 只读：ColumnChart 整张图是一个读屏元素，读「名称：第一格；第二格…」（每格用 describe 说）；BarList 每行一个读屏元素（「满意 30.8% 4」）。都不进键盘焦点。
- 指向时其余格 / 行降到 40% 左右，150ms 淡出淡入；读数行占固定高度，换字不跳。
- 柱子、条的长短用原生变换过渡 300ms（软落定）；减少动态效果时直接落位。

## 该用 / 不该用

**该用**

- 图上方放一行固定高度的读数，说出最值得看的一格
- 只有一格要强调时用 current（这个小时、今天）
- 比例和数值由调用方算好、格式化好

**不该用**

- 柱图上叠第二根纵轴的折线（读的人要来回对两根轴，换成读数行里的数）
- 用品牌色画所有类别（品牌色只给要强调的那一档）
- 自己用 View 拼底轨或进度条当图

## API

### ColumnChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `data` * | `readonly ColumnDatum[]` | — |  |
| `max` | `number` | — | 满格的值；默认取数据里的最大值 |
| `describe` * | `(datum: ColumnDatum) => string` | — | 读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的格变了（移出图为 null）：调用方据此换图上方的读数行，读数行要占固定高度，换字时不跳 |
| `emphasis` | `'elapsed' \| 'current' \| 'all'` | `'elapsed'` | 柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档，没有当前格时全部实色 （Panelo dashboard-pages-16 Sprint hours：已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色 |
| `class` | `string` | `'flex-1'` | 布局类（高度、flex）；默认 flex-1 撑满父容器 |
| `testID` | `string` | — |  |

\* 必填

### BarList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly BarListItem[]` | — |  |
| `labelWidth` | `number` | `96` | 名称列的宽（pt），默认 96；名称放不下截断，悬停看全名 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的行变了（移出为 null） |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 指标卡 StatCard（stat-card）
- 进度条 Progress（progress）
