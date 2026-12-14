// covers: ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('ChatMessage：对方气泡在左、我方在右；组首带作者，组间距大于组内间距，发送中向读屏报告忙碌', async () => {
  const app = await openPage('chat-message')
  expect(app.accessibility('id:demo-chat-out-2')?.busy).toBe(true)
  await app.waitFor('id:demo-chat')
  const demo = app.layout('id:demo-chat')!
  const inFirst = app.layout('id:demo-chat-in-1')!
  const out = app.layout('id:demo-chat-out-1 >> text:中签结果一般在上市前一个交易日晚上公布')!
  const inText = app.layout('id:demo-chat-in-1 >> text:那中签率大概多少？')!
  // 对方贴左、我方贴右：我方正文的右缘比对方正文的右缘更靠右，左缘也更靠右
  expect(out.x).toBeGreaterThan(inText.x)
  expect(out.x + out.width).toBeGreaterThan(demo.x + demo.width * 0.7)
  expect(inText.x).toBeLessThan(demo.x + demo.width * 0.3)
  expect(app.texts()).toContain('林嘉怡')
  // 组首比组内多留组间距
  const gap = (a: string, b: string) => app.layout(b)!.y - (app.layout(a)!.y + app.layout(a)!.height)
  expect(app.layout('id:demo-chat-in-2')!.y).toBeGreaterThan(inFirst.y)
  // 量正文之间的空白：组间距在下一行的上内边距里，比行盒子会量成 0
  expect(gap('id:demo-chat-in-2 >> text:结果什么时候公布？', 'id:demo-chat-out-1 >> text:林嘉怡')).toBeGreaterThan(
    gap('id:demo-chat-in-1 >> text:那中签率大概多少？', 'id:demo-chat-in-2 >> text:结果什么时候公布？'),
  )
  expect(app.viewStyle('id:demo-chat-out-2 >> text:稍后我把链接发给您')?.effectiveOpacity).toBe(1)
})

test('ChatMessage：名字在组首气泡第一行，头像贴组尾气泡的底边，每个气泡右下角有自己的时刻；悬停只在气泡外侧出图标钮，正文位置稳定', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-chat-in-1-author')
  expect(app.shows('id:demo-chat-in-1-bubble >> id:demo-chat-in-1-author')).toBe(true)
  expect(app.shows('id:demo-chat-in-2-bubble >> text:陈智源')).toBe(false)
  // 头像只在组尾（in-2），底边与它的气泡齐平、在气泡左边
  const avatar = app.layout('id:demo-chat-in-avatar')!
  const tail = app.layout('id:demo-chat-in-2-bubble')!
  expect(Math.abs(avatar.y + avatar.height - (tail.y + tail.height))).toBeLessThanOrEqual(0.5)
  expect(avatar.x + avatar.width).toBeLessThanOrEqual(tail.x)
  // 组内消息的时刻常显在气泡里（右下角），不等悬停
  expect(app.shows('id:demo-chat-in-2 >> id:demo-chat-group-time')).toBe(true)
  const text = 'id:demo-chat-in-2 >> text:结果什么时候公布？'
  const before = app.layout(text)!
  await app.hover(text)
  await app.waitFor('id:demo-chat-reply')
  expect(app.layout(text)).toEqual(before)
  // 工具条在对方气泡的右外侧，不压正文，里面不放时刻
  expect(app.layout('id:demo-chat-actions')!.x).toBeGreaterThanOrEqual(before.x + before.width)
  expect(app.shows('id:demo-chat-actions >> id:demo-chat-group-time')).toBe(false)
  await app.press('id:demo-chat-reply')
  await app.waitFor('id:demo-chat-quoting')
  expect(app.shows('id:demo-chat-quoting >> text:结果什么时候公布？')).toBe(true)
  await app.press('id:demo-chat-quoting-dismiss')
  await app.waitFor('id:demo-chat-quoting', { state: 'gone' })
})

test('ChatBubble：短消息的时刻与送达状态排在正文同一行的行尾、在气泡右下角，不另占一行', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-chat-out-1-status')
  const bubble = app.layout('id:demo-chat-out-1-bubble')!
  const text = app.layout('id:demo-chat-out-1 >> text:中签结果一般在上市前一个交易日晚上公布')!
  const time = app.layout('id:demo-chat-out-1-time')!
  const status = app.layout('id:demo-chat-out-1-status')!
  // 同一行：时刻在正文右边，底边不低于正文底边；正文下面只剩气泡的下内边距（8），时刻没有另起一行（组首气泡第一行是名字，不量整高）
  expect(time.x).toBeGreaterThanOrEqual(text.x + text.width)
  expect(time.y + time.height).toBeLessThanOrEqual(text.y + text.height + 1)
  expect(bubble.y + bubble.height - (text.y + text.height)).toBeLessThanOrEqual(8 + 1)
  // 送达状态跟在时刻后面，都在气泡里、贴右下
  expect(status.x).toBeGreaterThanOrEqual(time.x + time.width)
  expect(status.x + status.width).toBeLessThanOrEqual(bubble.x + bubble.width)
  expect(status.y + status.height).toBeLessThanOrEqual(bubble.y + bubble.height)
})

test('ChatMessage：单独一条（组首兼组尾）只给头像、不给作者和时间，头像照样画在气泡旁', async () => {
  const app = await open('./fixtures/chat-message-bare-avatar.tsx', { platform: 'macos', width: 400, height: 200 })
  await app.waitFor('id:bare')
  expect(app.shows('id:bare-avatar')).toBe(true)
  const avatar = app.layout('id:bare-avatar')!
  const text = app.layout('id:bare >> text:结果什么时候公布？')!
  expect(avatar.x + avatar.width).toBeLessThanOrEqual(text.x)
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

test('ChatBubble：描边（质检命中）沿气泡边画、不占位，正文与不描边的气泡同样的内边距', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-bubble-border')
  const framed = app.layout('id:demo-bubble-border')!
  const framedText = app.layout('id:demo-bubble-border >> text:描边（质检命中）')!
  const plain = app.layout('id:demo-bubble-out')!
  const plainText = app.layout('id:demo-bubble-out >> text:我方 · 品牌色调')!
  expect([framedText.x - framed.x, framedText.y - framed.y]).toEqual([plainText.x - plain.x, plainText.y - plain.y])
  expect(app.layout('id:demo-bubble-border-ring')).toEqual(framed)
})

test('ChatBubble：质检结果晚到时描边沿气泡边出现，气泡与正文不挪', async () => {
  const app = await open('./fixtures/chat-bubble-qc.tsx', { platform: 'macos', width: 400, height: 200 })
  await app.waitFor('id:qc-bubble')
  expect(app.shows('id:qc-bubble-ring')).toBe(false)
  const bubble = app.layout('id:qc-bubble')!
  const before = app.layout('id:qc-bubble >> text:稍后我把链接发给您')!
  await app.press('id:qc-arrive')
  await app.waitFor('id:qc-bubble-ring')
  expect(app.layout('id:qc-bubble >> text:稍后我把链接发给您')).toEqual(before)
  expect(app.layout('id:qc-bubble')).toEqual(bubble)
  expect(app.layout('id:qc-bubble-ring')).toEqual(bubble)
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

test('ChatMessage：定位时贴着气泡画 2pt 品牌描边、不伸进相邻气泡，整行不铺底；搜索命中仍整行铺底', async () => {
  const app = await open('./fixtures/chat-message-locate.tsx', { platform: 'macos', width: 480, height: 300 })
  await app.waitFor('id:loc-row')
  const row = app.layout('id:loc-row')!
  const bubble = app.layout('id:loc-bubble')!
  const rowFill = app.viewStyle('id:loc-row')?.backgroundColor
  await app.press('id:loc-flash')
  await app.waitFor('id:loc-row-locate')
  const ring = app.layout('id:loc-row-locate')!
  expect(Math.abs(ring.x - (bubble.x - 2))).toBeLessThan(1)
  expect(Math.abs(ring.y - (bubble.y - 2))).toBeLessThan(1)
  expect(Math.abs(ring.width - (bubble.width + 4))).toBeLessThan(1)
  expect(Math.abs(ring.height - (bubble.height + 4))).toBeLessThan(1)
  // 组内行距只有 2：描边不越过上一条气泡的底边，否则被它盖住
  const prev = app.layout('id:loc-prev-bubble')!
  expect(ring.y).toBeGreaterThanOrEqual(prev.y + prev.height - 0.5)
  expect(app.layout('id:loc-row')).toEqual(row)
  expect(app.layout('id:loc-bubble')).toEqual(bubble)
  expect(app.viewStyle('id:loc-row')?.backgroundColor).toEqual(rowFill)
  await app.press('id:loc-hit')
  await app.waitUntil(() => !app.shows('id:loc-row-locate'))
  expect(app.viewStyle('id:loc-row')?.backgroundColor).not.toEqual(rowFill)
})
