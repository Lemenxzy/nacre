# ColumnChart / BarList

> Two read-only dashboard charts: ColumnChart for amounts over time (per hour, per day), BarList for shares across categories. Both sit on a faint solid track; pointing at one dims the rest.

Status: experimental · Components: ColumnChart, BarList

## Import

```tsx
import { ColumnChart, BarList } from 'nacre'
```

## Column chart

After Panelo dashboard-pages-16’s Sprint hours. Each column has a faint track that stands for “full”, and the bar rises to its amount; columns up to the current one are solid brand and the ones after it (not reached yet) a lighter tint; the current column is in the brand color with a ring and a bold label. Put a line of readout above it, at a fixed height: when nothing is pointed at it names the column worth reading (the busiest hour); onActiveChange tells you which column is pointed at so the readout can switch to it. New data moves the bars from where they were (a native transform, no layout).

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
  const unit = () => ' chats'
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? `$Busiest ${d.label} · ${d.value}${unit()}` : `${d.label} · ${d.value}${unit()}`
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <Text testID="column-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{readout()}</Text>
      <ColumnChart
        testID="column-usage"
        class="h-40"
        data={data()}
        accessibilityLabel="Chat trend"
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
      <View class="flex-row gap-2">
        <Button testID="column-shuffle" size="xs" onPress={() => data.set(hourly(HOURS.map((v) => (v === 0 ? 0 : Math.round(v * (0.4 + Math.random() * 1.2)))), 7))}>
          New data
        </Button>
      </View>
    </View>
  )
}
```

## Examples

### Many columns, all emphasized

With more columns the gaps narrow and labels thin out to every 1, 2, 3, 4, 6, 8 or 12; emphasis="all" puts every bar in the brand color (one series with no “current”).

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
        accessibilityLabel="Last 30 days"
        describe={(d) => `${d.label} ${d.value}`}
      />
    </View>
  )
}
```

### Bar list

After Panelo dashboard-pages-16’s Delivery. Each row has a name, a bar on a track, its value at the bar’s end and a trailing column. The value always sits outside the bar in the foreground color: text inside the bar cannot keep its contrast on every skin’s brand color, so the track leaves room on the right and the value fits even at 100%. tone: brand for the one to emphasize, neutral for the rest, warning / destructive for the bad ones.

```tsx
import { BarList } from 'nacre'
import type { BarListItem } from 'nacre'
import { View } from 'nsh'

const LEVELS = (): BarListItem[] => [
  { key: '5', label: 'Very satisfied', ratio: 0.615, value: '61.5%', trailing: '8', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: 'Satisfied', ratio: 0.308, value: '30.8%', trailing: '4', testID: 'bar-4' },
  { key: '3', label: 'Neutral', ratio: 0, value: '0%', trailing: '0', testID: 'bar-3' },
  { key: '2', label: 'Dissatisfied', ratio: 0.077, value: '7.7%', trailing: '1', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: 'Very dissatisfied', ratio: 0, value: '0%', trailing: '0', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  return (
    <View class="w-100 max-w-full">
      <BarList testID="bar-usage" items={LEVELS()} />
    </View>
  )
}
```

## Accessibility

- Read-only: a ColumnChart is one screen-reader element reading “name: first column; second…” (each told by describe); each BarList row is one element (“Satisfied 30.8% 4”). Neither takes keyboard focus.
- Pointing dims the other columns or rows to about 40%, fading over 150ms; the readout line keeps its height, so changing text does not jump.
- Bars change length with a native transform over 300ms (soft settle); with reduced motion they jump into place.

## Do / Don’t

**Do**

- Put a fixed-height readout above the chart naming the column worth reading
- Use current for the one column to emphasize (this hour, today)
- Compute and format ratios and values in the caller

**Don’t**

- Overlay a second-axis line on a column chart (readers keep matching two axes; put the number in the readout instead)
- Paint every category in the brand color (it is for the one to emphasize)
- Build tracks or bars out of Views yourself

## API

### ColumnChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` * | `readonly ColumnDatum[]` | — |  |
| `max` | `number` | — | 满格的值；默认取数据里的最大值 |
| `describe` * | `(datum: ColumnDatum) => string` | — | 读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的格变了（移出图为 null）：调用方据此换图上方的读数行，读数行要占固定高度，换字时不跳 |
| `emphasis` | `'elapsed' \| 'current' \| 'all'` | `'elapsed'` | 柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档，没有当前格时全部实色 （Panelo dashboard-pages-16 Sprint hours：已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色 |
| `class` | `string` | `'flex-1'` | 布局类（高度、flex）；默认 flex-1 撑满父容器 |
| `testID` | `string` | — |  |

\* required

### BarList

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly BarListItem[]` | — |  |
| `labelWidth` | `number` | `96` | 名称列的宽（pt），默认 96；名称放不下截断，悬停看全名 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的行变了（移出为 null） |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

## Related

- StatCard (stat-card)
- Progress (progress)
