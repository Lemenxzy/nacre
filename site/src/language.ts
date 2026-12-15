import type { DocLocale } from '../../docs/locale'
import data from './content/docs/_locales.json' with { type: 'json' }

const paths = { 'zh-CN': 'zh-cn', 'zh-HK': 'zh-hk', en: 'en', 'ja-JP': 'ja' }
const groupLabels: Record<string, string[]> = data.groupLabels
export const defaultLocale = data.defaultLocale as DocLocale
export const languages = data.locales.map(({ lang, label, en }) => ({
  lang: lang as DocLocale, path: paths[lang as DocLocale], label, en,
}))

/** Like the native gallery, use the selected locale for controls and examples, and the matching source for prose. */
export function language(value: string) {
  const { lang, en, path } = languages.find(item => item.lang === value) ?? languages.find(item => item.lang === defaultLocale)!
  const prefix = path + '/'
  const t = (zh: string, english: string, ja: string, hk: string) =>
    ({ 'zh-CN': zh, en: english, 'ja-JP': ja, 'zh-HK': hk })[lang]
  const url = (path = '') => '/' + prefix + (path ? path + '/' : '')
  const groupName = (group: string, english: string) => {
    const labels = groupLabels[group]
    return labels ? t(group, english, labels[1]!, labels[2]!) : group
  }
  return { lang, prefix, url, t, groupName, en, specimen: lang === 'zh-CN' ? 'zh' : path }
}
