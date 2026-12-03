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
  const avatar = app.layout('id:avatar-two-badges')!
  const top = app.layout('id:avatar-top-status')!
  const bottom = app.layout('id:avatar-bottom-alert')!
  expect([top.x + top.width, top.y]).toEqual([avatar.x + avatar.width, avatar.y])
  expect([bottom.x + bottom.width, bottom.y + bottom.height]).toEqual([avatar.x + avatar.width, avatar.y + avatar.height])
  await app.scroll('id:gallery-scroll', Math.max(0, avatar.y - 360))
  await shotOf(app, '/tmp/loc-sync/gaps/avatar-badges-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/avatar-badges-dark.png')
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
  // 图片与兜底交给 NSH 官方的 Avatar：旧地址加载失败露出首字，换了地址重新加载、新图到了首字退场
  await app.failImages('https://example.com/old.png')
  await app.waitFor('text:大')
  await app.press('id:swap')
  await app.waitFor('text:大', { state: 'gone' })
})
