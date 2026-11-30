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
