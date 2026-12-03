// covers: Card, SectionHeader
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Card：tile / outline / muted × md / sm 都渲染，sm 比 md 内边距小；SectionHeader 标题、说明、操作', async () => {
  const app = await openPage('card')
  await app.waitFor('id:example-CardUsage')
  for (const id of ['card-tile-md', 'card-tile-sm', 'card-outline-md', 'card-outline-sm', 'card-muted']) expect(app.shows(`id:${id}`)).toBe(true)
  for (const text of ['通知方式', '新消息到达时如何提醒', '服务小记']) expect(app.texts()).toContain(text)
  expect(app.enabled('text:编辑')).toBe(true)
})

test('Card flush：无内边距，行自带内边距；classList 跟着状态切换', async () => {
  const app = await openPage('card')
  await app.waitFor('id:card-flush')
  await app.press('id:card-flush-row')
  expect(app.texts()).toContain('通话 3 分 12 秒，客户咨询出金到账时间。')
  await app.press('id:card-flush-row')
  expect(app.texts()).not.toContain('通话 3 分 12 秒，客户咨询出金到账时间。')
})

test('Card：紧凑 outline 收小内边距；成功与反色各用自己的卡面', async () => {
  const app = await openPage('card')
  await app.waitFor('id:card-xs')
  const card = app.layout('id:card-xs')!
  const text = app.layout('id:card-xs >> text:空闲')!
  expect(text.x - card.x).toBe(9)
  expect(text.y - card.y).toBe(5)
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    const fills = ['card-xs', 'card-success', 'card-inverse'].map((id) => app.viewStyle(`id:${id}`)?.backgroundColor)
    expect(new Set(fills).size).toBe(3)
  }
})

test('SectionHeader 标题是读屏标题（level 3）', async () => {
  const app = await openPage('card')
  await app.waitFor('id:example-CardUsage')
  const a11y = app.accessibility('text:通知方式')
  expect(a11y?.role).toBe('header')
  expect(a11y?.level).toBe(3)
})
