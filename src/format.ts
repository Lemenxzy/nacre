/** 空值占位：缺值一律显示两个连字符「--」，配淡色（text-tertiary）、常规字重，读屏读「暂无数据」（ADR 0068，对齐 whale-console） */
export const EMPTY_VALUE = '--'

/** 千分位，不带单位 */
export function formatCount(n: number): string {
  const sign = n < 0 ? '-' : ''
  const [int, frac] = String(Math.abs(n)).split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return sign + grouped + (frac ? `.${frac}` : '')
}

/** 计数角标：超过 99 写 99+ */
export function formatBadge(count: number): string {
  return count > 99 ? '99+' : String(count)
}

/** 与原生 Input.maxLength 一致，按 Unicode 码点计数。 */
export const charLength = (value: string): number => Array.from(value).length

/** 截取完整码点，适用于表单初始值和来自服务端的文本。 */
export const truncateChars = (value: string, max: number): string => Array.from(value).slice(0, max).join('')
