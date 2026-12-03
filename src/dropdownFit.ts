import { signal, untracked, windowSize } from 'nsh'
import type { ViewRef } from 'nsh'

/** 浮层离窗口左右边至少留的距离 */
const EDGE = 8
/** 收窄的下限：再窄选项就读不出来了，这时改成右沿对齐 */
const MIN_USABLE = 120

export type DropdownPlacement = { width: number; align: 'start' | 'end' }

/**
 * 浮层放哪、多宽（纯函数，example/tests/dropdown-fit.test.tsx 守着）。浮层的一条竖边永远贴着触发器的同一条竖边，不出现「两边都不齐」：
 * 1. 左沿对齐、要多宽给多宽；
 * 2. 右边放不下：仍左沿对齐，收窄到放得下（选项截断，悬停看全文），不窄于触发器；
 * 3. 收到 MIN_USABLE 还放不下（触发器又窄又贴着窗口右缘）：改成右沿对齐，往左展开，宽度同样不超过左边放得下的。
 * `left` / `right` 是触发器左右沿在窗口里的位置，没量到时传 undefined，按 1 处理
 */
export function placeDropdown(input: { desired: number; anchor: number; left?: number; right?: number; window: number }): DropdownPlacement {
  const { desired, anchor } = input
  const wanted = Math.max(anchor, desired)
  if (input.left === undefined || input.right === undefined) return { width: wanted, align: 'start' }
  const roomRight = input.window - input.left - EDGE
  const start = Math.max(anchor, Math.min(wanted, roomRight))
  if (start >= Math.min(wanted, MIN_USABLE)) return { width: start, align: 'start' }
  const roomLeft = input.right - EDGE
  return { width: Math.max(anchor, Math.min(wanted, roomLeft)), align: 'end' }
}

/**
 * 下拉对齐铁规的最后一道保证，所有「触发器 + 展开的列表」共用（规则见 placeDropdown）：不让定位逻辑把浮层推到两边都不齐的位置。
 *
 * 用法：`ref` 交给和触发器左右沿对齐的那层 View；打开前 `await measure()`；浮层的宽和 `align` 用 `place(想要的宽, 触发器宽)`。
 */
export function createDropdownFit() {
  const edges = signal<{ left: number; right: number } | undefined>(undefined)
  let node: ViewRef | undefined
  return {
    ref: (next: ViewRef) => {
      node = next
    },
    /** 打开前量一次（触发器会随滚动、窗口缩放移动，所以每次打开都量） */
    measure: async (): Promise<void> => {
      const measured = await node?.measure().catch(() => null)
      edges.set(measured ? { left: measured.pagePosition.x, right: measured.pagePosition.x + measured.bounds.size.width } : undefined)
    },
    place: (desired: number, anchor: number): DropdownPlacement =>
      placeDropdown({ desired, anchor, left: edges()?.left, right: edges()?.right, window: untracked(windowSize).width }),
  }
}
