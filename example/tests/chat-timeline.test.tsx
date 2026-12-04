// covers: ChatDatePill, ChatTimeDivider, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton, ChatTimelineSkeleton
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('ChatDatePill / ChatUnreadDivider：日期与未读分界按顺序画在消息之间', async () => {
  const app = await openPage('chat-timeline')
  await app.waitFor('id:demo-timeline')
  expect(app.texts()).toContain('昨天')
  expect(app.shows('id:demo-notice-short >> text:已创建工单')).toBe(true)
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
  expect(app.texts()).toContain('已到最新消息')
  await app.press('id:demo-jump-arrival')
  expect(app.shows('id:demo-jump')).toBe(false)
  await app.press('id:demo-jump-away')
  await app.waitFor('id:demo-jump')
  expect(app.shows('id:demo-jump-label')).toBe(false)
  await app.press('id:demo-jump-arrival')
  await app.waitUntil(() => app.texts().includes('1 条新消息'))
})

test('ChatTimelineSkeleton：初次加载左右交错，加载更早记录只占一行', async () => {
  const app = await openPage('chat-timeline')
  await app.waitFor('id:demo-timeline-loading')
  const first = app.layout('id:demo-timeline-loading-first')!
  const outgoing = app.layout('id:demo-timeline-loading-outgoing')!
  const last = app.layout('id:demo-timeline-loading-last')!
  expect([first.width, first.height, outgoing.width, outgoing.height, last.width, last.height]).toEqual([220, 40, 280, 56, 160, 40])
  expect(first.x).toBe(last.x)
  expect(outgoing.x + outgoing.width).toBeGreaterThan(first.x + first.width)
  expect(outgoing.y).toBe(first.y + first.height + 24)
  expect(last.y).toBe(outgoing.y + outgoing.height + 24)
  const earlier = app.layout('id:demo-timeline-earlier-first')!
  expect([earlier.width, earlier.height, app.layout('id:demo-timeline-earlier')!.height]).toEqual([180, 32, 48])
  expect(app.shows('id:demo-timeline-earlier-outgoing')).toBe(false)
  await app.scroll('id:gallery-scroll', Math.max(0, first.y - 320))
  await shotOf(app, '/tmp/loc-sync/gaps/chat-timeline-loading-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/chat-timeline-loading-dark.png')
})
