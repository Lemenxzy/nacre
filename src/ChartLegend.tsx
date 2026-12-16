import { Text, View } from 'nsh'
import { CHART_DOT, chartGap } from './chartKit'
import type { ChartTone } from './chartKit'
import { TEXT_SIZE } from './textSize'

export type ChartLegendItem = {
  key: string
  label: string
  tone?: ChartTone
  /** 主读数（占比），右对齐、tabular；没有数据时不传，行里只留名称 */
  value?: string
  /** 行尾的次要数（人数），淡一档 */
  trailing?: string
  testID?: string
}

export type ChartLegendProps = {
  items: readonly ChartLegendItem[]
  testID?: string
}

/**
 * 竖排图例：放在环形图旁边，一档一行——色点、名称、占比、人数。名称撑满中间，数字两列各自右对齐，
 * 上下行的占比与人数落在同一条竖线上。只读，读屏由图本身说（DonutChart 的 describe），这里每行再读一遍名称与数
 */
export function ChartLegend(props: ChartLegendProps) {
  return (
    <View testID={props.testID} style={{ gap: chartGap() + 4 }}>
      <Each of={props.items} key={(item) => item.key}>
        {(item) => (
          <View testID={item().testID} class="flex-row items-center" style={{ gap: chartGap() + 2 }} accessible accessibilityLabel={[item().label, item().value, item().trailing].filter(Boolean).join(' ')}>
            <View class={`shrink-0 w-2 h-2 rounded-full ${CHART_DOT[item().tone ?? 'brand']}`} />
            <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-foreground`}>{item().label}</Text>
            <If when={item().value}>
              <Text class={`shrink-0 min-w-11 ${TEXT_SIZE.small} font-medium text-foreground tabular-nums text-right`}>{item().value ?? ''}</Text>
            </If>
            <If when={item().trailing}>
              <Text class={`shrink-0 w-10 ${TEXT_SIZE.small} text-muted-foreground tabular-nums text-right`}>{item().trailing ?? ''}</Text>
            </If>
          </View>
        )}
      </Each>
    </View>
  )
}
