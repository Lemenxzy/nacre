// covers: Avatar
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('Avatar：按 size 定宽高；无图时首字兜底，person 时人形兜底；可叠状态角标', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarSizes')
  const box = app.layout('id:avatar-36')!
  expect([box.width, box.height]).toEqual([36, 36])
  expect(app.texts()).toContain('陈')
  expect(app.shows('id:avatar-person')).toBe(true)
  expect(app.count('label:在线')).toBeGreaterThan(0)
})

test('Avatar onPress：是按钮，读 label 与展开态，点一下触发', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarPressable')
  const node = app.accessibility('id:avatar-pressable')!
  expect(node.role).toBe('button')
  expect(node.label).toBe('查看客户信息')
  expect(node.expanded).toBe(false)
  await app.press('id:avatar-pressable')
  expect(app.texts()).toContain('客户栏已打开')
  expect(app.accessibility('id:avatar-pressable')?.expanded).toBe(true)
  // 不可点的头像不是读屏节点
  expect(app.accessibility('id:avatar-36')?.role ?? null).toBe(null)
  await shotOf(app, '/tmp/loc-sync/gaps/avatar-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/avatar-dark.png')
})

test('Avatar：一个地址加载失败后换了地址，重新加载新图', async () => {
  const app = await open('./fixtures/avatar-src.tsx', { platform: 'macos', width: 400, height: 300 })
  await app.waitFor('id:av')
  await app.failImages('https://example.com/old.png')
  expect(app.shows('id:av-img')).toBe(false)
  await app.press('id:swap')
  expect(app.shows('id:av-img')).toBe(true)
})
