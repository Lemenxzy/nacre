import { cleanup, effect, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'

/** 首帧挂几行（可视区的头两行），之后每帧再挂几行 */
const FIRST_ROWS = 2
const ROWS_PER_FRAME = 4

/**
 * 长列表分批挂载（120fps 门槛，ADR 0027 第 10 条，FINDINGS 124）：`Command` 不虚拟化，每行约 0.5ms，
 * 30 行一次挂上去那一帧要 25ms。返回「现在该挂几行」：首帧 2 行，之后每帧加 4 行，直到 `total`；
 * 总数变多时接着长。调用方按它截取要交给 `Command` 的项（已有搜索词时通常一次给全，过滤要看全部）
 */
export function batchedRows(total: Accessor<number>): Accessor<number> {
  const mounted = signal(FIRST_ROWS)
  let disposed = false
  let growing = false
  cleanup(() => {
    disposed = true
  })
  const grow = () => {
    if (growing) return
    growing = true
    const step = () => {
      if (disposed) return
      if (untracked(mounted) >= untracked(total)) {
        growing = false
        return
      }
      mounted.update((n) => n + ROWS_PER_FRAME)
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  effect(() => {
    if (total() > untracked(mounted)) untracked(grow)
  })
  return mounted
}
