// covers: Switch, Slider
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Switch：点击走 onChange(checked)；禁用的开、关都不可点', async () => {
  const app = await openPage('switch')
  await app.waitFor('id:example-SwitchStates')
  expect(app.accessibility('label:开')?.checked).toBe('true')
  await app.press('label:开')
  expect(app.accessibility('label:开')?.checked).toBe('false')
  await app.press('label:开')
  expect(app.accessibility('label:开')?.checked).toBe('true')
  expect(app.enabled('label:禁用开')).toBe(false)
  expect(app.enabled('label:禁用关')).toBe(false)
})

test('Slider：拖动改值并回写；禁用不可拖', async () => {
  const app = await openPage('slider')
  await app.waitFor('id:example-SliderUsage')
  expect(app.texts()).toContain('40')
  await app.drag('label:进度', { x: 60, y: 0 })
  await app.waitUntil(() => !app.texts().includes('40'))
  expect(app.enabled('label:禁用')).toBe(false)
})

test('Switch 反色表面：点击照常切换；禁用不可点', async () => {
  const app = await openPage('switch')
  await app.waitFor('id:example-SwitchInverse')
  const sw = 'label:香港热线上线'
  expect(app.accessibility(sw)?.checked).toBe('true')
  await app.press(sw)
  expect(app.accessibility(sw)?.checked).toBe('false')
  expect(app.enabled('id:example-SwitchInverse >> label:禁用')).toBe(false)
})
