import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('SearchField onArrowDown：焦点在框里按 ↓ 调用一次；没给时按 ↓ 什么也不做', async () => {
  const app = await openPage('search-field')
  await app.waitFor('id:search-arrow')
  const downs = () => app.accessibility('id:search-arrow-count')?.name
  expect(downs()).toBe('0')
  await app.type('id:search-arrow', 'a')
  await app.keyboard.press('down')
  await app.waitUntil(() => downs() === '1')
  await app.type('id:search-field-usage', 'a')
  await app.keyboard.press('down')
  await app.wait(100)
  expect(downs()).toBe('1')
})
