import { context, token } from 'nsh'
import { menuItemHeight } from './controlMetrics'
import { controlBase } from './style'
import { TOUCH } from './textSize'

// 文字的起点包含浮层描边 1 和行外边距 4。只改变左侧，右侧的勾仍与触发器箭头同轴。
// 估宽缓存只记文字宽度，每次布局再取当前内边距，换主题时不必重扫所有选项。
export const fieldTextInset = () => Number(token('field-px-sm'))
// 行左距默认 8（px-2），跟着字段内边距相对本端默认值的差量走；触控默认字段内边距 10 时同样是 8
export function fieldMenu(inset = fieldTextInset) {
  const row = () => Math.max(0, 8 + inset() - controlBase('sm', TOUCH).field)
  return {
    row,
    search: () => row() + 4,
    extra: () => row() - 8,
  }
}

export const defaultFieldMenu = fieldMenu()
export const ComboFieldMenu = context(defaultFieldMenu)

// 列表视口 264，预留上下各 4。密度变化后能放下的行数不一定是八行。
export const menuOverflows = (count: number) => count * menuItemHeight() > 256
