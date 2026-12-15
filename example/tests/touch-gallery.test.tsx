import { expect, open, test } from 'nsh/test'
import { EXAMPLE_CODE } from '../../docs/generated/examples'
import { PAGE_MARKDOWN } from '../../docs/generated/markdown'
import { examplesForDevice } from '../../docs/types'
import { pageAt } from '../gallery/touchCategories'
import { shotOf } from './shotOf'

test('手机首页看板能暂停、继续和循环，离开首页不再推进', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844, clock: {} })
  await app.waitFor('id:touch-dashboard >> text:289')
  await app.press('id:home-playback')
  await app.clock!.runFor(3000)
  expect(app.shows('id:touch-dashboard >> text:289')).toBe(true)
  await app.press('id:home-playback')
  await app.clock!.runFor(1440)
  expect(app.shows('id:touch-dashboard >> text:244')).toBe(true)
  await app.clock!.runFor(23 * 1400)
  expect(app.shows('id:touch-dashboard >> text:289')).toBe(true)
  await app.press('id:home-team')
  await app.waitFor('id:example-AvatarUsage')
  await app.clock!.runFor(3000)
  await app.back()
  expect(app.shows('id:touch-dashboard >> text:289')).toBe(true)
}, 30000)

test('手机主题实验室实时调整触控尺寸，复制主题与三个 TSX，退出还原', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844, clock: {} })
  await app.press('id:touch-lab')
  await app.waitFor('label:语言：简体中文 >> nth=1')
  const height = () => app.layout('label:语言：简体中文 >> nth=1')!.height
  const before = height()
  await app.drag('label:控件高度', { x: 80, y: 0 })
  await app.waitUntil(() => height() > before)
  await app.press('id:lab-copy-theme')
  await app.waitUntil(() => app.clipboard()?.includes('cssVars') === true)
  await app.clock!.runFor(4000)
  const tokens = JSON.parse(app.clipboard()!).cssVars.theme
  expect(tokens['control-h-sm']).toBe(height() + 'px')
  expect(tokens['r-pill']).toBe('9999px')
  expect(tokens['r-control-inner-sm']).toBe(parseInt(tokens['r-control-sm']) - 3 + 'px')
  for (const [key, fn] of [['select', 'InviteCard'], ['segmented', 'TrafficReport'], ['button', 'ReplyEditor']]) {
    await app.press('id:lab-sample-' + key)
    await app.press('id:lab-source')
    await app.press('id:lab-source-code-copy')
    await app.waitUntil(() => app.clipboard() === EXAMPLE_CODE[key + '/' + fn]!.trimEnd())
    await app.clock!.runFor(4000)
    await app.press('id:lab-source')
  }
  await app.press('id:lab-sample-select')
  expect(height()).toBeGreaterThan(before)
  await app.press('id:lab-reset')
  await app.waitUntil(() => height() === before)
  await app.drag('label:控件高度', { x: 80, y: 0 })
  await app.waitUntil(() => height() > before)
  await app.back()
  await app.press('id:touch-lab')
  await app.waitFor('label:语言：简体中文 >> nth=1')
  expect(height()).toBe(before)
}, 30000)

test('手机文档按示例名检索、切页保留操作结果，收藏后可从目录进入并取消', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844 })
  await app.press('id:touch-home-gallery')
  await app.type('id:touch-catalog-search', 'ButtonUsage')
  await app.press('id:touch-go-button')
  await app.press('id:example-ButtonUsage >> text:保存')
  await app.press('id:touch-save')
  await app.waitFor('label:取消收藏')
  await app.press('id:touch-doc-tab-usage')
  await app.waitFor('id:touch-import')
  await app.press('id:touch-doc-tab-api')
  await app.type('id:touch-api-search', 'onPress')
  await app.waitFor('id:prop-Button-onPress')
  expect(app.shows('id:prop-Button-variant')).toBe(false)
  await app.press('id:touch-doc-tab-examples')
  expect(app.shows('id:example-ButtonUsage >> text:1')).toBe(true)
  await app.press('id:touch-more')
  await app.press('id:touch-copy-ai')
  await app.waitUntil(() => app.clipboard() === PAGE_MARKDOWN.button)
  await app.back()
  expect(app.value('id:touch-catalog-search')).toBe('ButtonUsage')
  await app.press('id:touch-catalog-search-clear')
  await app.press('id:touch-favorites')
  await app.press('id:touch-go-button')
  await app.press('id:touch-save')
  await app.waitFor('label:收藏')
  await app.back()
  expect(app.shows('id:touch-go-button')).toBe(false)
})

test('手机布局 320pt 的分组、API 与主题样例在安全宽度内', async () => {
  const app = await open('../MobilePreview.tsx', { platform: 'macos', width: 320, height: 740, colorScheme: 'light' })
  await app.press('id:touch-lab')
  for (const key of ['select', 'segmented', 'button']) {
    await app.press('id:lab-sample-' + key)
    await shotOf(app, '.nsh/shots/touch-lab-320-' + key + '.png')
    const last = app.layout('id:lab-sample-button')!
    expect(last.x + last.width).toBeLessThanOrEqual(320)
  }
  await app.back()
  await app.press('id:touch-tab-docs')
  await app.press('id:touch-guide-quick-start')
  await app.waitFor('id:touch-guide-body')
  await shotOf(app, '.nsh/shots/touch-guide-320.png')
  await app.press('id:touch-catalog-back')
  await app.press('id:touch-tab-catalog')
  await app.type('id:touch-catalog-search', 'stat-card')
  await app.press('id:touch-go-stat-card')
  await app.waitFor('id:example-StatCardUsage')
  await shotOf(app, '.nsh/shots/touch-stat-320.png')
  await app.press('id:touch-doc-tab-api')
  await app.waitFor('id:touch-api')
  await shotOf(app, '.nsh/shots/touch-api-320.png')
  expect(app.layout('id:touch-api')!.width).toBeLessThanOrEqual(320)
}, 45000)

test('开了减少动态效果，手机首页看板静止、不给播放钮', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844, clock: {}, reducedMotion: true })
  await app.waitFor('id:touch-dashboard >> text:289')
  expect(app.shows('id:home-playback')).toBe(false)
  await app.clock!.runFor(5 * 1400)
  expect(app.shows('id:touch-dashboard >> text:289')).toBe(true)
})

for (const [link, target] of [
  ['touch-action', 'ListTouchActions'], ['touch-picker', 'ComboboxTouchLabels'],
  ['touch-cascader', 'CascaderTouchPicker'], ['touch-textarea', 'TextFieldTouchNote'],
] as const) test(`旧版手机画廊链接 ${link} 打开对应组件页，${target} 排在第一个示例`, async () => {
  const app = await open('./fixtures/touch-gallery-link.tsx', { platform: 'ios', width: 390, height: 844, host: { params: { page: link } } })
  await app.waitFor('id:example-' + target)
  const page = pageAt(link)!
  const others = examplesForDevice(page.doc as never, 'touch').map(ex => ex.fn).filter(fn => fn !== target)
  expect(others.length).toBeGreaterThan(0)
  for (const fn of others) expect(app.layout('id:example-' + target)!.y).toBeLessThan(app.layout('id:example-' + fn)!.y)
  await app.press('id:touch-catalog-back')
  await app.waitFor('id:touch-tab-catalog')
})
