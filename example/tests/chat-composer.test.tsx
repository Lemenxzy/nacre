// covers: ChatComposerFrame
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('聊天目录的两个输入组件共用一个入口，可以按任一导出名查找', async () => {
  const app = await openPage('overview')
  for (const name of ['ChatComposerFrame', 'ComposerFrame']) {
    await app.type('id:gallery-nav-search', name)
    expect(app.count('id:gallery-go-composer')).toBe(1)
    expect(app.count('id:gallery-go-chat-composer')).toBe(0)
    await app.press('id:gallery-go-composer')
    await app.waitFor('id:example-ChatComposerUsage')
    expect(app.shows('id:example-ComposerUsage')).toBe(true)
    await app.press('id:gallery-nav-search-clear')
  }
})

test('ChatComposerFrame：按钮和键盘都能发送，收起与展开保留草稿', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer')
  expect(app.texts()).toContain('回复 陈智源:')
  expect(app.enabled('id:demo-composer-send')).toBe(false)
  await app.type('id:demo-composer-input', '好的')
  expect(app.enabled('id:demo-composer-send')).toBe(true)
  await app.press('id:demo-composer-send')
  await app.waitUntil(() => app.enabled('id:demo-composer-send') === false)
  expect(app.value('id:demo-composer-input')).toBe('')
  await app.press('label:引用上一条消息')
  await app.type('id:demo-composer-input', '再回复')
  await app.submit('id:demo-composer-input')
  await app.waitUntil(() => app.value('id:demo-composer-input') === '')
  expect(app.shows('text:回复 陈智源:')).toBe(false)

  const row = 'id:demo-composer-collapsed'
  const editor = 'id:demo-composer-compact-input'
  const collapsedHeight = app.layout(row)!.height
  expect(collapsedHeight).toBeLessThan(app.layout('id:demo-composer')!.height)
  await app.type(editor, '未发的草稿')
  await app.press('id:demo-composer-expand')
  await app.waitFor('id:demo-composer-collapse')
  expect(app.shows('id:demo-composer-expand')).toBe(false)
  expect(app.layout(row)!.height).toBeGreaterThan(collapsedHeight)
  expect(app.value(editor)).toBe('未发的草稿')
  await app.press('id:demo-composer-collapse')
  await app.waitUntil(() => app.layout(row)!.height === collapsedHeight)
  expect(app.value(editor)).toBe('未发的草稿')
})

test('消息输入区在浅色与深色外观下显示会话编辑器、引用和发送', async () => {
  const app = await openPage('composer')
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.waitFor('id:demo-composer-send')
    await shotOf(app, `.nsh/shots/chat-composer-${scheme}.png`)
  }
})
