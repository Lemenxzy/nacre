// covers: Tag
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Tag：可点计数；expanded 的标签切换文字与展开态；可选标签切换选中；删除钮删掉标签、焦点交给下一个删除钮；虚线标签添加', async () => {
  const app = await openPage('tag')
  await app.waitFor('id:example-TagPressable')
  await app.press('id:example-TagPressable >> id:tag-press')
  expect(app.texts()).toContain('已定位 1 次')
  expect(app.accessibility('id:example-TagPressable >> id:tag-more')?.expanded).toBe(false)
  await app.press('id:example-TagPressable >> id:tag-more')
  expect(app.accessibility('id:example-TagPressable >> id:tag-more')?.expanded).toBe(true)
  expect(app.texts()).toContain('收起')
  const state = () => app.texts().find((s) => s.startsWith('已选：')) ?? ''
  const words = () => Number(/共 (\d+) 个/.exec(state())?.[1])
  const pick = (id: string) => `id:example-TagSelectable >> id:${id}`
  const before = words()
  // 初始选中「需回电」：点一下取消，再点选中；选中的标签没有删除钮，没选中的才能删
  expect(state()).toContain('需回电')
  await app.press(pick('tag-pick-需回电'))
  expect(state()).not.toContain('需回电')
  await app.press(pick('tag-pick-VIP'))
  expect(state()).toContain('VIP')
  expect(app.shows(pick('tag-pick-VIP-remove'))).toBe(false)
  await app.press(pick('tag-pick-资料待补-remove'))
  await app.waitUntil(() => words() === before - 1)
  // 删除后焦点交给下一个可删标签（VIP 已选中、没有删除钮，跳过它到「投诉倾向」）：空格接着删
  await app.keyboard.press('space')
  await app.waitUntil(() => words() === before - 2)
  expect(app.shows(pick('tag-pick-VIP'))).toBe(true)
  await app.press(pick('tag-add'))
  await app.waitUntil(() => words() === before - 1)
})

test('无底色状态只有配色时才为色点留出位置', async () => {
  const app = await openPage('tag')
  await app.waitFor('id:demo-dot-uncolored')
  const plain = app.layout('id:demo-dot-uncolored')!
  const dotted = app.layout('id:demo-dot-plain')!
  expect(app.viewStyle('id:demo-dot-plain')?.backgroundColor).toBeFalsy()
  expect(app.layout('id:demo-dot-uncolored >> text:未设置')!.x).toBe(plain.x)
  expect(app.layout('id:demo-dot-plain >> text:待授权')!.x).toBeGreaterThan(dotted.x)
})
