import { context, signal } from 'nsh'
import type { Bounds, JSX } from 'nsh'
import { slot } from './slot'

/**
 * 行尾槽位：触控端 SectionHeader 的操作区、RetryRow 的「重试」。槽位里贴着右缘的无底控件（ghost / subtle 按钮、ghost 图标钮）
 * 静止时用户看到的右边是文字或图标，透明的右内边距会让它比内容右缘缩进一截：控件读这个槽位，把右内边距用负外边距挂出去，
 * 点击区和按下底色都保留（按下底色伸进卡片内边距区）。
 *
 * 哪个控件贴边按布局判断：槽位容器量自己的宽，控件量自己在容器里的右缘，右缘到容器宽的那一个才挂；并排几个时其余照常，
 * 行尾是 SelectTrigger、Tag 或别的节点时前面的按钮也不挂。控件要是槽位容器的直接子节点（中间隔一层 View 时量不准，不挂）。
 * 槽位只包行尾操作那一层（slotIn）；弹层的根（TouchSheetFrame、Popover）把槽位重置成空，弹层里的按钮不受影响。桌面不提供槽位。
 */
export type EdgeSlot = {
  /** 槽位容器的宽（容器 onLayout 报），没量到时为 0 */
  width: () => number
  /** 槽位容器的 onLayout */
  measure: (bounds: Bounds) => void
}

export const EdgeSlotContext = context<EdgeSlot | undefined>(undefined)

export function createEdgeSlot(): EdgeSlot {
  const width = signal(0)
  return { width, measure: (b) => width.set(b.size.width) }
}

/**
 * 在槽位里建插槽：只有 read 读出的内容（行尾操作）看得到这个槽位，同一组件的其它插槽（标题、说明）看不到。
 * 插槽的子组件在插槽建立处读上下文，所以要在 Provider 里建；返回值和 slot() 一样是取到底的值。
 */
export function slotIn(edge: EdgeSlot | undefined, read: () => unknown): () => unknown {
  if (!edge) return slot(read)
  return EdgeSlotContext.Provider({
    value: edge,
    get children() {
      return slot(read) as unknown as JSX.Element
    },
  }) as unknown as () => unknown
}

/** 控件侧：读所在槽位。style(inset) 返回挂出去的外边距（不在槽位里、或不贴右缘时为空），onLayout 接控件根节点的 onLayout */
export function useEdgeHang(): { style: (inset: number) => { marginRight?: number }; onLayout?: (bounds: Bounds) => void } {
  const edge = EdgeSlotContext()
  if (!edge) return { style: () => ({}) }
  const right = signal(-1)
  // 挂出去之后控件右缘比容器宽多出 inset（容器按内容收窄），所以判断用 ≥：挂前挂后结论一致，不来回跳
  const atEdge = () => edge.width() > 0 && right() >= edge.width() - 0.5
  return {
    style: (inset) => (atEdge() && inset > 0 ? { marginRight: -inset } : {}),
    onLayout: (b) => right.set(b.origin.x + b.size.width),
  }
}
