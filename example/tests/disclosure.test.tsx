// covers: Disclosure, DisclosureRow
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre/testing'

test('Disclosure：点标题切换展开态与内容；禁用不可点', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureUsage')
  expect(app.accessibility('label:质检结果')?.expanded).toBe(true)
  expect(app.texts()).toContain('服务态度 5 分 · 问题已解决 · 无违规用语')
  await app.press('label:质检结果')
  expect(app.accessibility('label:质检结果')?.expanded).toBe(false)
  expect(app.texts()).not.toContain('服务态度 5 分 · 问题已解决 · 无违规用语')
  expect(app.enabled('label:禁用的分组')).toBe(false)
})

test('DisclosureRow：整行可点，展开态读作 expanded', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureRows')
  expect(app.accessibility('id:call-row-c1')?.expanded).toBe(false)
  await app.press('id:call-row-c1')
  expect(app.accessibility('id:call-row-c1')?.expanded).toBe(true)
  expect(app.texts()).toContain('小记：客户已补交地址证明，待审核后回电。')
})

test('Disclosure 插槽：前置图标、行尾附加、条数都在展开按钮里，点标题切换', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureSubtle')
  expect(app.texts()).toContain('query_account_status')
  expect(app.accessibility('id:subtle-reasoning')?.expanded).toBe(false)
  await app.press('id:subtle-reasoning')
  expect(app.accessibility('id:subtle-reasoning')?.expanded).toBe(true)
  expect(app.texts()).toContain('先查客户的开户进度，再看资料是否齐全。')
  await app.waitFor('id:example-DisclosureSection')
  expect(app.accessibility('id:section-remark')?.expanded).toBe(true)
  expect(app.texts()).toContain('林嘉怡 · 11-24 14:05')
  await app.press('id:section-remark')
  expect(app.accessibility('id:section-remark')?.expanded).toBe(false)
  expect(app.texts()).not.toContain('客户已补交地址证明，待审核后回电。')
})

test('Disclosure actions：在展开按钮之外，点它不切换展开', async () => {
  const app = await openPage('disclosure')
  await app.waitFor('id:example-DisclosureActions')
  expect(app.accessibility('id:group-ended')?.expanded).toBe(true)
  expect(app.texts()).toContain('12')
  await app.press('id:group-ended-clear')
  expect(app.texts()).not.toContain('12')
  expect(app.texts()).toContain('0')
  expect(app.accessibility('id:group-ended')?.expanded).toBe(true)
  expect(app.shows('id:group-ended-clear')).toBe(false)
  await app.press('id:group-ended')
  expect(app.accessibility('id:group-ended')?.expanded).toBe(false)
})

test('Disclosure 截图：次要说明行、面板分区头、分组头与操作（浅色 / 深色）', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    const app = await openPage('disclosure', { colorScheme: scheme })
    await app.waitFor('id:example-DisclosureSubtle')
    await app.press('id:subtle-reasoning')
    await app.scroll('id:example-DisclosureSubtle', 420)
    await app.hover('id:group-ended')
    await app.wait(400)
    await shot(app, `/tmp/loc-sync/dslots/disclosure-${scheme}.png`)
  }
})
