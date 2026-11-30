// covers: ChatReplyReference
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('ChatReplyReference：气泡里的引用块可点；已撤回不可点', async () => {
  const app = await openPage('chat-reply')
  await app.waitFor('id:demo-reply')
  expect(app.texts()).toContain('结算币种在「资产 › 现金 › 结算币种」里改')
  await app.press('id:demo-reply')
  await app.waitUntil(() => app.texts().includes('已定位 1'))
  expect(app.enabled('id:demo-reply-disabled')).toBe(false)
})

test('ChatReplyReference composer：「回复 作者：」+ 摘要，× 取消', async () => {
  const app = await openPage('chat-reply')
  await app.waitFor('id:demo-reply-bar')
  expect(app.texts()).toContain('回复 陈智源:')
  expect(app.accessibility('id:demo-reply-bar-open')?.label).toBe('回复 陈智源')
  await app.press('id:demo-reply-bar-dismiss')
  await app.waitFor('id:demo-reply-bar', { state: 'gone' })
  await app.press('id:demo-reply-again')
  await app.waitFor('id:demo-reply-bar')
})
