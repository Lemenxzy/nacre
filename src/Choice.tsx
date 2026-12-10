import { Text, View, platform } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Checkbox, Radio, RadioGroup as BaseRadioGroup, Slider as BaseSlider, Switch as BaseSwitch } from 'nsh/base'
import { CheckMark } from './Checkbox'
import { FOCUS_RING, FOCUS_RING_INSET, FOCUS_RING_INVERSE, POINTER, springEase } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

/** 勾选框 + 文字（表单里的一项）；只要框不要字时用 `CheckBox` */
export function CheckRow(props: {
  checked: boolean
  /** 半选（父项部分子项勾选）：画横杠，读屏报 mixed */
  mixed?: boolean
  label: string
  onChange: (checked: boolean) => void
  disabled?: boolean
  testID?: string
  class?: string
  /** 文字之外的内容（说明、标签）；不给就只有 label */
  children?: JSX.Element
}) {
  let row: ViewRef | undefined
  return (
    <Checkbox
      ref={(node) => (row = node)}
      testID={props.testID}
      accessibilityLabel={props.label}
      checked={props.checked}
      indeterminate={props.mixed === true}
      disabled={props.disabled}
      onChange={(e) => {
        if (platform.desktop) row?.focus()
        props.onChange(props.mixed === true ? true : e.checked)
      }}
      // 框 16 = text-small 行高：items-start 让框跟首行对齐，文字折行或带说明时不落到两行中间
      // 桌面：上下各 4 当命中区（16 高的框 + 8 = 24，WCAG 2.5.8），上下各 2 用负外边距抵消，排版每行只多 4，
      // gap-1 的相邻两行命中区刚好贴边、不重叠（2026-11-26 codex 评审）。不加整行悬停底：macOS 原生勾选框没有
      class={`${TOUCH ? 'min-w-11 min-h-11 py-2.5 gap-3' : 'gap-2 -my-0.5 py-1'} flex-row items-start rounded-sm disabled:opacity-40 ${FOCUS_RING} ${POINTER} ${props.class ?? ''}`}
      indicator={<CheckMark checked={props.checked} mixed={props.mixed} />}
    >
      {props.children ?? <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>{props.label}</Text>}
    </Checkbox>
  )
}

/** 单选标记：桌面 16 / 8，手机 22 / 10（iOS、antd-mobile、Ionic 的 22 圆），选中使用 primary 描边和实心点。 */
export function RadioMark(props: { checked: boolean }) {
  return (
    <View
      class={`${TOUCH ? 'w-5.5 h-5.5 border-[1.5px]' : 'w-4 h-4 border'} shrink-0 rounded-full items-center justify-center bg-background ${TRANSITION.color}`}
      classList={{ 'border-primary': props.checked, 'border-input': !props.checked }}
    >
      <If when={props.checked}>
        <View class={`${TOUCH ? 'w-2.5 h-2.5 bg-primary-solid' : 'w-2 h-2 bg-primary'} rounded-full`} />
      </If>
    </View>
  )
}

/**
 * 单选组：方向键在组内的 RadioRow 间走、Tab 只停一次（nsh/base RadioGroup）。应用从库里拿，不直接引 nsh/base；
 * `direction` 横排（「是 / 否」这类 inline 行）或竖排（默认）
 */
export function RadioGroup(props: { accessibilityLabel?: string; direction?: 'row' | 'column'; class?: string; testID?: string; children?: JSX.Element }) {
  return (
    <BaseRadioGroup
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      class={`${props.direction === 'row' ? 'flex-row flex-wrap gap-x-4 gap-y-2' : 'gap-0'} ${props.class ?? ''}`}
    >
      {props.children}
    </BaseRadioGroup>
  )
}

/** 单选一行：圆点 + 任意内容，整行悬停有底；放在库的 `RadioGroup` 里（方向键在组内走） */
export function RadioRow(props: {
  checked: boolean
  onSelect: () => void
  label: string
  disabled?: boolean
  /**
   * default 整行：行有内边距、悬停有底，焦点环内描；inline 只有圆点 + 文字，不画行底与内边距，焦点环外描（一行并排的「是 / 否」）
   * @default 'default'
   */
  variant?: 'default' | 'inline'
  /**
   * 已弃用，改用 `variant="inline"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。
   * @deprecated 用 `variant="inline"`
   */
  inline?: boolean
  /** 选中的整行染选中底（候选列表这类一屏多行、选中后要一眼看出是哪行）；不给只有圆点变化 */
  selectedTint?: boolean
  testID?: string
  class?: string
  children?: JSX.Element
}) {
  // variant 优先，没给时兼容已弃用的 inline
  const inline = () => (props.variant ?? (props.inline ? 'inline' : 'default')) === 'inline'
  const tinted = () => props.selectedTint === true && props.checked && !inline()
  return (
    <Radio
      testID={props.testID}
      accessibilityLabel={props.label}
      checked={props.checked}
      disabled={props.disabled}
      onChange={() => props.onSelect()}
      // 圆点 16 = text-small 行高：items-start 让圆点跟首行对齐（带说明的两行不按整块居中，design-system §6）
      class={`${TOUCH ? 'min-w-11 min-h-11 py-2.5 gap-3' : 'gap-2'} flex-row items-start rounded-md ${TRANSITION.color} disabled:opacity-40 ${inline() ? FOCUS_RING : FOCUS_RING_INSET} ${props.class ?? ''} ${POINTER}`}
      // 手机整行：左右 16，和分组行的文字起点一致；桌面 8 / 6
      classList={{ 'px-2 py-1.5': !inline() && !TOUCH, 'hover:bg-hover-tint': !inline() && !TOUCH && !tinted(), 'bg-selected-tint': tinted(), 'px-4': !inline() && TOUCH }}
    >
      <RadioMark checked={props.checked} />
      <View class="flex-1 min-w-0">{props.children ?? <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>{props.label}</Text>}</View>
    </Radio>
  )
}

/**
 * 开关：桌面轨道 32 × 18、滑块 16，手机轨道 64 × 28、胶囊滑块 38 × 24（iOS 26，Konsta UI v5 同值），关态 iOS 浅灰、滑块恒白、按住放大；开态 primary；滑块走 SPRING.switch 弹簧（springEase），一段连续位移（tokens.md §6 §7）。
 * 不做按住拉长：拉长要按开关态把变换原点在左右间翻转，松手那一刻开关态先变、原点翻到另一侧而滑块还是 1.25 倍，滑块先回跳约 4pt
 * 再弹过去，读成卡一下（2026-11-27 用户审查「切换动画些许卡顿」）；NSH 的状态类不能叠写（checked:active:），没法用位移抵消
 */
export function Switch(props: {
  checked: boolean
  onChange: (checked: boolean) => void
  accessibilityLabel: string
  disabled?: boolean
  /** default 白卡与浮层上；inverse 主色实底上：轨道前景色淡底、开态前景色实底，滑块取主色，焦点环取前景色 */
  surface?: 'default' | 'inverse'
  testID?: string
  class?: string
}) {
  const inverse = () => props.surface === 'inverse'
  return (
    <BaseSwitch
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      // 焦点环挂在拿焦点的根上（挂在 trackClass 上不生效：轨道不是焦点所在）
      // 禁用的 40% 挂在根上、整个控件一起淡（原先只淡轨道，滑块仍是实色；component-standard §3）；桌面命中高 24（轨道 18，WCAG 2.5.8）。
      // 桌面定宽 32（= 轨道宽）：放进横排 Field 的控件列（纵向 flex，默认横向拉伸）时不被拉满整列，右侧空白点了不切换
      class={`rounded-full ${TOUCH ? 'min-w-12 min-h-12 items-center justify-center' : 'w-8 min-h-6 justify-center'} disabled:opacity-40 ${POINTER} ${inverse() ? FOCUS_RING_INVERSE : FOCUS_RING} ${props.class ?? ''}`}
      checked={props.checked}
      disabled={props.disabled}
      onChange={(event) => props.onChange(event.checked)}
      // 关态轨道用前景 15% 的浅灰（Panelo 设置页开关）：轮廓由带投影的白滑块交代，不再是一条深灰
      // 手机开关照 iOS 26：轨道 64×28（Konsta UI v5 同值），关态 iOS systemFill 浅灰
      trackClass={`${TOUCH ? 'w-16 h-7 p-0.5' : 'w-8 h-4.5 p-px'} rounded-full justify-center ${TRANSITION.color} ${inverse() ? 'bg-primary-foreground/45 checked:bg-primary-foreground' : TOUCH ? 'bg-switch-track-off checked:bg-primary-solid' : 'bg-foreground/15 checked:bg-primary'}`}
      // 手机滑块是 38×24 的胶囊（iOS 26），恒白；按住时放大、阴影加深（iOS 26 的「透镜」），松开弹回
      thumbClass={`${TOUCH ? 'w-9.5 h-6 checked:translate-x-5.5 shadow-md motion-safe:active:scale-[1.25] active:shadow-lg' : 'w-4 h-4 checked:translate-x-3.5 shadow-sm'} rounded-full motion-safe:transition-transform ${springEase('switch')} ${inverse() ? 'bg-primary' : TOUCH ? 'bg-switch-thumb' : 'bg-switch-thumb checked:bg-primary-foreground'}`}
    />
  )
}

/** 数值滑条：4pt 轨道以 primary 标出当前值，滑块桌面 14、手机 28（iOS 原生滑块，白底投影不描边），手机轨道点击区高 44 */
export function Slider(props: {
  value: number
  min?: number
  max: number
  step?: number
  label: string
  disabled?: boolean
  testID?: string
  class?: string
  onChange?: (value: number) => void
  /** 拖完松手（seek 这类只在结束时做的） */
  onChangeEnd?: (value: number) => void
}) {
  const one = (value: number | number[]) => (Array.isArray(value) ? value[0] : value)
  return (
    <BaseSlider
      testID={props.testID}
      accessibilityLabel={props.label}
      // 禁用整体 40%（component-standard §3；原先禁用和可用像素一样，只有读屏知道）
      class={`${props.class ?? 'w-full'} disabled:opacity-40 ${POINTER}`}
      min={props.min ?? 0}
      max={props.max}
      step={props.step ?? 1}
      value={props.value}
      disabled={props.disabled}
      onChange={(e) => props.onChange?.(one(e.value))}
      onChangeEnd={(e) => props.onChangeEnd?.(one(e.value))}
      // 桌面命中高 24（WCAG 2.5.8；原 20）
      trackClass={TOUCH ? 'h-11 justify-center' : 'h-6 justify-center'}
      // 轨道保持 macOS 那种浅灰：位置由滑块（描边 control-border，对底 ≥ 3:1，WCAG 1.4.11；原 foreground/10 几乎看不见）与主色的已走段表达
      indicatorClass="h-1 rounded-full bg-input"
      // 已选的一段是「当前值」：用主色（跟品牌主题走，ADR 0016 的「当前的」）
      rangeClass={`h-1 rounded-full ${TOUCH ? 'bg-primary-solid' : 'bg-primary'}`}
      thumbClass={`${TOUCH ? 'w-7 h-7 shadow-md' : 'w-3.5 h-3.5 shadow-sm'} rounded-full bg-background border border-control-border ${FOCUS_RING}`}
    />
  )
}
