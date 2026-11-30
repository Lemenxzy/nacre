import { View, createMotion, reduceMotion } from 'nsh'
import { MOTION } from './motion'
import { TRANSITION } from './motionTokens'
import { TOUCH } from './textSize'

export type ProgressSize = 'sm' | 'md'

const RATIO_FILL = {
  neutral: 'bg-foreground/60',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  brand: 'bg-brand',
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
} as const

export type RatioTone = keyof typeof RATIO_FILL

export type RatioBarProps = {
  /** 部分占整体的比例，0–1；超界时裁到轨道内 */
  ratio: number
  tone?: RatioTone
  /** 比例的名称；数值单独提供给读屏 */
  label: string
  /** sm 6pt，md 8pt */
  size?: 'sm' | 'md'
  class?: string
  testID?: string
}

/** 只读的量表：不表示任务进度，也不是可调节的 Slider。 */
export function RatioBar(props: RatioBarProps) {
  const ratio = () => Number.isFinite(props.ratio) ? Math.min(1, Math.max(0, props.ratio)) : 0
  const percent = () => Math.round(ratio() * 1000) / 10
  return (
    <View
      testID={props.testID}
      accessible
      role="text"
      accessibilityLabel={props.label}
      accessibilityValue={{ min: 0, max: 100, now: percent(), text: `${percent()}%` }}
      class={`rounded-full bg-fill-strong overflow-hidden ${props.class ?? ''}`}
      classList={{ 'h-1.5': props.size === 'sm', 'h-2': props.size !== 'sm' }}
    >
      <View testID={props.testID ? `${props.testID}-fill` : undefined} class={`h-full rounded-full ${RATIO_FILL[props.tone ?? 'neutral']}`} style={{ width: `${ratio() * 100}%` }} />
    </View>
  )
}

export type ProgressProps = {
  /** 已完成的量，0..max；超出两端按两端算 */
  value: number
  /** 总量，默认 100 */
  max?: number
  /** 读屏名：在做什么（「环境自检」），读屏同时念进度值 */
  label: string
  /** 不知道总量（等服务端、排队中）：整条缓慢呼吸，不画具体进度；减少动态效果时静止 */
  indeterminate?: boolean
  /** sm 2pt（默认，放在对话框、卡片里一行文字下面）；md 4pt（单独一块的上传、导出） */
  size?: ProgressSize
  /** 布局类（宽度、外边距）；默认横向撑满父容器 */
  class?: string
  testID?: string
}

/**
 * 进度条：中性灰轨道 + 前景色填充，填充用 scaleX 从左缘长出（只动合成层，不触发布局）。
 * 进度变化时 150ms 过渡（TRANSITION.state）；减少动态效果时直接落位
 */
export function Progress(props: ProgressProps) {
  const max = () => (props.max !== undefined && props.max > 0 ? props.max : 100)
  const now = () => Math.min(Math.max(props.value, 0), max())
  return (
    <View
      testID={props.testID}
      role="progressbar"
      accessible
      accessibilityLabel={props.label}
      accessibilityValue={props.indeterminate === true ? undefined : { min: 0, max: max(), now: now(), text: `${Math.round((now() / max()) * 100)}%` }}
      accessibilityState={props.indeterminate === true ? { busy: true } : undefined}
      // 手机：轨道 4 / 6 高，iOS UIProgressView 的 4pt；桌面 2 / 4 的细线
      class={`rounded-full bg-fill-strong overflow-hidden ${props.class ?? ''}`}
      classList={TOUCH ? { 'h-1': props.size !== 'md', 'h-1.5': props.size === 'md' } : { 'h-0.5': props.size !== 'md', 'h-1': props.size === 'md' }}
    >
      <If when={props.indeterminate === true} else={<Fill ratio={now() / max()} testID={props.testID ? `${props.testID}-fill` : undefined} />}>
        <Breathing testID={props.testID ? `${props.testID}-fill` : undefined} />
      </If>
    </View>
  )
}

/** 任务进度的填充用主题强调色 brand-strong（对 fill-strong 轨道 ≥ 3:1）：进度是「系统在为你推进」的状态，跟主题走，不用前景黑（component-standard §15 D3） */
function Fill(props: { ratio: number; testID?: string }) {
  return (
    <View
      testID={props.testID}
      class={`h-full w-full rounded-full bg-brand-strong ${reduceMotion() ? '' : TRANSITION.state}`}
      style={{ transformOrigin: 'left', transform: [{ scaleX: props.ratio }] }}
    />
  )
}

/**
 * 不定进度：轨道正中一段 40% 宽的条以 MOTION.breathe 呼吸（与进行中的 AI 同一种循环，限 30 帧）；createMotion 在减少动态效果时不播。
 * 不画满整条：满格的条静止时和「100% 完成」一模一样，减少动态效果时就永远分不开；居中的一段也不会被读成 40% 的进度（2026-11-27 组件交互复评）
 */
function Breathing(props: { testID?: string }) {
  const motion = createMotion({ enter: MOTION.breathe })
  return (
    <View class="h-full w-full items-center">
      <View testID={props.testID} class="h-full w-2/5 rounded-full bg-brand-strong" style={motion.style} />
    </View>
  )
}
