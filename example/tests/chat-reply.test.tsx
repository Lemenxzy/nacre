// covers: ChatReplyReference
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('ChatReplyReference：引用块在正文之上，点了定位原消息；只读内容与已撤回引用均不触发', async () => {
  const app = await openPage('chat-reply')
  await app.waitFor('id:demo-reply')
  // 引用块（名字 + 原文）排在回复正文之上
  expect(app.shows('id:demo-reply-author')).toBe(true)
  expect(app.layout('id:demo-reply')!.y).toBeLessThan(app.layout('id:demo-reply-outgoing >> text:改完之后新成交按港币结算')!.y)
  const before = app.viewStyle('id:demo-reply-original-row')?.backgroundColor
  await app.press('id:demo-reply')
  await app.waitUntil(() => app.viewStyle('id:demo-reply-original-row')?.backgroundColor !== before)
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
