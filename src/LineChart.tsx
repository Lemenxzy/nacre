import { Canvas, Text, View, computed, effect, signal, untracked } from 'nsh'
import { controlRadius } from './controlMetrics'
import { estimateTextWidth } from './HelpTip'
import { TEXT_SIZE, TOUCH } from './textSize'
import { CHART_DOT, axisTop, chartColor, chartGap, chartInk, chartStroke, createDrawIn, legendSpacing, linePath, segments } from './chartKit'
import type { ChartTone, Point } from './chartKit'

export type LineSeries = {
  /** 稳定的键 */
  key: string
  /** 图例与读屏里的名称 */
  label: string
  /** 与 labels 一一对应；null 是这一格没有数据，线在这里断开（不连成 0） */
  values: readonly (number | null)[]
  /** 默认第一条品牌色、其余按 chart-2…5 */
  tone?: ChartTone
}

export type LineChartProps = {
  /** 横轴每一格的标签（「14:00」「11-28」），格数即点数 */
  labels: readonly string[]
  series: readonly LineSeries[]
  /** 线下铺一层同色淡底（面积图）；多条线时只建议给一条 */
  area?: boolean
  /** 平滑曲线（单调插值，不画出比实际更高的峰），默认 true；离散的读数传 false 画折线 */
  smooth?: boolean
  /** 纵轴上限；默认取数据最大值向上取整到 1 / 2 / 2.5 / 5 × 10ⁿ */
  max?: number
  /** 当前这一格（这个小时、今天）：线上画一个点、标签加粗，且标签总显示 */
  current?: number
  /** 纵轴刻度与读屏的数值写法；默认原样 */
  formatValue?: (value: number) => string
  /** 左侧纵轴刻度，默认显示；放进小卡、只看走势时传 false */
  yAxis?: boolean
  /** 图例（色点 + 名称），默认多于一条线时显示 */
  legend?: boolean
  /** 读屏里每一格的说法；整张图读成「名称：第一格；第二格…」 */
  describe: (index: number) => string
  accessibilityLabel: string
  /** 指向的格变了（移出图为 null）：调用方据此换图上方的读数行（占固定高度，换字不跳） */
  onActiveChange?: (index: number | null) => void
  /** 布局类（高度、flex）；默认 flex-1 */
  class?: string
  testID?: string
}

/** 横轴相邻两个标签之间至少留的空 */
const LABEL_GAP = 8
/** 刻度隔格（同 ColumnChart）：1 / 2 / 3 / 4 / 6 / 8 / 12 */
const NICE_STEPS = [1, 2, 3, 4, 6, 8, 12]
/** 横轴标签的字号（caption：桌面 11、手机 12），估宽用 */
const LABEL_FONT = TOUCH ? 12 : 11
const DEFAULT_TONES: ChartTone[] = ['brand', 'chart-2', 'chart-3', 'chart-4', 'chart-5']

const toneOf = (series: readonly LineSeries[], i: number): ChartTone => series[i].tone ?? DEFAULT_TONES[i % DEFAULT_TONES.length]

/**
 * 折线 / 面积图：横轴是时间（每小时、每天），纵轴从 0 起。一条线默认品牌色，几条并列时按 chart-2…5，图例在上方。
 * 网格只有三条发丝线（0、一半、上限），刻度在左侧；指向时一条竖线连着各条线上的点，调用方用 onActiveChange 把图上方的读数行换成这一格。
 * 第一次出现时线从左往右描出来（原生动画，600ms 软落定），之后换数据直接重画；减少动态效果时直接画完。
 * 只读：整张图是一个读屏元素，读出每一格；不进键盘焦点
 */
export function LineChart(props: LineChartProps) {
  const size = signal({ width: 0, height: 0 })
  const active = signal<number | null>(null)
  const drawIn = createDrawIn()
  const count = () => props.labels.length
  const format = (value: number) => props.formatValue?.(value) ?? String(Math.round(value * 100) / 100)
  const top = () => props.max ?? axisTop(props.series.flatMap((s) => s.values.filter((v): v is number => typeof v === 'number')))
  const ticks = () => [0, top() / 2, top()]
  const showAxis = () => props.yAxis !== false
  const axisGap = () => chartGap() + 2
  // 估宽按 13 号算（数字实际比 0.55 字宽略宽），再留 4 的余量与轴间距，刻度不被截成「…」。
  // 只长不缩：换一组数据（会话量 ↔ 满意度）时刻度栏宽不变，图区不变宽、画布不重建（重建一次 20ms+，过不了 120fps）
  let widest = 0
  const gutter = computed(() => {
    if (!showAxis()) return 0
    widest = Math.max(widest, Math.ceil(Math.max(...ticks().map((v) => estimateTextWidth(format(v), 13)))) + 4)
    return widest + axisGap()
  })
  const showLegend = () => props.legend ?? props.series.length > 1
  // 默认线宽 2，左右留 4、顶部留 6。零值线的下沿贴底，刻度与悬停命中共用绘图坐标。
  const stroke = computed(chartStroke)
  const marker = () => stroke() + 1.5
  const padX = () => stroke() * 2
  const padTop = () => stroke() * 3
  const padBottom = () => stroke() / 2
  const xOf = (i: number, width: number) => count() <= 1 || width <= 2 * padX()
    ? width / 2 : padX() + (i * (width - padX() * 2)) / (count() - 1)
  const yOf = (value: number, height: number) => height <= padTop() + padBottom()
    ? height / 2 : padTop() + (1 - Math.min(1, Math.max(0, value / (top() || 1)))) * (height - padTop() - padBottom())
  // 横轴标签：首个贴图区左缘左对齐、末个贴右缘右对齐，其余居中压在点下。
  // 宽先按字估、排出来后用量到的宽；隔格的步长把首末向里收的那段算进去，仍放不下时让倒数第二个让位
  const measured = signal<Record<number, number>>({})
  const labelWidth = (i: number) => measured()[i] ?? Math.ceil(estimateTextWidth(props.labels[i] ?? '', LABEL_FONT * 1.1))
  const step = () => {
    const width = size().width
    if (count() <= 1 || width <= 0) return 1
    const pitch = (width - padX() * 2) / (count() - 1)
    const widest = Math.max(...props.labels.map((_, i) => labelWidth(i)))
    const shift = Math.max(0, widest / 2 - padX())
    const need = Math.ceil((widest + LABEL_GAP + shift) / Math.max(1, pitch))
    return NICE_STEPS.find((s) => s >= need) ?? need
  }
  const labelLeft = (i: number) => {
    const width = size().width
    const w = labelWidth(i)
    if (i === 0) return 0
    if (i === count() - 1) return Math.max(0, width - w)
    return Math.max(0, Math.min(width - w, xOf(i, width) - w / 2))
  }
  /** 要显示的标签：按步长隔格，当前格总显示；相撞时普通标签让位给首、末与当前格（末格撞上时让倒数第二个让位） */
  const shownLabels = computed(() => {
    const n = count()
    const current = props.current
    const hasCurrent = current !== undefined && current >= 0 && current < n
    const candidates: number[] = []
    for (let i = 0; i < n; i++) {
      if (hasCurrent && i === current) candidates.push(i)
      else if (i % step() === 0 && (!hasCurrent || Math.abs(i - current!) >= step())) candidates.push(i)
    }
    const pinned = (i: number) => i === 0 || (hasCurrent && i === current)
    const kept: number[] = []
    const collides = (a: number, b: number) => labelLeft(b) < labelLeft(a) + labelWidth(a) + LABEL_GAP
    for (const i of candidates) {
      const isLast = i === n - 1
      while (kept.length > 0 && collides(kept[kept.length - 1]!, i)) {
        const prev = kept[kept.length - 1]!
        // 末格或当前格撞上前一个普通标签：前一个让位；否则自己让位
        if ((isLast || pinned(i)) && !pinned(prev)) kept.pop()
        else break
      }
      if (kept.length === 0 || !collides(kept[kept.length - 1]!, i)) kept.push(i)
    }
    return new Set(kept)
  })
  const setActive = (index: number | null) => {
    if (untracked(active) === index) return
    active.set(index)
    props.onActiveChange?.(index)
  }
  effect(() => {
    if (size().width > 0 && count() > 0) untracked(drawIn.start)
  })
  const label = () => `${props.accessibilityLabel}：${props.labels.map((_, i) => props.describe(i)).join('；')}`

  return (
    <View testID={props.testID} accessible role="text" accessibilityLabel={label()} class={props.class ?? 'flex-1'} style={{ gap: chartGap() + 6 }}>
      <If when={showLegend()}>
        <View class="flex-row flex-wrap" style={legendSpacing()}>
          <Each of={props.series} key={(s) => s.key}>
            {(series, index) => (
              <View class="flex-row items-center gap-(--control-gap-sm)">
                <View class={`w-2 h-2 rounded-full ${CHART_DOT[toneOf(props.series, index())]}`} />
                <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{series().label}</Text>
              </View>
            )}
          </Each>
        </View>
      </If>
      <View class="flex-1 min-h-0 flex-row">
        <If when={showAxis()}>
          {/* 刻度文字右对齐、竖直居中在网格线上 */}
          <View class="relative" style={{ width: gutter() }}>
            {/* 按位置作键：三格刻度只换字和位置，不随数据整组重建 */}
            <Each of={ticks()} key="index">
              {(value) => (
                <Text
                  class={`absolute ${TEXT_SIZE.caption} text-muted-foreground tabular-nums text-right`}
                  style={{ left: 0, right: axisGap(), top: yOf(value(), size().height) - 7, numberOfLines: 1 }}
                >
                  {format(value())}
                </Text>
              )}
            </Each>
          </View>
        </If>
        <View
          testID={props.testID ? `${props.testID}-plot` : undefined}
          class="flex-1 min-w-0 relative"
          onLayout={(e) => size.set({ width: e.bounds.size.width, height: e.bounds.size.height })}
          onMouseMove={(e) => {
            const width = size().width
            if (width <= 0 || count() === 0) return
            const i = count() <= 1 || width <= 2 * padX() ? 0 : Math.round(((e.position.x - padX()) / (width - padX() * 2)) * (count() - 1))
            setActive(Math.max(0, Math.min(count() - 1, i)))
          }}
          onMouseLeave={() => setActive(null)}
        >
          <Canvas
            accessible={false}
            class="absolute inset-0"
            draw={(cx, canvas) => {
              const width = canvas.width
              const height = canvas.height
              if (width <= 0 || height <= 0) return
              // 网格：三条发丝线落在整像素上
              cx.lineWidth = 1
              cx.strokeStyle = chartInk('border')
              cx.beginPath()
              for (const value of ticks()) {
                const y = Math.round(yOf(value, height)) + 0.5
                cx.moveTo(0, y)
                cx.lineTo(width, y)
              }
              cx.stroke()
              // 描线：只露出进度以左的部分
              cx.save()
              cx.beginPath()
              cx.rect(0, 0, drawIn.progress.mul(width), height)
              cx.clip()
              props.series.forEach((series, si) => {
                const color = chartColor(toneOf(props.series, si))
                for (const run of segments(series.values)) {
                  const points: Point[] = run.map((p) => ({ x: xOf(p.index, width), y: yOf(p.value, height) }))
                  if (props.area === true && points.length > 1) {
                    cx.beginPath()
                    linePath(cx, points, props.smooth !== false)
                    const base = yOf(0, height)
                    cx.lineTo(points[points.length - 1].x, base)
                    cx.lineTo(points[0].x, base)
                    cx.closePath()
                    cx.globalAlpha = 0.12
                    cx.fillStyle = color
                    cx.fill()
                    cx.globalAlpha = 1
                  }
                  cx.beginPath()
                  if (points.length === 1) cx.arc(points[0].x, points[0].y, stroke(), 0, Math.PI * 2)
                  else linePath(cx, points, props.smooth !== false)
                  cx.lineWidth = stroke()
                  cx.lineJoin = 'round'
                  cx.lineCap = controlRadius('sm') > 0 ? 'round' : 'butt'
                  cx.strokeStyle = color
                  cx.stroke()
                }
              })
              cx.restore()
              // 当前格与指向的格：竖线 + 各条线上的空心点（卡底填心、线色描边）
              const marks = [props.current, active()].filter((i): i is number => typeof i === 'number' && i >= 0 && i < count())
              const hovered = active()
              if (hovered !== null && hovered >= 0 && hovered < count()) {
                const x = Math.round(xOf(hovered, width)) + 0.5
                cx.beginPath()
                cx.moveTo(x, padTop())
                cx.lineTo(x, height)
                cx.lineWidth = 1
                cx.strokeStyle = chartInk('muted-foreground')
                cx.globalAlpha = 0.4
                cx.stroke()
                cx.globalAlpha = 1
              }
              for (const i of marks) {
                props.series.forEach((series, si) => {
                  const value = series.values[i]
                  if (value === null || value === undefined) return
                  cx.beginPath()
                  cx.arc(xOf(i, width), yOf(value, height), marker(), 0, Math.PI * 2)
                  cx.fillStyle = chartInk('card')
                  cx.fill()
                  cx.lineWidth = stroke()
                  cx.strokeStyle = chartColor(toneOf(props.series, si))
                  cx.stroke()
                })
              }
            }}
          />
        </View>
      </View>
      {/* 横轴标签：首个左对齐、末个右对齐、其余居中压在点下；不显示的透明占位，量宽不受影响 */}
      <View testID={props.testID ? `${props.testID}-labels` : undefined} class="h-4 relative" style={{ marginLeft: gutter(), marginTop: -4 }}>
        <Each of={props.labels} key={(_, i) => String(i)}>
          {(text, index) => (
            <View
              testID={props.testID ? `${props.testID}-label-${index()}` : undefined}
              class="absolute top-0"
              style={{ left: labelLeft(index()), opacity: shownLabels().has(index()) ? 1 : 0 }}
              onLayout={(e) => {
                const w = Math.ceil(e.bounds.size.width)
                if (w > 0 && untracked(measured)[index()] !== w) measured.update((all) => ({ ...all, [index()]: w }))
              }}
            >
              <Text
                class={`${TEXT_SIZE.caption} tabular-nums`}
                classList={{ 'font-semibold text-foreground': props.current === index(), 'text-muted-foreground': props.current !== index() }}
                style={{ numberOfLines: 1 }}
              >
                {text()}
              </Text>
            </View>
          )}
        </Each>
      </View>
    </View>
  )
}
