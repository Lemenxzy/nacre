// covers: ComposerFrame
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('ComposerFrame：chip 可删；有内容才可发，Return 与发送钮都提交并清空', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-frame-input')
  expect(app.count('id:demo-composer-frame-chip')).toBe(1)
  expect(app.accessibility('id:demo-composer-frame-chip-remove')?.label).toBe('移除')
  await app.press('id:demo-composer-frame-chip-remove')
  await app.waitUntil(() => app.count('id:demo-composer-frame-chip') === 0)
  expect(app.enabled('id:demo-composer-frame-send')).toBe(false)
  await app.type('id:demo-composer-frame-input', '中签率')
  expect(app.enabled('id:demo-composer-frame-send')).toBe(true)
  await app.submit('id:demo-composer-frame-input')
  await app.waitUntil(() => app.texts().includes('已发送 1'))
  expect(app.value('id:demo-composer-frame-input')).toBe('')
  await app.type('id:demo-composer-frame-input', '再问')
  await app.press('id:demo-composer-frame-send')
  await app.waitUntil(() => app.texts().includes('已发送 2'))
})

test('ComposerFrame：输入随内容长高', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-frame-input')
  const one = app.layout('id:demo-composer-frame')!.height
  expect(one).toBeGreaterThan(30)
  await app.type('id:demo-composer-frame-input', '第一行\n第二行\n第三行')
  await app.waitUntil(() => app.layout('id:demo-composer-frame')!.height > one + 10)
})

test('ComposerFrame：生成中行尾是停止钮，停下后换回发送', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-streaming-stop')
  expect(app.accessibility('id:demo-composer-streaming-stop')?.label).toBe('停止')
  expect(app.shows('id:demo-composer-streaming-send')).toBe(false)
  await app.press('id:demo-composer-streaming-stop')
  await app.waitFor('id:demo-composer-streaming-send')
})

test('ComposerFrame：disabled 只禁输入区，footer 里的按钮照常可点', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-disabled-input')
  expect(app.enabled('id:demo-composer-disabled-input')).toBe(false)
  expect(app.enabled('id:demo-composer-start')).toBe(true)
  await app.press('id:demo-composer-start')
  await app.waitUntil(() => app.enabled('id:demo-composer-disabled-input') === true)
  expect(app.shows('id:demo-composer-start')).toBe(false)
  expect(app.enabled('id:demo-composer-disabled-send')).toBe(false)
  await app.type('id:demo-composer-disabled-input', '重新开始')
  await app.press('id:demo-composer-disabled-send')
  expect(app.value('id:demo-composer-disabled-input')).toBe('')
})
