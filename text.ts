// 库内固定文案：key 按组件归类（ui.<组件>.<含义>），自带四语默认值。
// 接入方用 setUiLocale 跟随自己的语言；要改个别文案再用 setUiText 覆盖。
import { signal } from 'nsh'
import { zhCN } from './locales/zh-CN'
import { zhHK } from './locales/zh-HK'
import { en } from './locales/en'
import { jaJP } from './locales/ja-JP'

export type UiTextKey = keyof typeof zhCN
export type UiTextArgs = Array<string | number> | Record<string, string | number>
export type UiLocale = 'zh-CN' | 'zh-HK' | 'en' | 'ja-JP'
type Resolver = (key: UiTextKey, args?: UiTextArgs) => string | undefined

const DICTS: Record<UiLocale, Record<UiTextKey, string>> = { 'zh-CN': zhCN, 'zh-HK': zhHK, en, 'ja-JP': jaJP }

const localeSource = signal<() => UiLocale>(() => 'zh-CN')
let resolver: Resolver | null = null

/** 库文案的语言，默认 zh-CN。传 signal / getter 时随它切换，传字符串则固定 */
export function setUiLocale(next: UiLocale | (() => UiLocale)): void {
  localeSource.set(typeof next === 'function' ? next : () => next)
}

export function uiLocale(): UiLocale {
  return localeSource()()
}

/** 应用覆盖：resolver 收到库 key，返回 undefined 的用当前语言的库内默认 */
export function setUiText(next: Resolver | null): void {
  resolver = next
}

/** 一段纯文字；空串、null、undefined、false 是空段，连接时跳过（0 不是空段） */
export type TextPart = string | number | null | undefined | false

/** 一句话，或要用分隔圆点连起来的几段（界面上由 SeparatedText 画圆点，纯文字场景用 joinText 连） */
export type PartedText = string | readonly TextPart[]

const LIST_SEPARATOR: Record<UiLocale, string> = { 'zh-CN': '，', 'zh-HK': '，', en: ', ', 'ja-JP': '、' }

/** 留下非空段，转成字符串 */
export function textParts(value: PartedText): string[] {
  if (typeof value === 'string') return value === '' ? [] : [value]
  return value.filter((part): part is string | number => part !== null && part !== undefined && part !== false && part !== '').map(String)
}

/**
 * 画不了圆点的地方（系统通知、托盘与原生菜单、窗口标题、悬停提示、读屏名、复制与导出的文字）把几段连成一句：
 * 按库文案的当前语言用逗号类标点（中文「，」、英文「, 」、日文「、」），空段跳过；传字符串原样返回
 */
export function joinText(value: PartedText, locale: UiLocale = uiLocale()): string {
  return textParts(value).join(LIST_SEPARATOR[locale])
}

export function uiText(key: UiTextKey, args?: UiTextArgs): string {
  const locale = uiLocale()
  const hit = resolver?.(key, args)
  if (hit !== undefined) return hit
  const template = DICTS[locale][key]
  if (!args) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = Array.isArray(args) ? args[Number(name)] : args[name]
    return value === undefined ? match : String(value)
  })
}
