// 长文案：英文与日文下逐页打开，每页都有译文（不出「未翻译」提示），示例框不比正文列宽（长文案不把示例撑出列）
import { expect, test } from 'nsh/test'
import { DOCS } from '../../docs/pages/index'
import { openPage } from './gallery'

const KEYS = Object.values(DOCS).filter((d) => d?.kind === 'component').map((d) => d!.key)

test('总览切换语言后，基础按钮与刷新结果使用当前语言', async () => {
  const app = await openPage('overview')
  await app.press('id:gallery-topbar >> label:语言：简体中文')
  await app.press('text:English')
  await app.waitFor('text:Appearance')
  expect(app.shows('id:btn-primary >> text:Primary')).toBe(true)
  await app.press('id:overview-refresh')
  await app.waitFor('text:Up to date. No new chats.')
})

for (const [lang, label] of [['en', 'English'], ['ja-JP', '日本語']] as const) {
  test(`多语言长文案（${lang}）：每页有译文，示例不横向溢出`, async () => {
    const app = await openPage('button', { width: 1100 })
    await app.press('id:gallery-topbar >> label:语言：简体中文')
    await app.press(`text:${label}`)
    await app.waitFor('text:Triggers an action. One or two primary buttons per screen, for the view’s main submission; everything else is secondary, outline or ghost.')
    const wide: string[] = []
    for (const key of KEYS) {
      await app.press(`id:gallery-go-${key}`)
      await app.waitFor(`id:gallery-page-${key}`)
      expect(app.shows('id:doc-untranslated')).toBe(false)
      const column = app.layout(`id:gallery-page-${key}`)!
      for (const ex of [DOCS[key]!.kind === 'component' ? (DOCS[key] as { usage?: { fn: string } }).usage?.fn : undefined, ...((DOCS[key] as { examples?: { fn: string }[] }).examples ?? []).map((e) => e.fn)]) {
        if (!ex) continue
        const box = app.layout(`id:example-${ex}`)
        if (box && box.x + box.width > column.x + column.width + 1) wide.push(`${key}/${ex} ${Math.round(box.x + box.width - column.x - column.width)}pt`)
      }
    }
    expect(wide).toEqual([])
  }, 240000)
}
