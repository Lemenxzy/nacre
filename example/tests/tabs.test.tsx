// covers: Tabs, TabPanel
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre/testing'

const selectedOf = (app: Awaited<ReturnType<typeof openPage>>, selector: string) => app.accessibility(selector)?.selected ?? null

test('TabPanel：当前内容有页签名称，切走后不占布局，切回来保留输入', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-panels-note')
  expect(app.shows('role:tabpanel[客户资料]')).toBe(true)
  expect(app.shows('role:tabpanel[备注]')).toBe(false)
  await app.press('id:tabs-panels-note')
  await app.type('id:tabs-note-draft', '下午回电')
  await app.press('id:tabs-panels-profile')
  expect(app.shows('id:tabs-note-draft')).toBe(false)
  await app.press('id:tabs-panels-note')
  expect(app.shows('role:tabpanel[备注]')).toBe(true)
  expect(app.value('id:tabs-note-draft')).toBe('下午回电')
})

test('Tabs：tablist 语义，点一项切过去，栏高 40 / md 44', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-usage-profile')
  expect(app.accessibility('id:tabs-usage')?.role).toBe('tablist')
  expect(selectedOf(app, 'id:tabs-usage-profile')).toBe(true)
  await app.press('id:tabs-usage-trading')
  expect(selectedOf(app, 'id:tabs-usage-trading')).toBe(true)
  expect(selectedOf(app, 'id:tabs-usage-profile')).toBe(false)
  expect(app.texts()).toContain('交易流水')
  expect(app.layout('id:tabs-usage-bar')?.height).toBe(40)
  expect(app.layout('id:tabs-usage-trading')?.height).toBe(28)
  expect(app.layout('id:tabs-overflow-bar')?.height).toBe(44)
  expect(app.shows('id:tabs-usage-more')).toBe(false)
})

test('Tabs：放不下的收进「更多」，从菜单选中的项换到可见末位', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-overflow-more')
  expect(app.shows('id:tabs-overflow-service')).toBe(false)
  const bar = app.layout('id:tabs-overflow-bar')!
  const more = app.layout('id:tabs-overflow-more')!
  expect(more.x + more.width).toBeLessThanOrEqual(bar.x + bar.width)
  await app.press('id:tabs-overflow-more')
  await app.wait(200)
  await app.keyboard.press('end')
  await app.keyboard.press('return')
  await app.waitFor('id:tabs-overflow-service')
  expect(selectedOf(app, 'id:tabs-overflow-service')).toBe(true)
  expect(app.texts()).toContain('服务')
  expect(app.shows('id:tabs-overflow-profile')).toBe(true)
  await shot(app, '.nsh/shots/tabs-overflow-light.png')
})

test('Tabs：整组一个 Tab 停点，← → 在可见项间切换，Home / End 到首尾', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-usage-profile')
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-usage-assets') === true)
  for (const key of ['down', 'up'] as const) {
    await app.keyboard.press(key)
    expect(selectedOf(app, 'id:tabs-usage-assets')).toBe(true)
  }
  await app.keyboard.press('end')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-usage-service') === true)
  await app.keyboard.press('home')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-usage-profile') === true)
  await app.keyboard.press('left')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-usage-service') === true)
})
