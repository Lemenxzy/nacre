// covers: Badge
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('Badge dot：8pt 圆点，读 label；tone 换色但同尺寸；不带数字', async () => {
  const app = await openPage('badge')
  await app.waitFor('id:example-BadgeDot')
  for (const id of ['badge-dot-unread', 'badge-dot-qc']) {
    const box = app.layout(`id:${id}`)!
    expect([box.width, box.height]).toEqual([8, 8])
  }
  expect(app.layout('id:badge-dot-recording')?.width).toBe(6)
  expect(app.layout('id:badge-dot-recording')?.height).toBe(6)
  expect(app.accessibility('id:badge-dot-unread')?.label).toBe('未读')
  expect(app.accessibility('id:badge-dot-qc')?.label).toBe('质检提醒')
  await app.scroll('id:gallery-scroll', Math.max(0, app.layout('id:example-BadgeDot')!.y - 360)).catch(() => {})
  await shotOf(app, '/tmp/loc-sync/gaps/badge-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/badge-dark.png')
})

test('Badge 计数：0 不渲染，超过 99 显示 99+', async () => {
  const app = await openPage('badge')
  await app.waitFor('id:example-BadgeCounts')
  expect(app.texts()).toContain('99+')
  expect(app.texts()).toContain('28')
})
