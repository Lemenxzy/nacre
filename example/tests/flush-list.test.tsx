// 贴边行与铺满的分段（会话列表栏，ADR 0032）
import { expect, open, test } from 'nsh/test'

test('ListRow flush：贴满宽，选中跟着点击走，没有左缘竖条（ADR 0035）', async () => {
  const app = await open('./fixtures/flush-list.tsx', { platform: 'macos', width: 600, height: 400 })
  await app.waitFor('id:row-a')
  expect(app.accessibility('id:row-a')?.selected).toBe(true)
  expect(app.shows('id:row-a-indicator')).toBe(false)
  const rows = app.layout('id:rows')!
  const row = app.layout('id:row-a')!
  expect(row.x).toBe(rows.x)
  expect(row.width).toBe(rows.width)
  await app.press('id:row-b')
  await app.waitUntil(() => app.accessibility('id:row-b')?.selected === true)
  expect(app.accessibility('id:row-a')?.selected).not.toBe(true)
})

test('Segmented fill：铺满所在宽，230 宽的栏里四段都不截断', async () => {
  const app = await open('./fixtures/flush-list.tsx', { platform: 'macos', width: 600, height: 400 })
  await app.waitFor('id:seg')
  const column = app.layout('id:column')!
  const seg = app.layout('id:seg')!
  expect(Math.round(seg.width)).toBe(Math.round(column.width - 32))
  for (const label of ['全部', '在线', '待办', '已关闭']) expect(app.texts()).toContain(label)
  const last = app.layout('id:seg-closed')!
  expect(last.x + last.width).toBeLessThanOrEqual(seg.x + seg.width)
})
