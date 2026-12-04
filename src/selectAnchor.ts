/**
 * SelectMenu 和它里面的 SelectTrigger 共享开合状态，桌面还共享下拉对齐所需的两个尺寸：
 * - minWidth：触发器至少要多宽。触发器容得下最长的选项，浮层就总能与它同宽、左沿对齐，贴着窗口右缘也不会因为比触发器宽被挤着左移
 *   （原生弹出按钮同样按最长项定宽）；
 * - onWidth：触发器量到的真实宽度。浮层按它定宽，不按外面那层容器（容器可能被父布局拉宽）。
 * 组件只执行一次、触发器在 SelectMenu 的函数体里同步建出来，所以用一个建造期间有效的变量传，不走 context
 */
export type TriggerAnchor = {
  open: () => boolean
  minWidth?: () => number
  onWidth?: (width: number) => void
}

let pending: TriggerAnchor | undefined

/** SelectMenu 调：在 build 期间建出来的 SelectTrigger 都拿到这份约定 */
export function withTriggerAnchor<T>(anchor: TriggerAnchor, build: () => T): T {
  const previous = pending
  pending = anchor
  try {
    return build()
  } finally {
    pending = previous
  }
}

/** SelectTrigger 在函数体里调一次：不在 SelectMenu 里时是 undefined */
export function takeTriggerAnchor(): TriggerAnchor | undefined {
  return pending
}
