// covers: DescriptionList, DescriptionItem, CopyButton, RevealableValue, CopyText
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('DescriptionList：value 渲染、空值占位；标签列定宽 72、值首行与标签对齐', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-DescriptionListUsage')
  expect(app.texts()).toContain('C202611050001')
  expect(app.texts()).toContain('接入渠道')
  expect(app.shows('id:desc-usage >> text:排队 45 秒')).toBe(true)
  // 空值显示占位
  expect(app.shows('text:--')).toBe(true)
  expect(app.accessibility('id:desc-usage-empty')?.name).toBe('暂无数据')
  const value = app.layout('id:desc-usage-id')!
  const row = app.layout('id:desc-usage')!
  // 标签 72 + 间距 10
  expect(value.x - row.x).toBe(82)
})

test('DescriptionItem：copyValue 的复制钮写剪贴板并换成「已复制」；masked 不出复制钮、读屏补「已脱敏」', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-DescriptionListUsage')
  expect(app.accessibility('id:desc-usage-copy')?.label).toBe('复制会话编号')
  await app.press('id:desc-usage-copy')
  await app.waitUntil(() => app.accessibility('id:desc-usage-copy')?.label === '已复制')
  expect(app.clipboard()).toBe('C202611050001')
  expect(app.count('id:desc-rich-masked-copy')).toBe(0)
  expect(app.accessibility('id:desc-rich-masked')?.label).toBe('138****5678 已脱敏')
})

test('DescriptionItem：长值不挤窄标签列；truncate 的值单行；浅深截图（折行看截图）', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-DescriptionListRich')
  const long = app.layout('id:desc-rich-long')!
  const rich = app.layout('id:desc-rich')!
  expect(long.x - rich.x).toBe(82)
  // 截断的值单行
  // default 的文字值上下各补 1，行高 20（与 md Tag 同高）
  expect(app.layout('id:desc-truncate-value')!.height).toBe(20)
  await app.scroll('id:example-DescriptionListRich', app.layout('id:example-DescriptionListRich')!.y - 200)
  await app.hover('id:desc-truncate-value')
  await shotOf(app, '/tmp/loc-sync/desc/description-list-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/desc/description-list-dark.png')
})

test('CopyButton：常驻钮可直接复制；reveal 钮可 Tab 聚焦', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-CopyButtonUsage')
  await app.press('id:copy-button-reveal')
  expect(app.clipboard()).toBe('C202611050001')
  expect(app.accessibility('id:copy-button-usage')?.label).toBe('复制')
  expect(app.accessibility('id:copy-button-reveal')?.label).toBe('已复制')
  await app.press('id:copy-next-chat')
  expect(app.accessibility('id:copy-button-reveal')?.label).toBe('复制会话编号')
  await app.press('id:copy-button-reveal')
  expect(app.clipboard()).toBe('C202611050002')
})

test('允许换行的长邮箱脱敏时也能读到域名，只有查看后可复制', async () => {
  const app = await open('./fixtures/revealable-wrap.tsx', { platform: 'macos', width: 320, height: 240 })
  await app.waitFor('id:wrap-reveal')
  expect(app.layout('id:wrap')!.height).toBeGreaterThan(app.layout('id:single')!.height)
  expect(app.shows('id:copy')).toBe(false)
  await app.press('id:wrap-reveal')
  await app.press('id:copy')
  expect(app.clipboard()).toBe('chris@customer-relations.example.com')
})

test('脱敏时隐藏复制入口，查看后可复制，收起后撤下明文', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:demo-secret-reveal')
  expect(app.shows('id:demo-secret-copy')).toBe(false)
  await app.press('id:demo-secret-reveal')
  await app.press('id:demo-secret-copy')
  expect(app.clipboard()).toBe('+852 61234542')
  await app.press('id:demo-secret-reveal')
  await app.waitFor('id:demo-secret-copy', { state: 'gone' })
  expect(app.shows('text:+852 61234542')).toBe(false)
})

test('CopyText：点文字就复制，复制后读屏名换成「已复制」', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:copy-text-usage')
  expect(app.accessibility('id:copy-text-usage')?.role).toBe('button')
  await app.press('id:copy-text-usage')
  await app.waitFor('label:已复制')
  expect(app.accessibility('id:copy-text-usage')?.label).toBe('已复制')
})

test('DescriptionList layout="tiles"：两列等宽小块、同一行等高、块间 8；span={2} 占满一行；标签在值上方', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:desc-tiles')
  const list = app.layout('id:desc-tiles')!
  const account = app.layout('id:desc-tile-account')!
  const name = app.layout('id:desc-tile-name')!
  const email = app.layout('id:desc-tile-email')!
  // 第二块在右半：左缘相差半个列表宽
  expect(Math.abs(name.x - account.x - list.width / 2)).toBeLessThan(1)
  expect(name.y).toBe(account.y)
  // 通栏块在下一行，左缘对齐第一块
  expect(email.x).toBe(account.x)
  expect(email.y).toBeGreaterThan(account.y + account.height)
  expect(app.shows('id:desc-tiles >> text:证券账号')).toBe(true)
  await shotOf(app, '.nsh/description-tiles-light.png')
})

test('DescriptionList layout="spread"：值靠右端对齐、标签靠左；空值仍显示占位', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:desc-spread')
  const list = app.layout('id:desc-spread')!
  const entry = app.layout('id:desc-spread-entry')!
  const end = app.layout('id:desc-spread-end')!
  // 值的右缘贴着列表右缘（可复制的值也一样：复制图标在值前面）
  const ip = app.layout('id:desc-spread >> text:203.0.113.24')!
  expect(Math.abs(ip.x + ip.width - (list.x + list.width))).toBeLessThan(2)
  expect(Math.abs(entry.x + entry.width - (list.x + list.width))).toBeLessThan(1)
  expect(Math.abs(end.x + end.width - (list.x + list.width))).toBeLessThan(1)
  expect(app.shows('id:desc-spread >> text:咨询入口')).toBe(true)
  expect(app.accessibility('id:desc-spread-end')?.name).toBe('暂无数据')
})
