// covers: ChatComposerFrame
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('ChatComposerFrame：展开态有引用条与底部一行，打字后发送可点、发送后清空；收起态一行', async () => {
  const app = await openPage('chat-composer')
  await app.waitFor('id:demo-composer')
  expect(app.texts()).toContain('回复 陈智源:')
  expect(app.enabled('id:demo-composer-send')).toBe(false)
  await app.type('id:demo-composer-input', '好的')
  expect(app.enabled('id:demo-composer-send')).toBe(true)
  await app.press('id:demo-composer-send')
  await app.waitUntil(() => app.enabled('id:demo-composer-send') === false)
  // 收起态只有一行：比展开态矮
  expect(app.layout('id:demo-composer-collapsed')!.height).toBeLessThan(app.layout('id:demo-composer')!.height)
  expect(app.texts()).toContain('⌘/ 快捷语')
})
