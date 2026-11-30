// covers: ChatDatePill, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('ChatDatePill / ChatUnreadDivider：日期与未读分界按顺序画在消息之间', async () => {
  const app = await openPage('chat-timeline')
  await app.waitFor('id:demo-timeline')
  expect(app.texts()).toContain('昨天')
  expect(app.shows('id:demo-system-pill >> text:已为客户创建工单')).toBe(true)
  expect(app.layout('id:demo-notice-long')!.height).toBeGreaterThan(app.layout('id:demo-notice-short')!.height)
  expect(app.texts()).toContain('以下为新消息')
  expect(app.layout('id:demo-unread')!.y).toBeGreaterThan(app.layout('id:demo-date')!.y)
})

test('ChatJumpToLatestButton：带计数，点了收起；再离开底部又出现', async () => {
  const app = await openPage('chat-timeline')
  await app.waitFor('id:demo-jump')
  expect(app.texts()).toContain('3 条新消息')
  expect(app.accessibility('id:demo-jump')?.label).toBe('回到底部')
  await app.press('id:demo-jump')
  await app.waitFor('id:demo-jump', { state: 'gone' })
  await app.press('id:demo-jump-away')
  await app.waitFor('id:demo-jump')
})
