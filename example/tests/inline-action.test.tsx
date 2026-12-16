// covers: InlineAction, InlineLink
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
test('InlineLink：短地址与前文在同一段，仅链接带下划线', async () => {
  const app = await openPage('inline-action')
  await app.waitFor('id:example-InlineLinkUsage')
  expect(app.spanStyle('id:demo-link-paragraph >> text:example.com/help').underline).toBe(true)
  expect(app.spanStyle('id:demo-link-paragraph >> text:参阅').underline).toBe(false)
  expect(app.texts()).toContain('参阅：example.com/help')
})
test('InlineAction 保留分段内容、按钮语义、禁用与键盘激活', async () => {
  const app = await openPage('inline-action')
  await app.waitFor('id:inline-action')
  expect(app.accessibility('id:inline-action')?.role).toBe('button')
  expect(app.accessibility('id:inline-action')?.label).toBe('打开工单')
  expect(app.accessibility('id:inline-disabled')?.disabled).toBe(true)
  for (const appearance of ['light', 'dark'] as const) {
    await app.setColorScheme(appearance)
    const opacity = app.viewStyle('id:inline-disabled')!.effectiveOpacity
    expect(Math.abs(opacity - 0.4)).toBeLessThan(0.005)
    expect(app.viewStyle('id:inline-action')!.effectiveOpacity).toBe(1)
  }
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.texts()).toContain('count=1')
  await app.keyboard.press('space')
  expect(app.texts()).toContain('count=2')
})

test('InlineAction 默认内边距向外挂：文字与同一列的其他文字左缘对齐', async () => {
  const app = await openPage('inline-action')
  await app.waitFor('id:inline-action')
  const count = app.layout('id:inline-count')!
  expect(app.layout('id:inline-action >> text:已创建工单 C20261125')!.x).toBe(count.x)
  expect(app.layout('id:inline-disabled >> text:不可用')!.x).toBe(count.x)
})

