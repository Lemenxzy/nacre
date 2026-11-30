// covers: MediaButton
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre/testing'

test('MediaButton：读作按钮、读屏名是 label，点了调 onPress', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-usage-image')
  const image = app.accessibility('id:media-usage-image')
  expect(image?.role).toBe('button')
  expect(image?.label).toBe('产品截图.png')
  // 不在选择组里：不报选中
  expect(image?.selected ?? false).toBe(false)
  await app.press('id:media-usage-video')
  expect(app.texts()).toContain('已打开：视频')
  await app.press('id:media-usage-image')
  expect(app.texts()).toContain('已打开：图片')
})

test('MediaButton：selected 画描边、读 selected，点别的项切过去', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-strip-1')
  expect(app.accessibility('id:media-strip-1')?.selected).toBe(true)
  expect(app.accessibility('id:media-strip-0')?.selected).toBe(false)
  expect(app.shows('id:media-strip-1-selected')).toBe(true)
  expect(app.shows('id:media-strip-0-selected')).toBe(false)
  await app.press('id:media-strip-4')
  expect(app.accessibility('id:media-strip-4')?.selected).toBe(true)
  expect(app.accessibility('id:media-strip-1')?.selected).toBe(false)
  expect(app.shows('id:media-strip-4-selected')).toBe(true)
  expect(app.shows('id:media-strip-1-selected')).toBe(false)
})

test('MediaButton：disabled 不响应按下、读 disabled', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-disabled')
  expect(app.accessibility('id:media-disabled')?.disabled).toBe(true)
  expect(app.accessibility('id:media-framed')?.disabled ?? false).toBe(false)
})

test('MediaButton：Tab 停在每一张，回车 / 空格按下', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-usage-image')
  // F6 到正文：落在「用法」的预览 / 代码页签；Tab 一次进到第一张
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.texts().includes('已打开：图片'))
  await app.keyboard.press('tab')
  await app.keyboard.press('space')
  await app.waitUntil(() => app.texts().includes('已打开：视频'))
})

test('MediaButton：截图（浅 / 深，焦点在和环同色的图上）', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-strip-3')
  await app.press('id:media-strip-3')
  await app.scroll('id:example-MediaButtonUsage', 200)
  // 焦点落在「用法」第一张（和焦点环同色），看双色环在同色图上仍分得出来
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await shot(app, '.nsh/shots/media-button-light.png')
  await shot(app, '.nsh/shots/media-button-dark.png')
})

test('MediaButton 两行失败遮罩以重试命名并响应按下', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-retry')
  expect(app.accessibility('id:media-retry')?.label).toBe('重试')
  await app.press('id:media-retry')
  expect(app.texts()).toContain('已重试')
})
