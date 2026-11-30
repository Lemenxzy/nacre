// covers: TimeField
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('时间分段输入：从小时移动到分钟，调整值，禁用字段不可编辑', async () => {
  const app = await openPage('time-field')
  await app.waitFor('id:demo-time')
  expect(app.enabled('id:demo-time-disabled')).toBe(false)
  await app.press('id:demo-time >> text:09')
  await app.keyboard.press('right')
  await app.keyboard.press('up')
  await app.waitFor('id:demo-time >> text:31')
  expect(app.shows('id:demo-time >> text:09')).toBe(true)
  await shotOf(app, '.nsh/time-field-light.png')
  await app.setColorScheme('dark')
  await shotOf(app, '.nsh/time-field-dark.png')
})
