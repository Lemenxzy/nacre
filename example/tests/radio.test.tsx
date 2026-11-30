// covers: RadioGroup, RadioRow, RadioMark
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('RadioRow：点一项选中、同组其他项取消；整行组同样；禁用项不可点', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:example-RadioUsage')
  expect(app.accessibility('label:是')?.checked).toBe('true')
  expect(app.accessibility('label:否')?.checked).toBe('false')
  await app.press('label:否')
  expect(app.accessibility('label:否')?.checked).toBe('true')
  expect(app.accessibility('label:是')?.checked).toBe('false')
  // 整行那组
  await app.waitFor('id:example-RadioRows')
  expect(app.accessibility('label:指定坐席')?.checked).toBe('true')
  await app.press('label:自动分配')
  expect(app.accessibility('label:自动分配')?.checked).toBe('true')
  expect(app.accessibility('label:指定坐席')?.checked).toBe('false')
  expect(app.enabled('label:转给主管（无权限）')).toBe(false)
})

test('RadioGroup：读屏树上是一组单选，带组名', async () => {
  const app = await openPage('radio')
  await app.waitFor('id:example-RadioRows')
  const group = app.accessibility('label:分配方式')
  expect(group?.role).toBe('radiogroup')
  expect(group?.children.filter((c) => c.role === 'radio').length).toBe(3)
})
