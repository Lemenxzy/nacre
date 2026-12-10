// covers: ScrollArea
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('ScrollArea：内容超出时能滚，滚到底露出最后一行', async () => {
  const app = await openPage('scroll-area')
  await app.waitFor('id:example-ScrollAreaUsage')
  expect(app.layout('text:注销账户')!.clipped).toBe(true)
  await app.scroll('id:demo-scrollarea-v', 400)
  await app.waitUntil(() => app.layout('text:注销账户')!.clipped === false)
})

test('滚动事件与原生句柄指向同一个区域，回顶后通知调用方', async () => {
  const app = await openPage('scroll-area')
  await app.waitFor('id:demo-offset-list')
  await app.scroll('id:demo-offset-list', 140)
  await app.waitUntil(() => app.texts().some((text) => text.startsWith('已向下滚动')))
  await app.press('id:demo-scroll-top')
  await app.waitUntil(() => app.accessibility('id:demo-scroll-offset')?.name === '在顶部')
})

test('切换渐隐时保留滚动区里原生输入框的草稿', async () => {
  const app = await open('./fixtures/scroll-draft.tsx', { width: 320, height: 240 })
  await app.type('id:draft', '待提交')
  await app.press('id:toggle-fade')
  expect(app.value('id:draft')).toBe('待提交')
  await app.press('id:toggle-fade')
  expect(app.value('id:draft')).toBe('待提交')
})

test('普通滚动区和渐隐滚动区均通知调用方视口的首次布局和尺寸变化', async () => {
  const app = await open('./fixtures/scroll-draft.tsx', { width: 320, height: 280 })
  const heights = () => app.accessibility('id:heights')?.name
  await app.waitUntil(() => heights() === '32 / 96')
  await app.press('id:toggle-fade')
  await app.waitUntil(() => heights() === '40 / 112')
})
