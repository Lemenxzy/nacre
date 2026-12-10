import { context } from 'nsh'
import { conservativeTextWidth } from '../dropdownFit'

/** 格子里留给内容的宽（列宽减去格子左右内边距）：QueryTable 给每个格子的内容提供，自绘格里的文字据此判断放不放得下 */
export const CellRoom = context<(() => number | undefined) | undefined>(undefined)

/** 多行时每行按这个比例算：折行处留下的空白，估宽再保守也不能按满行算 */
const LINE_FILL = 0.85

/**
 * 在表格格子里时，判断一段文字一定放得下：放得下就不挂全文提示。一屏几百格，每格一个提示气泡是一帧里一大截（120fps 门槛）；
 * 提示只给会被截断的字（component-standard §6）。估宽用 dropdownFit 的保守口径（宽字形、大写与数字按宽算，宁可估宽多挂提示，不估窄漏挂）。
 * `reserved` 是同一格里文字之外占的宽：标签的内边距、色点，同格的复制钮、图标与间距，由调用方给。
 * 不在表格格子里一律返回 false（照旧挂提示）。要在组件创建时调用
 */
export function useCellFit(): (text: string, fontSize: number, lines?: number, reserved?: number) => boolean {
  const room = CellRoom()
  return (text, fontSize, lines = 1, reserved = 0) => {
    const width = room?.()
    if (width === undefined) return false
    const usable = width - reserved
    return usable > 0 && conservativeTextWidth(text, fontSize) <= usable * (lines === 1 ? 1 : lines * LINE_FILL)
  }
}
