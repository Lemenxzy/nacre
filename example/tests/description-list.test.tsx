// covers: DescriptionList, DescriptionItem, CopyButton, RevealableValue, CopyText
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('DescriptionList：value 渲染、空值占位；标签列定宽 72、值首行与标签对齐', async () => {
  const app = await openPage('description-list')
  await app.waitFor('id:example-DescriptionListUsage')
  expect(app.texts()).toContain('C202611050001')
  expect(app.texts()).toContain('接入渠道')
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
  // comfortable 的文字值上下各补 1，行高 20（与 md Tag 同高）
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
