import { Scroll, View, signal } from 'nsh'
import type { JSX, ScrollEvent, ScrollProps, ScrollRef, StyleProp, ViewStyle } from 'nsh'
import { scrollbarTheme } from './scrollbar'
import { FOCUS_RING_INSET } from './motion'

export type ScrollAreaProps = {
  /** 还能往哪一侧滚，那一侧的边缘淡出 24pt（coss ScrollArea 的 scrollFade）：用在弹层、对话框、定高列表里，提示「下面还有」；整页滚动不用 */
  fade?: boolean
  horizontal?: boolean
  /** false 隐藏覆盖式滚动条，仍可滚动。 */
  scrollbar?: boolean
  /** 读取原生滚动句柄，供定位、恢复位置或回到最新。 */
  scrollRef?: (node: ScrollRef) => void
  /** 两次滚动事件之间的最短毫秒数。 */
  scrollEventThrottle?: number
  /** 手机软键盘显示时如何处理内容上的轻点；handled 允许按钮等控件响应第一次轻点。 */
  keyboardShouldPersistTaps?: ScrollProps['keyboardShouldPersistTaps']
  class?: string
  classList?: ScrollProps['classList']
  style?: StyleProp<ViewStyle>
  /** 内容容器的 class（横向滚动时默认 flex-row） */
  contentClass?: string
  /**
   * 滚动区本身进 Tab 序列（内描焦点环）：里面只有文字、没有可聚焦的控件时打开，键盘才能进来滚动（WCAG 2.1.1）；
   * 里面有按钮、输入框时不用开，焦点进到控件上自然会滚到可见。开了要给 accessibilityLabel
   */
  focusable?: boolean
  /** 读屏名（focusable 时必填）：「客户备注」 */
  accessibilityLabel?: string
  testID?: string
  /** 滚动视口完成布局时报告其位置与尺寸。 */
  onLayout?: ScrollProps['onLayout']
  onScroll?: (e: ScrollEvent) => void
  children?: JSX.Element
}

const FADE = 24
// scale-allow: 渐隐遮罩的透明度，不是主题颜色
const CLEAR = 'rgba(0,0,0,0)'
const SOLID = '#000000' // scale-allow: 遮罩不透明端

/**
 * 滚动区：库的覆盖式滚动条 + 可选的边缘渐隐。NSH 的 Scroll 不报内容尺寸变化，视口与内容各自量（onLayout），
 * 滚动位置取 onScroll；内容不溢出时不加遮罩，滚到头的一侧不淡出。
 */
export function ScrollArea(props: ScrollAreaProps) {
  // fade 的值可变。只要调用方传了这个属性，保留同一个内容容器与子树。
  const measureFade = 'fade' in props
  const viewport = signal(0)
  const content = signal(0)
  const offset = signal(0)
  const along = (size: { width: number; height: number }) => (props.horizontal ? size.width : size.height)
  const mask = () => {
    if (!props.fade) return undefined
    const v = viewport()
    const c = content()
    if (v <= 0 || c <= v + 1) return undefined
    const start = offset() > 1
    const end = offset() + v < c - 1
    if (!start && !end) return undefined
    const edge = Math.min(50, (FADE / v) * 100)
    const dir = props.horizontal ? 'to right' : 'to bottom'
    const head = start ? `${CLEAR} 0%, ${SOLID} ${edge}%` : `${SOLID} 0%`
    const tail = end ? `${SOLID} ${100 - edge}%, ${CLEAR} 100%` : `${SOLID} 100%`
    return `linear-gradient(${dir}, ${head}, ${tail})`
  }
  return (
    <Scroll
      testID={props.testID}
      horizontal={props.horizontal}
      smoothWheel
      ref={(node) => props.scrollRef?.(node)}
      scrollbar={props.scrollbar === false ? false : scrollbarTheme()}
      scrollEventThrottle={props.scrollEventThrottle ?? (measureFade || props.onScroll ? 16 : undefined)}
      keyboardShouldPersistTaps={props.keyboardShouldPersistTaps}
      contentClass={measureFade ? undefined : props.contentClass ?? (props.horizontal ? 'flex-row' : undefined)}
      focusable={props.focusable}
      accessibilityLabel={props.accessibilityLabel}
      class={props.focusable ? `rounded-md ${FOCUS_RING_INSET} ${props.class ?? ''}` : props.class}
      classList={props.classList}
      style={props.fade ? [props.style, { maskImage: mask() }] : props.style}
      onLayout={measureFade ? (e) => {
        viewport.set(along(e.bounds.size))
        props.onLayout?.(e)
      } : props.onLayout}
      onScroll={measureFade ? (e) => {
        offset.set(props.horizontal ? e.offset.x : e.offset.y)
        content.set(along(e.contentSize))
        viewport.set(along(e.size))
        props.onScroll?.(e)
      } : props.onScroll}
    >
      <If when={measureFade} else={props.children}>
        <View class={props.contentClass ?? (props.horizontal ? 'flex-row' : undefined)} onLayout={(e) => content.set(along(e.bounds.size))}>
          {props.children}
        </View>
      </If>
    </Scroll>
  )
}
