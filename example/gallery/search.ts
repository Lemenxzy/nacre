import { examplesForDevice, type PreviewDevice } from '../../docs/types'
import { canonicalPageKey } from '../../docs/page-aliases'
import { g, pageLabel } from './lang'
import type { GalleryPage } from './pages'

/** 侧栏和画廊共用检索顺序，优先匹配导出名，其次是页标题和示例。 */
export function matchingPages(pages: readonly GalleryPage[], query: string, device: PreviewDevice = 'desktop') {
  const q = query.trim().toLowerCase()
  if (!q) return pages
  const terms = q.split(/\s+/)
  const includes = (text: string) => terms.every((word) => text.toLowerCase().includes(word))
  const exact = pages.filter((p) => p.key === canonicalPageKey(q) || p.components.some((c) => c.toLowerCase() === q))
  if (exact.length) return exact
  const names = pages.filter((p) => includes([p.key, p.label, pageLabel(p.key, p.label), p.doc?.en?.title, ...p.components].join(' ')))
  if (names.length) return names
  return pages.filter((p) => {
    const doc = p.doc
    const examples = doc?.kind === 'component' ? examplesForDevice(doc, device).map((ex) =>
      [ex.fn, ex.title, doc.en?.examples[ex.fn]?.title].join(' ')) : []
    return includes([p.group, g(p.group), p.label, p.summary, doc?.en?.summary, ...examples].join(' '))
  })
}
