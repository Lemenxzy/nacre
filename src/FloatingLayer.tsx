import { Overlay, createMotion, effect } from 'nsh'
import type { Align, Bounds, JSX, Point, ViewRef } from 'nsh'
import { MOTION, springMotion } from './motion'
import type { Leave } from './motion'
import type { PopoverPlacement } from './Popover'
import { FloatSurface } from './FloatSurface'
import { OVERLAY_CLASS, overlayStyle } from './surface'
import { SurfaceToneContext } from './cardSurface'

export type FloatingPosition =
  | { anchor: Bounds | Point | ViewRef; placement?: PopoverPlacement; align?: Align; offset?: number; margin?: number }
  | { left: number; bottom: number }

export type FloatingLayerProps = {
  /** 原生选区、点或视图锚点（自动避边），或距窗口左、下缘的停靠位置 */
  position: FloatingPosition
  /** glass 通知卡；panel 不透明的操作面板；compact 单个选区操作 */
  surface?: 'glass' | 'panel' | 'compact'
  /** 与 Presence 共用退场生命周期 */
  leave: Leave
  /** 只在传入时监听；来电卡不接管 Esc 或点外事件 */
  onCancel?: () => void
  onPressOutside?: (event: { pagePosition: Point }) => void
  accessibilityLabel?: string
  class?: string
  testID?: string
  children: JSX.Element
}

/** 无触发器的非模态浮层：不移动焦点。原生 Overlay 处理位置与事件命中，业务决定何时收起。 */
export function FloatingLayer(props: FloatingLayerProps) {
  const anchored = () => {
    const p = props.position
    return 'anchor' in p ? p : undefined
  }
  const dock = () => {
    const p = props.position
    return 'left' in p ? p : undefined
  }
  const compact = () => props.surface === 'compact'
  const panel = () => props.surface === 'panel'
  const enter = dock()
    ? springMotion({ opacity: [0, 1], scale: [0.94, 1], translateX: [-8, 0] })
    : compact() ? MOTION.fadeIn : MOTION.popIn
  const motion = createMotion({ enter })
  effect(() => {
    if (props.leave.leaving()) motion.play(compact() ? MOTION.fadeOut : MOTION.popOut).then(props.leave.done, props.leave.done)
  })
  return (
    <Overlay
      anchor={anchored()?.anchor}
      placement={anchored()?.placement}
      align={anchored()?.align}
      offset={anchored()?.offset}
      margin={anchored()?.margin}
      class={dock() ? 'absolute' : undefined}
      style={dock()}
      onCancel={props.onCancel}
      onPressOutside={props.onPressOutside}
    >
      {/* 面一律经 FloatSurface：glass 是它的默认面（FLOAT_CLASS + floatStyle）；compact、panel 用它的 shadow 变体（只给投影），
          面与圆角由这里给——compact 是小圆角的不透明 popover 底，panel 是对话框档的 OVERLAY_CLASS 与更远的投影 */}
      <FloatSurface
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
        variant={compact() || panel() ? 'shadow' : 'default'}
        class={`${compact() ? 'rounded-md bg-popover' : panel() ? OVERLAY_CLASS : ''} ${props.class ?? ''}`}
        style={{
          ...(panel() ? overlayStyle() : {}),
          ...motion.style,
          transformOrigin: dock() ? 'left bottom' : undefined,
          pointerEvents: props.leave.leaving() ? 'none' : undefined,
        }}
      >
        <SurfaceToneContext.Provider value="popover">{props.children}</SurfaceToneContext.Provider>
      </FloatSurface>
    </Overlay>
  )
}
