// covers: Timeline
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('Timeline：容器是 list，按顺序渲染时间与正文', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineUsage')
  expect(app.accessibility('id:timeline-usage')?.role).toBe('list')
  const texts = app.texts()
  const a = texts.indexOf('林嘉怡 将工单标记为已完结')
  const b = texts.indexOf('客户创建工单')
  expect(a).toBeGreaterThan(-1)
  expect(b).toBeGreaterThan(a)
  expect(texts).toContain('2026-11-05 14:20')
})

test('Timeline：非末项底部留间距接连线，末项不留；当前节点渲染', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineUsage')
  const first = app.layout('id:timeline-usage-first')!
  const last = app.layout('id:timeline-usage-last')!
  // 时间 14 + 2 + 正文 16 = 32；非末项再加 10
  expect(first.height).toBe(42)
  expect(last.height).toBe(32)
  // 当前节点圆点外有光晕层（测试树不报 accessibilityState.current，看截图）
  expect(app.shows('id:timeline-current-node')).toBe(true)
})

test('Timeline：长正文折行时节点跟着变高；浅深截图', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineRich')
  expect(app.layout('id:timeline-rich-long')!.height).toBeGreaterThan(60)
  await app.scroll('id:example-TimelineCurrent', app.layout('id:example-TimelineCurrent')!.y - 200)
  await shotOf(app, '/tmp/loc-sync/desc/timeline-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/desc/timeline-dark.png')
})
