import { Canvas, View, effect, signal, untracked } from 'nsh'
import { controlRadius, densityStep } from './controlMetrics'
import { chartColor, chartInk, chartStroke, createDrawIn, linePath, segments } from './chartKit'
import type { ChartTone, Point } from './chartKit'

export type SparklineProps = {
  /** 按时间排的一列值；null 是没有数据，线在这里断开 */
  values: readonly (number | null)[]
  /** 默认品牌色；跌了要提醒时给 warning / destructive，只是陪衬时给 neutral */
  tone?: ChartTone
  /** 线下的淡底，默认有 */
  area?: boolean
  /** 纵向范围，默认按数据的最小、最大值撑满（迷你线看走势，不从 0 起） */
  min?: number
  max?: number
  /** 读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」），图没有别的读屏内容 */
  accessibilityLabel: string
  /** 尺寸类，默认宽 80、高 32，随密度调整高度 */
  class?: string
  testID?: string
}

/**
 * 迷你趋势线：放在指标卡、表格行里跟着数字看走势。没有坐标轴和网格，末尾一个实心点标出最新值；
 * 第一次出现时从左往右描出（同 LineChart），之后换数据直接重画。只读，读屏只读 accessibilityLabel
 */
export function Sparkline(props: SparklineProps) {
  const size = signal(0)
  const drawIn = createDrawIn()
  effect(() => {
    if (size() > 0 && props.values.length > 0) untracked(drawIn.start)
  })
  const numbers = () => props.values.filter((v): v is number => typeof v === 'number')
  return (
    <View testID={props.testID} accessible role="image" accessibilityLabel={props.accessibilityLabel} class={props.class ?? 'w-20'} style={props.class ? undefined : { height: 32 + 4 * densityStep() }} onLayout={(e) => size.set(e.bounds.size.width)}>
      <Canvas
        accessible={false}
        class="flex-1"
        draw={(cx, canvas) => {
          const width = canvas.width
          const height = canvas.height
          const n = props.values.length
          if (width <= 0 || height <= 0 || n === 0) return
          const marker = chartStroke()
          const pad = Math.min(marker + 1, width / 2, height / 2)
          const lo = props.min ?? Math.min(...numbers())
          const hi = props.max ?? Math.max(...numbers())
          const span = hi - lo || 1
          const xOf = (i: number) => (n <= 1 ? width / 2 : pad + (i * (width - pad * 2)) / (n - 1))
          // 全平的线放在中间，不贴底
          const yOf = (v: number) => (hi === lo ? height / 2 : pad + (1 - (v - lo) / span) * (height - pad * 2))
          const color = chartColor(props.tone)
          cx.save()
          cx.beginPath()
          cx.rect(0, 0, drawIn.progress.mul(width), height)
          cx.clip()
          let last: Point | undefined
          for (const run of segments(props.values)) {
            const points = run.map((p) => ({ x: xOf(p.index), y: yOf(p.value) }))
            last = points[points.length - 1]
            if (props.area !== false && points.length > 1) {
              cx.beginPath()
              linePath(cx, points, true)
              cx.lineTo(points[points.length - 1].x, height)
              cx.lineTo(points[0].x, height)
              cx.closePath()
              cx.globalAlpha = 0.12
              cx.fillStyle = color
              cx.fill()
              cx.globalAlpha = 1
            }
            cx.beginPath()
            linePath(cx, points, true)
            cx.lineWidth = marker * 0.75
            cx.lineJoin = 'round'
            cx.lineCap = controlRadius('sm') > 0 ? 'round' : 'butt'
            cx.strokeStyle = color
            cx.stroke()
          }
          // 最新值：实心点外加一圈卡底，压在线上也分得清
          if (last) {
            cx.beginPath()
            cx.arc(last.x, last.y, marker + 1, 0, Math.PI * 2)
            cx.fillStyle = chartInk('card')
            cx.fill()
            cx.beginPath()
            cx.arc(last.x, last.y, marker, 0, Math.PI * 2)
            cx.fillStyle = color
            cx.fill()
          }
          cx.restore()
        }}
      />
    </View>
  )
}
