// covers: ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('ChatMessage：对方在左、我方在右；组首带作者、发送中向读屏报告忙碌', async () => {
  const app = await openPage('chat-message')
  expect(app.accessibility('id:demo-chat-out-2')?.busy).toBe(true)
  await app.waitFor('id:demo-chat')
  const inFirst = app.layout('id:demo-chat-in-1')!
  const out = app.layout('id:demo-chat-out-1 >> text:中签结果一般在上市前一个交易日晚上公布')!
  const inText = app.layout('id:demo-chat-in-1 >> text:那中签率大概多少？')!
  expect(out.x > inText.x).toBe(true)
  expect(app.texts()).toContain('林嘉怡')
  // 组首比组内多留组间距
  const gap = (a: string, b: string) => app.layout(b)!.y - (app.layout(a)!.y + app.layout(a)!.height)
  expect(app.layout('id:demo-chat-in-2')!.y).toBeGreaterThan(inFirst.y)
  expect(gap('id:demo-chat-in-2', 'id:demo-chat-out-1')).toBeGreaterThan(gap('id:demo-chat-in-1', 'id:demo-chat-in-2') - 1)
  expect(app.viewStyle('id:demo-chat-out-2 >> text:稍后我把链接发给您')?.effectiveOpacity).toBe(1)
})

test('ChatMessage：桌面组首常显时刻，组内悬停显示时刻与回复操作，气泡位置稳定', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-chat-header-time')
  expect(app.shows('id:demo-chat-in-1 >> text:陈智源')).toBe(true)
  expect(app.shows('id:demo-chat-group-time')).toBe(false)
  const text = 'id:demo-chat-in-2 >> text:结果什么时候公布？'
  const before = app.layout(text)!
  await app.hover(text)
  await app.waitFor('id:demo-chat-group-time')
  expect(app.shows('id:demo-chat-actions >> text:10:42')).toBe(true)
  expect(app.layout(text)).toEqual(before)
  await app.press('id:demo-chat-reply')
  await app.waitFor('id:demo-chat-quoting')
  expect(app.shows('id:demo-chat-quoting >> text:结果什么时候公布？')).toBe(true)
  await app.press('id:demo-chat-quoting-dismiss')
  await app.waitFor('id:demo-chat-quoting', { state: 'gone' })
})

test('ChatMessage：用键盘从组内消息行进入工具条并回复', async () => {
  const app = await open('./fixtures/chat-message-usage.tsx', { platform: 'macos', width: 600, height: 600 })
  await app.waitFor('id:demo-chat-in-2')
  await app.keyboard.press('tab')
  await app.waitFor('id:demo-chat-actions')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-chat-quoting')
})

test('ChatDeliveryIndicator：五种送达状态均有读屏名，失败可点重发', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-delivery-read')
  expect(app.accessibility('id:demo-delivery-read')?.label).toBe('已读')
  expect(app.accessibility('id:demo-delivery-sending')?.label).toBe('发送中')
  expect(app.accessibility('id:demo-delivery-sent')?.label).toBe('已发送')
  expect(app.accessibility('id:demo-delivery-delivered')?.label).toBe('已送达')
  expect(app.accessibility('id:demo-delivery-failed')?.label).toBe('重试')
  await app.press('id:demo-delivery-failed')
  await app.waitUntil(() => app.texts().includes('重试 1'))
})

test('ChatBubble：borderClass 替换描边', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-bubble-border')
  expect(app.shows('id:demo-bubble-border')).toBe(true)
})

test('ChatCollapsibleMessage：超过高度才收起，「展开全文」展开后变「收起」', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-collapsible-toggle')
  const folded = app.layout('id:demo-collapsible')!.height
  expect(app.accessibility('id:demo-collapsible-toggle')?.expanded).toBe(false)
  await app.press('id:demo-collapsible-toggle')
  await app.waitUntil(() => app.texts().includes('收起'))
  expect(app.layout('id:demo-collapsible')!.height).toBeGreaterThan(folded + 10)
  await app.press('id:demo-collapsible-toggle')
  await app.waitUntil(() => app.texts().includes('展开全文'))
})

test('ChatBubble：点击切换当前句，保留读屏状态和尺寸', async () => {
  const app = await openPage('chat-message')
  const bubble = 'id:demo-current-bubble'
  await app.waitFor(bubble)
  expect(app.accessibility(bubble)?.role).toBe('button')
  expect(app.accessibility(bubble)?.label).toBe('我帮您查看记录')
  const box = app.layout(bubble)!
  const color = app.viewStyle(bubble)?.backgroundColor
  await app.press(bubble)
  expect(app.accessibility(bubble)?.selected).toBe(true)
  expect(app.viewStyle(bubble)?.backgroundColor).not.toBe(color)
  expect(app.layout(bubble)?.height).toBe(box.height)
  expect(app.layout(bubble)?.width).toBe(box.width)
})

test('ChatBubble：有录音后可用 Tab 到达，Space 和 Return 激活', async () => {
  const app = await open('./fixtures/seekable-bubble.tsx', { platform: 'macos', colorScheme: 'light' })
  await app.waitFor('id:enable')
  expect(app.accessibility('id:line')?.role).not.toBe('button')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.accessibility('id:line')?.role === 'button')
  await app.keyboard.press('tab')
  await app.keyboard.press('space')
  expect(app.accessibility('id:line')?.selected).toBe(true)
  await app.keyboard.press('enter')
  expect(app.accessibility('id:line')?.selected).toBe(false)
  await app.press('id:enable')
  expect(app.accessibility('id:line')?.role).not.toBe('button')
  expect(app.accessibility('id:line')?.selected).toBe(false)
})
