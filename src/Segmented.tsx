import { Radio, RadioGroup, Tab, Tabs } from 'nsh/base'
import { Text, View, createMotion, effect, platform, signal, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { segmentedShadow } from './surface'
import { TRANSITION } from './motionTokens'

import { FOCUS_RING_COMPACT, springTo, POINTER } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'

/** count：跟在名称后的计数（状态分段「待处理 3」），等宽数字；选中项的计数比名称低一档 */
export type SegmentedOption<T extends string> = { value: T; label: string; count?: string }

export type SegmentedProps<T extends string> = {
  /** 按显示顺序排列的分段，每项含值、标签和可选计数。 */
  options: readonly SegmentedOption<T>[]
  /** 当前值（受控）：照组件库统一契约 `value + onChange`，不收 Signal（漏传回调会静默失效） */
  value: T
  /** 选中另一项时调用；选项的 testID 是 `${testID}-${value}` */
  onChange: (value: T) => void
  /** xs 24（区块标题行里）/ sm 28（默认）/ md 32 */
  size?: 'xs' | 'sm' | 'md'
  /** 整组的读屏名（「时间段」） */
  accessibilityLabel?: string
  /** 分段组的测试标识前缀。 */
  testID?: string
  /** 禁用整组分段。 */
  disabled?: boolean
  /**
   * 切内容面板（预览 / 代码、页面内分区）时给 true：用页签语义（nsh/base Tabs），读屏读成一组页签，方向键切到哪个就显示哪个；
   * 默认是选一个值（单选组语义）。外观相同，创建时读一次
   */
  tabs?: boolean
  /** 拿到一个「把焦点交给选中的那一段」的函数（焦点区域的入口、F6 落点） */
  focusRef?: (focus: () => void) => void
}

type Frame = { x: number; width: number }

/**
 * 分段控件：外框圆角按高（≤ 28 → 8，32 → 10），项与外框同心：md 32 内边 3、10 / 7；sm 28 内边 3、8 / 5；xs 24 内边 2、8 / 6；两态字重相同。
 * 选中块是单独一层，切换时用弹簧滑过去（UISegmentedControl / NSSegmentedControl 同样）：
 * 位置走 translateX，宽度差走左对齐的 scaleX（NSH 的 width 不能绑动画值）；首次与尺寸变化直接落位。
 */
export function Segmented<T extends string>(props: SegmentedProps<T>) {
  const frames = new Map<T, Frame>()
  const motion = createMotion({ initial: { opacity: 0 } })
  /** 滑块的基准宽：第一次量到的选中项宽，之后各项宽用 scaleX 相对它 */
  const baseWidth = signal(0)
  let placed = false
  const size = () => props.size ?? 'sm'
  // 手机档照 iOS UISegmentedControl（Ionic iOS、HIG 同值）：默认 sm 高 32、外圆角 9、内缩 2、选中块圆角 7；
  // xs 28、md 40 三档分得开。原来 sm / xs 都撑到 44，像一排按钮，也和尺寸示例对不上（2026-11-27 手机组件评审）
  const track = () => ({
    // scale-allow: 分段内缩 3，与 --r-control-inner-* 同源（style.ts BASE.inset）
    'h-(--control-h-md) p-[3px] gap-[3px] rounded-(--r-control-md)': !TOUCH && size() === 'md',
    // scale-allow: 分段内缩 3，与 --r-control-inner-* 同源（style.ts BASE.inset）
    'h-(--control-h-sm) p-[3px] gap-[3px] rounded-(--r-control-sm)': !TOUCH && size() === 'sm',
    'h-(--control-h-xs) p-0.5 gap-0.5 rounded-(--r-control-xs)': !TOUCH && size() === 'xs',
    'h-10 p-0.5 gap-0.5 rounded-lg': TOUCH && size() === 'md',
    // scale-allow: 手机分段照搬 iOS UISegmentedControl 外圆角 9
    'h-8 p-0.5 gap-0.5 rounded-[9px]': TOUCH && size() === 'sm',
    'h-7 p-0.5 gap-0.5 rounded-md': TOUCH && size() === 'xs',
  })
  const tabs = untracked(() => props.tabs === true)
  /** 指针悬停的项：它两侧的短竖线都藏掉（悬停底不被线夹住） */
  const hovered = signal<number | null>(null)
  const select = (value: T) => {
    if (platform.desktop) radios.get(value)?.focus()
    if (!props.disabled && props.value !== value) props.onChange(value)
  }

  const place = (animate: boolean) => {
    const frame = frames.get(untracked(() => props.value))
    // 所在面板被收起时量到的宽是 0：0 / 0 得 NaN，滑块的 transform 成了非法值，等量到真实宽度再落位
    if (!frame || frame.width <= 0) return
    if (!untracked(baseWidth)) baseWidth.set(frame.width)
    const scale = frame.width / untracked(baseWidth)
    if (animate && placed) {
      springTo(motion.translateX, frame.x)
      springTo(motion.scaleX, scale)
    } else {
      motion.translateX.set(frame.x)
      motion.scaleX.set(scale)
      motion.opacity.set(1)
    }
    placed = true
  }

  effect(() => {
    void props.value
    untracked(() => place(true))
  })

  // 单选组只走方向键（WAI-ARIA radio group 不含 Home / End）：原先在外面补 Home / End 只能改选中值，挪不动 RadioGroup 的漫游焦点，
  // 选中跑到末段、焦点环还留在原处（2026-11-27 真窗口复核），所以不再补。页签模式用 nsh/base Tabs，自带 Home / End
  const radios = new Map<T, ViewRef>()
  props.focusRef?.(() => radios.get(untracked(() => props.value))?.focus())
  // 选中块（弹簧滑动的那一层）与各项：单选 / 页签两种语义共用
  const thumb = () => (
      <View
        // 选中块靠与轨道的明度差区分，焦点内环由当前项负责。
        class="absolute left-0 bg-selection-raised origin-left"
        classList={TOUCH
          // scale-allow: iOS 分段选中块圆角 7（9 − 内缩 2）
          ? { 'top-0.5 bottom-0.5': true, 'rounded-md': size() === 'md', 'rounded-[7px]': size() === 'sm', 'rounded-sm': size() === 'xs' }
          // scale-allow: 分段内缩 3，与 --r-control-inner-* 同源（style.ts BASE.inset）
          : { 'top-[3px] bottom-[3px] rounded-(--r-control-inner-md)': size() === 'md', 'top-[3px] bottom-[3px] rounded-(--r-control-inner-sm)': size() === 'sm', 'top-0.5 bottom-0.5 rounded-(--r-control-inner-xs)': size() === 'xs' }}
        style={{ width: baseWidth(), pointerEvents: 'none', boxShadow: segmentedShadow(), ...motion.style }}
      />
  )
  const items = () => (
      <Each of={props.options} key={(option) => option.value}>
        {(option, index) => {
          const selected = () => props.value === option().value
          // 左侧短竖线：只在两个未选项之间；挨着选中项、自己或左邻被悬停时隐藏（按下前必先悬停）
          const separated = () =>
            index() > 0 && !selected() && props.options[index() - 1]?.value !== props.value && (props.disabled || (hovered() !== index() && hovered() !== index() - 1))
            // 项的内容：两种语义（单选 / 页签）共用
            const content = () => (
              <>
                <If when={separated()}>
                  <View class="absolute top-0 bottom-0 w-px justify-center" style={{ left: size() === 'xs' ? -1.5 : -2, pointerEvents: 'none' }}>
                    <View class="w-px bg-segmented-separator" classList={{ 'h-3.5': size() === 'md', 'h-3': size() === 'sm', 'h-2.5': size() === 'xs' }} />
                  </View>
                </If>
                <Text
                  class={`shrink min-w-0 truncate font-medium ${TRANSITION.color}`}
                  classList={{ [TEXT_SIZE.body]: size() === 'md', [TEXT_SIZE.small]: size() !== 'md', 'text-selection-foreground': selected(), 'text-muted-foreground': !selected(), 'group-hover:text-foreground group-active:text-foreground': !selected() && !props.disabled }}
                >
                  {option().label}
                </Text>
                <If when={option().count}>
                  {(count) => (
                    <Text class={`tabular-nums ${TRANSITION.color}`} classList={{ [TEXT_SIZE.small]: size() === 'md', [TEXT_SIZE.caption]: size() !== 'md', 'text-text-secondary': selected(), 'text-muted-foreground': !selected() }}>
                      {count()}
                    </Text>
                  )}
                </If>
              </>
            )
            return tabs ? (
            <Tab
              ref={(node) => {
                radios.set(option().value, node)
              }}
              testID={props.testID ? `${props.testID}-${option().value}` : undefined}
              selected={selected()}
              disabled={props.disabled}
              accessibilityLabel={option().count === undefined ? option().label : `${option().label} ${option().count}`}
              onPress={() => select(option().value)}
              onMouseEnter={() => { if (!props.disabled) hovered.set(index()) }}
              onMouseLeave={() => hovered.update((h) => (h === index() ? null : h))}
              onLayout={(e) => {
                frames.set(option().value, { x: e.bounds.origin.x, width: e.bounds.size.width })
                if (untracked(selected)) place(false)
              }}
              // 手机：铺满整条时各项平分多出来的宽（iOS 分段等宽）；页签语义的 Tab 不收 hitSlop，点击区靠轨道外的留白
              class={`group relative h-full ${TOUCH ? 'grow' : ''} shrink min-w-0 flex-row items-center justify-center ${props.disabled ? '' : 'disabled:opacity-40'} ${TRANSITION.color} ${FOCUS_RING_COMPACT} ${POINTER}`}
              classList={{ 'px-3 gap-1.5 rounded-(--r-control-inner-md)': size() === 'md', 'px-2.5 gap-1 rounded-(--r-control-inner-sm)': size() === 'sm', 'px-2 gap-1 rounded-(--r-control-inner-xs)': size() === 'xs', 'hover:bg-segmented-item-hover active:bg-segmented-item-pressed': !selected() && props.disabled !== true }}
            >
              {content()}
            </Tab>
            ) : (
            <Radio
              ref={(node) => {
                radios.set(option().value, node)
              }}
              testID={props.testID ? `${props.testID}-${option().value}` : undefined}
              checked={selected()}
              disabled={props.disabled}
              accessibilityLabel={option().count === undefined ? option().label : `${option().label} ${option().count}`}
              onChange={(e) => {
                if (e.checked) select(option().value)
              }}
              onMouseEnter={() => { if (!props.disabled) hovered.set(index()) }}
              onMouseLeave={() => hovered.update((h) => (h === index() ? null : h))}
              onLayout={(e) => {
                frames.set(option().value, { x: e.bounds.origin.x, width: e.bounds.size.width })
                if (untracked(selected)) place(false)
              }}
              // 手机：选项可见 28（轨道 32 内缩 2），上下各补 8 到 44 的点击区；铺满整条时各项平分多出来的宽（iOS 分段等宽）
              hitSlop={TOUCH ? { top: 8, bottom: 8 } : undefined}
              class={`group relative h-full ${TOUCH ? 'grow' : ''} shrink min-w-0 flex-row items-center justify-center ${props.disabled ? '' : 'disabled:opacity-40'} ${TRANSITION.color} ${FOCUS_RING_COMPACT} ${POINTER}`}
              classList={{ 'px-3 gap-1.5 rounded-(--r-control-inner-md)': size() === 'md', 'px-2.5 gap-1 rounded-(--r-control-inner-sm)': size() === 'sm', 'px-2 gap-1 rounded-(--r-control-inner-xs)': size() === 'xs', 'hover:bg-segmented-item-hover active:bg-segmented-item-pressed': !selected() && props.disabled !== true }}
            >
              {content()}
            </Radio>
            )
        }}
      </Each>
  )
  return (
    // 选值控件用单选组（nsh/base RadioGroup）：整组一个 Tab 停点，←→ 在项之间走并直接选中（整页键盘模型第一期）；
    // 切内容面板的页签用 Tabs，不用它
    // 整组禁用时整体 40%（轨道、选中块、文字一起淡；原先只淡文字，选中块仍是实白，2026-11-27 组件交互复评）；单项禁用仍各自 40%
    <View class="min-w-0 max-w-full flex-row" classList={{ 'opacity-40': props.disabled === true }}>
    {tabs ? (
    <Tabs
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      orientation="horizontal"
      class="min-w-0 max-w-full shrink flex-row bg-segmented-track"
      // 高与圆角由结构 token 决定（ADR 0015）；内层圆角 r-control-inner-* = 外圆角 − 轨道内缩，换圆角种子仍同心
      classList={track()}
    >
      {thumb()}
      {items()}
    </Tabs>
    ) : (
    <RadioGroup
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      class="min-w-0 max-w-full shrink flex-row bg-segmented-track"
      // 高与圆角由结构 token 决定（ADR 0015）；内层圆角 r-control-inner-* = 外圆角 − 轨道内缩，换圆角种子仍同心
      classList={track()}
    >
      {thumb()}
      {items()}
    </RadioGroup>
    )}
    </View>
  )
}
