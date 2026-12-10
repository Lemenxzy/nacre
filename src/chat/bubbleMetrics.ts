import { TOUCH } from '../textSize'

/** 气泡的左右内边距（库内部用，不对外导出）；名字、引用块与正文同一条左缘 */
export const BUBBLE_PX = TOUCH ? 'px-3.5' : 'px-3'

/** 头像与气泡的间距（gap-3）：组尾气泡的尾巴伸出 6，尾尖到头像还剩 6；头像浮在消息行按「头像宽 + 这段」留出的边距里 */
export const AVATAR_GAP = 12

/** 气泡最宽 520pt（约 38 个汉字、65 个拉丁字符一行，emil「正文不超过 65ch」）：宽窗口里不再按比例无限拉长（2026-12-09 用户定） */
export const BUBBLE_CAP = 520
