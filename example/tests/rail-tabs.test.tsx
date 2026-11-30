// covers: RailTabs
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre/testing'

const selectedOf = (app: Awaited<ReturnType<typeof openPage>>, selector: string) => app.accessibility(selector)?.selected ?? null

test('RailTabs：点一项切过去；collapsible 时再点当前项收起、再点任一项打开', async () => {
  const app = await openPage('rail-tabs')
  await app.waitFor('id:rail-tabs-usage-member')
  expect(app.accessibility('id:rail-tabs-usage')?.role).toBe('tablist')
  expect(app.accessibility('id:rail-tabs-usage-member')?.label).toBe('客户资料')
  expect(selectedOf(app, 'id:rail-tabs-usage-member')).toBe(true)
  await app.press('id:rail-tabs-usage-note')
  expect(selectedOf(app, 'id:rail-tabs-usage-note')).toBe(true)
  expect(selectedOf(app, 'id:rail-tabs-usage-member')).toBe(false)
  expect(app.texts()).toContain('服务小记')
  // 再点当前项：收起，没有当前项
  await app.press('id:rail-tabs-usage-note')
  await app.waitUntil(() => !app.accessibility('id:rail-tabs-usage-panel'))
  for (const v of ['member', 'copilot', 'note', 'quickReply']) expect(selectedOf(app, `id:rail-tabs-usage-${v}`)).toBe(false)
  await app.press('id:rail-tabs-usage-copilot')
  expect(selectedOf(app, 'id:rail-tabs-usage-copilot')).toBe(true)
  expect(app.texts()).toContain('智能回答')
})

test('RailTabs：不给 collapsible 时再点当前项不变；横排同一份值', async () => {
  const app = await openPage('rail-tabs')
  await app.waitFor('id:rail-tabs-fixed-copilot')
  await app.press('id:rail-tabs-fixed-copilot')
  expect(selectedOf(app, 'id:rail-tabs-fixed-copilot')).toBe(true)
  await app.press('id:rail-tabs-row-quickReply')
  expect(selectedOf(app, 'id:rail-tabs-fixed-quickReply')).toBe(true)
  expect(selectedOf(app, 'id:rail-tabs-row-quickReply')).toBe(true)
})

test('RailTabs：整组一个 Tab 停点，↑↓ 在项间移动并切过去，Home / End 到首尾；回车按当前项收起', async () => {
  const app = await openPage('rail-tabs')
  await app.waitFor('id:rail-tabs-usage-member')
  // F6 到正文：落在「用法」的预览 / 代码页签；Tab 一次进到图标页签这一组（落在当前项「资料」）
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await app.keyboard.press('down')
  await app.waitUntil(() => selectedOf(app, 'id:rail-tabs-usage-copilot') === true)
  await app.keyboard.press('end')
  await app.waitUntil(() => selectedOf(app, 'id:rail-tabs-usage-quickReply') === true)
  await app.keyboard.press('up')
  await app.waitUntil(() => selectedOf(app, 'id:rail-tabs-usage-note') === true)
  await app.keyboard.press('home')
  await app.waitUntil(() => selectedOf(app, 'id:rail-tabs-usage-member') === true)
  // 竖排时 ←→ 不归它；方向键也不会把当前项收起
  await app.keyboard.press('right')
  await app.wait(50)
  expect(selectedOf(app, 'id:rail-tabs-usage-member')).toBe(true)
  expect(app.texts()).toContain('客户资料')
  // 回车按当前项：collapsible 时收起
  await app.keyboard.press('enter')
  await app.waitUntil(() => !app.accessibility('id:rail-tabs-usage-panel'))
  // Tab 一次就离开这一组：↓ 不再切它
  await app.keyboard.press('tab')
  await app.keyboard.press('down')
  await app.wait(50)
  for (const v of ['member', 'copilot', 'note', 'quickReply']) expect(selectedOf(app, `id:rail-tabs-usage-${v}`)).toBe(false)
})

test('RailTabs：截图（浅 / 深）', async () => {
  const app = await openPage('rail-tabs')
  await app.waitFor('id:example-RailTabsUsage')
  await app.press('id:rail-tabs-usage-copilot')
  await app.scroll('id:example-RailTabsUsage', 300)
  await shot(app, '.nsh/shots/rail-tabs-light.png')
  await shot(app, '.nsh/shots/rail-tabs-dark.png')
})
