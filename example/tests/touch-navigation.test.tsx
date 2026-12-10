// covers: TouchAction, TouchNavigationBar, TouchTabBar
import { expect, open, test } from 'nsh/test'
import { shotOf } from './shotOf'

test('手机导航文档只列一次，底部选择同步更新顶部标题', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844, colorScheme: 'light' })
  await app.press('id:touch-category-navigation')
  expect(app.count('id:touch-go-touch-navigation')).toBe(1)
  await app.press('id:touch-go-touch-navigation')
  await app.waitFor('id:example-TouchNavigationUsage')
  await app.press('id:touch-example-me')
  expect(app.accessibility('id:touch-example-me')?.selected).toBe(true)
  expect(app.shows('id:touch-example-title >> text:我的')).toBe(true)
})

for (const platform of ['ios', 'android'] as const) {
  test(`手机画廊 ${platform} 选择、取消、触控操作和切页保留草稿`, async () => {
    const app = await open('../App.tsx', { platform, width: 390, height: 844, colorScheme: 'light' })
    await app.waitFor('id:touch-gallery')
    await app.press('id:touch-tab-settings')
    expect(app.layout('id:touch-edit')!.width).toBeGreaterThanOrEqual(48)
    expect(app.layout('id:touch-edit')!.height).toBeGreaterThanOrEqual(48)
    await app.press('id:touch-status')
    await app.press('id:touch-picker-option-break')
    await app.waitFor('id:touch-picker', { state: 'gone' })
    expect(app.texts()).toContain('休息')
    await app.press('id:touch-status')
    await app.press('id:touch-picker-cancel')
    await app.press('id:touch-edit')
    await app.type('id:touch-note', '回访')
    await app.press('id:touch-tab-controls')
    await app.press('id:touch-tab-form')
    expect(app.accessibility('id:touch-tab-form')?.selected).toBe(true)
    expect(app.texts()).toContain('2/120')
  })
}

test('手机布局在窄屏的浅深外观保留底部导航和可操作的选择面板', async () => {
  const app = await open('../MobilePreview.tsx', { platform: 'macos', width: 390, height: 844, colorScheme: 'light' })
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.waitFor('id:touch-tab-controls')
    await app.press('id:touch-tab-controls')
    await shotOf(app, `.nsh/shots/touch-gallery-${scheme}.png`)
    await app.press('id:touch-category-input')
    await app.waitFor('id:touch-category-page-input')
    await shotOf(app, `.nsh/shots/touch-category-input-${scheme}.png`)
    await app.press('id:touch-catalog-back')
    await app.press('id:catalog-demo-tags')
    await app.waitFor('id:catalog-label-sheet-option-new')
    await shotOf(app, `.nsh/shots/touch-label-sheet-${scheme}.png`)
    await app.press('id:catalog-label-sheet-cancel')
    await app.press('id:touch-tab-settings')
    await app.press('id:touch-status')
    await app.waitFor('id:touch-picker-option-online')
    await shotOf(app, `.nsh/shots/touch-picker-${scheme}.png`)
    await app.press('id:touch-picker-cancel')
    await app.waitFor('id:touch-picker', { state: 'gone' })
  }
})

test('手机目录是一列分组行，窄屏不换列，开关和说明各自对齐，滚动时保留组件名', async () => {
  const app = await open('../MobilePreview.tsx', { platform: 'macos', width: 390, height: 844, colorScheme: 'light' })
  const first = 'id:touch-category-input'
  const next = 'id:touch-category-actions'
  await app.waitFor(first)
  // iOS 设置页式的分组列表：分类竖排、同一左缘、整行至少 48 高，行宽是屏宽减两侧 16
  const input = app.layout(first)!
  expect(app.layout(next)!.x).toBe(input.x)
  expect(app.layout(next)!.y).toBeGreaterThanOrEqual(input.y + input.height)
  expect(input.height).toBeGreaterThanOrEqual(48)
  expect(input.width).toBe(390 - 32)

  await app.setViewport(320, 740)
  await app.waitUntil(() => app.layout(first)!.width === 320 - 32)
  expect(app.layout(first)!.x).toBe(app.layout(next)!.x)
  await app.type('id:touch-catalog-search', 'Switch')
  await app.press('id:touch-go-switch')
  const header = 'id:touch-detail-nav >> text:开关'
  await app.waitFor(header)
  const title = app.layout(header)!
  const bar = app.layout('id:touch-detail-nav')!
  expect(Math.abs(title.x + title.width / 2 - bar.x - bar.width / 2)).toBeLessThanOrEqual(1)
  await app.scroll('id:touch-detail-switch', 500)
  expect(app.layout(header)!.y).toBe(title.y)
  const settings = 'id:example-SwitchSettings >> '
  const label = app.layout(settings + 'text:免打扰')!
  const hint = app.layout(settings + 'text:开启后新消息不弹通知，仍计入未读')!
  const quiet = app.layout(settings + 'label:免打扰')!
  const badge = app.layout(settings + 'label:Dock 角标')!
  expect(hint.x).toBe(label.x)
  expect(hint.y).toBeGreaterThanOrEqual(label.y + label.height)
  expect(quiet.x + quiet.width).toBe(badge.x + badge.width)
  expect(hint.x + hint.width).toBeLessThanOrEqual(quiet.x)
  expect(quiet.height).toBeGreaterThanOrEqual(44)
  await shotOf(app, '.nsh/shots/touch-settings-320-light.png')
  await app.setColorScheme('dark')
  await shotOf(app, '.nsh/shots/touch-settings-320-dark.png')
})

for (const platform of ['ios', 'android', 'macos'] as const) {
  test(`手机目录 ${platform} 能搜索、操作真实示例、返回并保留搜索结果`, async () => {
    const entry = platform === 'macos' ? '../MobilePreview.tsx' : '../App.tsx'
    const app = await open(entry, { platform, width: 390, height: 844, colorScheme: 'light' })
    expect(app.layout('id:touch-category-input')!.height).toBeGreaterThanOrEqual(48)
    await app.press('id:touch-category-input')
    expect(app.shows('text:文本输入')).toBe(true)
    expect(app.shows('id:touch-go-touch-picker')).toBe(true)
    await app.press('id:touch-go-text-field')
    await app.waitFor('id:touch-detail-text-field')
    await app.back()
    await app.waitFor('id:touch-category-page-input')
    await app.back()
    await app.waitFor('id:touch-catalog-search')
    await app.press('id:catalog-demo-button')
    expect(app.shows('id:catalog-demo-button >> text:已收藏')).toBe(true)
    expect(app.layout('id:catalog-demo-button')!.height).toBe(44)
    expect(app.layout('id:catalog-demo-switch')!.height).toBeGreaterThanOrEqual(44)
    // 框可见 36，含 1pt 聚焦描边位，输入区 34
    expect(app.layout('id:touch-catalog-search')!.height).toBeGreaterThanOrEqual(34)
    await app.press('id:catalog-demo-tags')
    await app.press('id:catalog-label-sheet-option-follow')
    await app.press('id:catalog-label-sheet-cancel')
    expect(app.shows('id:catalog-selected-tags >> text:待回访')).toBe(false)
    await app.press('id:catalog-demo-tags')
    await app.press('id:catalog-label-sheet-option-follow')
    expect(app.shows('id:catalog-label-sheet-apply >> text:确认选择（2）')).toBe(true)
    await app.press('id:catalog-label-sheet-apply')
    expect(app.shows('id:catalog-selected-tags >> text:待回访')).toBe(true)
    await app.type('id:touch-catalog-search', 'Button')
    await app.press('id:touch-go-button')
    expect(app.shows('id:example-ButtonSizes >> text:md 44')).toBe(true)
    await app.press('id:example-ButtonUsage >> text:保存')
    expect(app.shows('id:example-ButtonUsage >> text:1')).toBe(true)
    if (platform === 'macos') await shotOf(app, '.nsh/shots/touch-catalog-button.png')
    await app.press('id:example-ButtonUsage-tab')
    await app.waitFor('id:example-ButtonUsage-code')
    expect(app.shows('id:example-ButtonUsage >> text:保存')).toBe(false)
    expect(app.accessibility('id:example-ButtonUsage')!.children.some((node) => node.role === 'button' && node.name === '保存')).toBe(false)
    expect(app.layout('id:example-ButtonUsage-code-copy')!.height).toBeGreaterThanOrEqual(44)
    await app.press('id:example-ButtonUsage-tab')
    await app.waitFor('id:example-ButtonUsage-code', { state: 'gone' })
    expect(app.shows('id:example-ButtonUsage >> text:1')).toBe(true)
    await app.press('id:example-ButtonUsage >> text:保存')
    expect(app.shows('id:example-ButtonUsage >> text:2')).toBe(true)
    await app.back()
    await app.waitFor('id:touch-catalog-search')
    expect(app.value('id:touch-catalog-search')).toBe('Button')
    await app.press('id:touch-catalog-search-clear')
    expect(app.shows('id:catalog-selected-tags >> text:待回访')).toBe(true)
    expect(app.shows('id:catalog-demo-button >> text:已收藏')).toBe(true)
    await app.type('id:touch-catalog-search', 'TouchComboboxSheet')
    await app.press('id:touch-go-touch-picker')
    await app.press('id:demo-touch-tags')
    expect(app.accessibility('id:demo-touch-options-option-new')?.role).toBe('checkbox')
    await app.press('id:demo-touch-options-option-new')
    await app.press('id:demo-touch-options-apply')
    await app.waitFor('id:demo-touch-options', { state: 'gone' })
    expect(app.shows('id:demo-touch-tags >> text:新客户')).toBe(true)
    await app.press('id:touch-catalog-back')
    await app.press('id:touch-catalog-search-clear')
    await app.type('id:touch-catalog-search', '选择 Select')
    await app.press('id:touch-go-select')
    await app.press('id:example-SelectUsage >> text:简体中文')
    await app.waitFor('id:demo-select-lang-list-cancel')
    await app.press('id:demo-select-lang-list-option-en')
    await app.waitFor('id:example-SelectUsage >> text:English')
    await app.press('id:touch-catalog-back')
    await app.press('id:touch-catalog-search-clear')
    await app.type('id:touch-catalog-search', 'xyz-no-match')
    await app.waitFor('text:没有匹配的组件')
  }, 45000)
}
