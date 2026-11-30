import type { JSX } from 'nsh'
import type { FilterOption } from './options'

export type FilterType = 'text' | 'int' | 'select' | 'multi' | 'tree' | 'dateRange' | 'dateTimeRange' | 'intRange'

export type FilterRenderProps = { field: FilterField; value: string; setValue: (value: string | undefined) => void; close: () => void }
export type FilterRender = (props: FilterRenderProps) => JSX.Element

export type FilterField = {
  key: string
  label: string
  type: FilterType
  options?: FilterOption[]
  placeholder?: string
  /** 多选 / 树弹层里搜索框的占位，默认 uiText(ui.select.search_placeholder) */
  searchPlaceholder?: string
  /** 必填：chip 上没有清除 */
  required?: boolean
  /** 收起成一行时优先留在可见行（与有值的项同级） */
  pinned?: boolean
  /** 多选 / 树最多选几项，默认 50（网页版单个筛选条件上限）；0 不限 */
  maxSelected?: number
  /** 只读：不能打开也不能清除 */
  disabled?: boolean
  /** text / int 默认并进关键词框；true 时单独成 chip */
  chip?: boolean
  /** 换掉默认编辑器 */
  render?: FilterRender
  /** 换掉的编辑器是一列可选的行（搜索选人）时给 `menu`：浮层走菜单面；默认 card */
  surface?: 'menu' | 'card'
  /** chip 上的值怎么写，默认按类型 */
  summary?: (value: string) => string
  /** 悬停 chip 值时的说明（「名字 · 客户号」）；不给时只在值被截断时给全文 */
  hint?: (value: string) => string | undefined
}

export type FilterValues = Record<string, string>
