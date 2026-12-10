import type { JSX } from 'nsh'
import type { FilterOption } from './options'

export type FilterType = 'text' | 'int' | 'select' | 'multi' | 'tree' | 'dateRange' | 'dateTimeRange' | 'intRange'

/**
 * 换掉的编辑器拿到的东西。声明了 `surface: 'menu'` 的（一列可选的行）还拿到芯片量好的 `width`（编辑器宽，浮层外宽 − 描边 2，右边放不下时已按 dropdownFit 定过），
 * 交给 Combobox 的 `minWidth`；选项从菜单左边排（不为对齐芯片里的值加缩进）。不在芯片里（选择器第二步）时不给
 */
export type FilterRenderProps = { field: FilterField; value: string; setValue: (value: string | undefined) => void; close: () => void; width?: number }
export type FilterRender = (props: FilterRenderProps) => JSX.Element

export type FilterField = {
  key: string
  label: string
  type: FilterType
  options?: FilterOption[]
  placeholder?: string
  /** 多选 / 树弹层里搜索框的占位，默认 uiText(ui.select.search_placeholder)；换掉的编辑器自己画搜索行时也写在这里，芯片按它给提示留宽 */
  searchPlaceholder?: string
  /**
   * 菜单里出不出搜索行：不给时同内置单选 / 多选（多于 10 项才出）。换掉的菜单编辑器固定出搜索行（Combobox `searchable`）时给 true，
   * 芯片定宽时要放得下搜索提示（英文提示比短选项宽）
   */
  searchable?: boolean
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
  /** 换掉的编辑器是一列可选的行（搜索选人、分类、号码多选）时给 `menu`：浮层走菜单面，并按下拉对齐铁规定宽与位置（render 拿到 width）；默认 card */
  surface?: 'menu' | 'card'
  /** 换掉的菜单编辑器想要的宽（不含描边，带头像的宽行 360）；不给时同内置单选 / 多选：按触发器外宽与最长选项读得全取大（没有固定下限）。给了时右边放不下不收窄（宽行由调用方画、量不到），改成右沿对齐；不给时按字段的 options 收窄到最长选项读得全 */
  menuWidth?: number
  /** 换掉的菜单编辑器每行行首附加的宽（含间距；按层级缩进的分类：16 × 层数），与交给 Combobox 的 `leadingWidth` 同一个函数：浮层定宽与收窄下限按「文字 + 这一行的行首」算，深层的长分类不被截断 */
  leadingWidth?: (value: string) => number
  /** chip 上的值怎么写，默认按类型 */
  summary?: (value: string) => string
  /** 悬停 chip 值时的说明（「名字 · 客户号」）；不给时只在值被截断时给全文 */
  hint?: (value: string) => string | undefined
}

export type FilterValues = Record<string, string>
