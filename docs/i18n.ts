import { uiLocale } from '../text'
import { pick } from './locale'

/**
 * 示例里的演示数据按画廊语言取：`tx('转派客诉', 'Reassign complaint', '苦情を転送')`（日文、繁体可省，缺省用英文、简体）。
 * 只在组件函数里调（JSX、事件、signal 初值），不要在模块顶层：顶层只求值一次，切语言不会变。
 * 展示代码里由 scripts/ui-docs.ts 换成当前语言的字面量，复制出去就是普通字符串
 */
export function tx(zh: string, en: string, ja?: string, hk?: string): string {
  return pick(uiLocale(), zh, en, ja, hk)
}
