import { Button, BarList, ColumnChart, TEXT_SIZE } from 'nacre'
import type { BarListItem, ColumnDatum } from 'nacre'
import { Text, View, signal } from 'nsh'
import { tx } from '../i18n'

const HOURS = [6, 14, 22, 9, 18, 27, 20, 12, 0, 0]

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

export function ColumnChartUsage() {
  const data = signal(hourly(HOURS, 7))
  const active = signal<number | null>(null)
  const unit = () => tx('个会话', ' chats', '件', '個會話')
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? `${tx('最忙', 'Busiest', '最多', '最忙')} ${d.label} · ${d.value}${unit()}` : `${d.label} · ${d.value}${unit()}`
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <Text testID="column-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{readout()}</Text>
      <ColumnChart
        testID="column-usage"
        class="h-40"
        data={data()}
        accessibilityLabel={tx('会话趋势', 'Chat trend', '会話の推移', '會話趨勢')}
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
      <View class="flex-row gap-2">
        <Button testID="column-shuffle" size="xs" onPress={() => data.set(hourly(HOURS.map((v) => (v === 0 ? 0 : Math.round(v * (0.4 + Math.random() * 1.2)))), 7))}>
          {tx('换一组数据', 'New data', 'データを変更', '換一組數據')}
        </Button>
      </View>
    </View>
  )
}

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
        accessibilityLabel={tx('近 30 天', 'Last 30 days', '過去 30 日', '近 30 天')}
        describe={(d) => `${d.label} ${d.value}`}
      />
    </View>
  )
}

const LEVELS = (): BarListItem[] => [
  { key: '5', label: tx('非常满意', 'Very satisfied', 'とても満足', '非常滿意'), ratio: 0.615, value: '61.5%', trailing: '8', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: tx('满意', 'Satisfied', '満足', '滿意'), ratio: 0.308, value: '30.8%', trailing: '4', testID: 'bar-4' },
  { key: '3', label: tx('一般', 'Neutral', '普通', '一般'), ratio: 0, value: '0%', trailing: '0', testID: 'bar-3' },
  { key: '2', label: tx('不满意', 'Dissatisfied', '不満', '不滿意'), ratio: 0.077, value: '7.7%', trailing: '1', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: tx('非常不满意', 'Very dissatisfied', 'とても不満', '非常不滿意'), ratio: 0, value: '0%', trailing: '0', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  return (
    <View class="w-100 max-w-full">
      <BarList testID="bar-usage" items={LEVELS()} />
    </View>
  )
}
