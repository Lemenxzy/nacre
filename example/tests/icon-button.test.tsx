// covers: IconButton
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('IconButton：label 即读屏名；pressed 切换读作按下 / 未按下；禁用与提交中不可点', async () => {
  const app = await openPage('icon-button')
  await app.waitFor('id:example-IconButtonStates')
  expect(app.accessibility('id:example-IconButtonVariants >> label:复制')?.role).toBe('button')
  expect(app.accessibility('id:example-IconButtonVariants >> label:复制')?.pressed ?? null).toBe(null)
  const toggle = 'id:example-IconButtonStates >> label:收起右侧面板'
  const pressed = () => app.accessibility(toggle)?.pressed ?? null
  const off = pressed()
  await app.press(toggle)
  await app.waitUntil(() => pressed() !== off)
  expect(app.accessibility(toggle)?.expanded).toBe(true)
  await app.press(toggle)
  await app.waitUntil(() => pressed() === off)
  expect(app.enabled('id:example-IconButtonStates >> label:下载')).toBe(false)
  expect(app.enabled('id:example-IconButtonStates >> label:刷新')).toBe(false)
})

test('IconButton：尺寸档的宽高跟 control-h-* 走，宽 = 高', async () => {
  const app = await openPage('icon-button')
  await app.waitFor('id:example-IconButtonSizes')
  const boxes = [0, 1, 2, 3].map((i) => app.layout(`id:example-IconButtonSizes >> label:下载 >> nth=${i}`)!)
  expect(boxes.map((l) => l.height)).toEqual([24, 28, 32, 36])
  for (const l of boxes) expect(l.width).toBe(l.height)
})

test('IconButton：inverse / media 表面仍是按钮；media 自带半透明底，2xs 为 16 见方', async () => {
  const app = await openPage('icon-button')
  await app.waitFor('id:example-IconButtonSurfaces')
  const close = 'id:example-IconButtonSurfaces >> label:关闭'
  const remove = 'id:example-IconButtonSurfaces >> label:移除图片'
  expect(app.accessibility(close)?.role).toBe('button')
  expect(app.accessibility(remove)?.role).toBe('button')
  expect(app.viewStyle(remove)?.backgroundColor).toBeTruthy()
  const box = app.layout(remove)!
  expect([box.width, box.height]).toEqual([16, 16])
})

test('IconButton：桌面悬停显示操作名称，移到相邻按钮时更新', async () => {
  const app = await openPage('icon-button')
  await app.waitFor('id:example-IconButtonVariants')
  expect(app.shows('text:复制')).toBe(false)
  await app.hover('id:example-IconButtonVariants >> label:复制')
  await app.waitFor('text:复制')
  await app.hover('id:example-IconButtonVariants >> label:更多')
  await app.waitFor('text:更多')
  await app.waitFor('text:复制', { state: 'gone' })
})
