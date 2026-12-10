import { signal } from 'nsh'
import type { Signal } from 'nsh'

/** 调用方持有：切到详情再回来，当前行、勾选与滚动位置不丢 */
export type QueryTableState = { active: Signal<number | null>; selected: Signal<number[]>; topRow: Signal<number> }

export function createTableState(): QueryTableState {
  return { active: signal<number | null>(null), selected: signal<number[]>([]), topRow: signal(0) }
}
