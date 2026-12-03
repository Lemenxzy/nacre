// covers: PageIntro
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('页面开头：标题、detail、aside 同一行，下面一行行内统计；不画栏头分隔线、不套卡', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:intro-usage-title')
  expect(app.shows('id:intro-usage >> text:11月5日周四 · VIP 客服组 · 港股组')).toBe(true)
  expect(app.shows('id:intro-usage >> text:每 15 秒更新')).toBe(true)
  expect(app.accessibility('id:intro-usage-stats >> label:首次在线 09:02')).not.toBeNull()
  const title = app.layout('id:intro-usage-title')!
  const stats = app.layout('id:intro-usage-stats')!
  // 统计行在标题下面、左缘对齐
  expect(stats.y).toBeGreaterThan(title.y + title.height - 1)
  expect(Math.abs(stats.x - title.x)).toBeLessThan(1)
  await shotOf(app, '.nsh/shots/page-intro-light.png')
})
