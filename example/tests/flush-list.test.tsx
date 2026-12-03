// 贴边行与铺满的分段（会话列表栏，ADR 0032）
import { expect, open, test } from 'nsh/test'

test('ListRow flush：贴满宽、选中行左缘出竖条并跟着选中走', async () => {
  const app = await open('./fixtures/flush-list.tsx', { platform: 'macos', width: 600, height: 400 })
  await app.waitFor('id:row-a-indicator')
  expect(app.shows('id:row-b-indicator')).toBe(false)
  const rows = app.layout('id:rows')!
  const row = app.layout('id:row-a')!
  expect(row.x).toBe(rows.x)
  expect(row.width).toBe(rows.width)
  const bar = app.layout('id:row-a-indicator')!
  expect(bar.x).toBe(rows.x)
  expect(bar.width).toBe(2)
  await app.press('id:row-b')
  await app.waitFor('id:row-b-indicator')
  expect(app.shows('id:row-a-indicator')).toBe(false)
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
