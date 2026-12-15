import { token } from 'nsh'
import type { Tokens } from 'nsh'
import tailwind from '../../tailwind.json'
import { TOUCH_PAGE_TOKENS } from '../style'
import { TOUCH } from '../textSize'

type PageKey = keyof typeof TOUCH_PAGE_TOKENS

export function touchPageOverride(key: PageKey) {
  const value = TOUCH ? token(key as keyof Tokens) : undefined
  return typeof value === 'number' ? Math.max(0, value) : undefined
}

export function touchPageValue(key: PageKey, fallback?: number) {
  return touchPageOverride(key) ?? fallback ?? parseInt(TOUCH_PAGE_TOKENS[key])
}

// 旧主题的普通行、玻璃面板和 Tab 保持各自的按压底色。
export const touchPressOverlay = () => touchPageOverride('m-press-overlay') === 1

export function touchCardPadding() {
  const padding = touchPageOverride('m-card-inset')
  return padding === undefined ? {} : { padding }
}

export const touchContentInset = (plain = false) =>
  (plain ? 0 : touchPageValue('m-page-inset')) + touchPageValue('m-card-inset')

// 只把有明确文字角色的地方接入，固定高度的控件、代码、图表轴和聊天正文沿用自己的字阶。
const roles = {
  page: ['m-page', 600],
  section: ['m-heading', 600],
  navigation: ['m-title', 600],
  row: ['m-row', 500],
  body: ['m-row', 400],
  supporting: ['m-supporting', 400],
  group: ['m-supporting', 500],
  caption: ['m-caption', 400],
  metric: ['m-large', 600],
} as const

/** 不设置 m-text-size 时保留组件的原有文字样式。 */
export function touchTextStyle(role: keyof typeof roles) {
  const base = touchPageOverride('m-text-size')
  if (!base) return undefined
  const [size, fontWeight] = roles[role]
  const [points, leading] = tailwind.fontSize[size] as [number, number]
  const font = Math.max(12, points + base - tailwind.fontSize['m-body'][0]!)
  return { fontSize: font, lineHeight: Math.round(font * leading), fontWeight }
}
