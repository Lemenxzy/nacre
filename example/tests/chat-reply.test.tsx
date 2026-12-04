// covers: ChatReplyReference
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('ChatReplyReference：气泡引用打开含原文与回复的上下文；只读内容与已撤回引用均不触发查看', async () => {
  const app = await openPage('chat-reply')
  await app.waitFor('id:demo-reply')
  expect(app.texts()).toContain('结算币种在「资产 › 现金 › 结算币种」里改')
  await app.press('id:demo-reply')
  await app.waitFor('id:demo-reply-context')
  expect(app.shows('id:demo-reply-context >> text:结算币种在「资产 › 现金 › 结算币种」里改')).toBe(true)
  expect(app.shows('id:demo-reply-context >> text:改完之后新成交按港币结算')).toBe(true)
  await app.press('id:demo-reply-context-close')
  await app.waitFor('id:demo-reply-context', { state: 'gone' })
  expect(app.accessibility('id:demo-reply-audio')?.role).not.toBe('button')
  expect(app.enabled('id:demo-reply-disabled')).toBe(false)
})

test('ChatReplyReference composer：「回复 作者：」+ 摘要，× 取消', async () => {
  const app = await openPage('chat-reply')
  await app.waitFor('id:demo-reply-bar')
  expect(app.texts()).toContain('回复 陈智源:')
  expect(app.accessibility('id:demo-reply-bar-open')?.label).toBe('回复 陈智源')
  const originalColor = app.viewStyle('id:demo-reply-original')?.backgroundColor
  await app.press('id:demo-reply-bar-open')
  await app.waitUntil(() => app.viewStyle('id:demo-reply-original')?.backgroundColor !== originalColor)
  expect(app.shows('id:demo-reply-bar')).toBe(true)
  await app.press('id:demo-reply-bar-dismiss')
  await app.waitFor('id:demo-reply-bar', { state: 'gone' })
  await app.press('id:demo-reply-again')
  await app.waitFor('id:demo-reply-bar')
})
