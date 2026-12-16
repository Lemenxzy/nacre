// covers: Field, FormActions
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Field：标签、说明、错误文字都显示；标签旁的操作可点；横排也带错误文字', async () => {
  const app = await openPage('field')
  await app.waitFor('id:example-FieldHorizontal')
  const texts = app.texts()
  for (const text of ['分类', '选到最细一级', '原因', '请填写转派原因', '状态', '昵称', '工号', '工号已被占用', '免打扰']) expect(texts).toContain(text)
  expect(app.enabled('text:AI 填写')).toBe(true)
  // 字段里的控件照常可用
  expect(app.accessibility('label:免打扰')?.checked).toBe('true')
  const panel = app.layout('id:example-horizontal-fields')!
  const toggle = app.layout('id:example-field-trailing-switch')!
  expect(toggle.x + toggle.width).toBe(panel.x + panel.width)
  await app.press('id:example-field-trailing-switch')
  expect(app.accessibility('id:example-field-trailing-switch')?.checked).toBe('false')
})

test('Field：深色下默认竖排标签与设置行标签同用前景色', async () => {
  const app = await openPage('field', { colorScheme: 'dark' })
  await app.waitFor('id:example-FieldHorizontal')
  const vertical = app.spanStyle('id:example-FieldAction >> text:状态').color
  expect(vertical).toBe(app.spanStyle('id:example-FieldHorizontal >> text:免打扰').color)
  expect(vertical).not.toBe(app.spanStyle('id:example-FieldVertical >> text:分类').color)
})

test('FormActions：没给 loading 的提交按钮不为转圈留位，与同文案的普通按钮一样宽', async () => {
  const app = await openPage('field')
  await app.waitFor('id:demo-form-plain')
  expect(app.layout('id:demo-form-plain-save')!.width).toBe(app.layout('id:demo-form-plain-ref')!.width)
  expect(app.accessibility('id:demo-form-plain-save')?.busy).toBe(false)
})

test('FormActions：没填时只能取消；填了能保存，保存中两个按钮都不可点；按钮靠右、取消在提交左边', async () => {
  const app = await openPage('field')
  await app.waitFor('id:demo-form-actions')
  expect(app.enabled('id:demo-form-save')).toBe(false)
  expect(app.enabled('id:demo-form-cancel')).toBe(true)
  await app.type('id:example-FormActionsExample', '已回访')
  expect(app.texts()).toContain('有未保存的修改')
  expect(app.enabled('id:demo-form-save')).toBe(true)
  const row = app.layout('id:demo-form-actions')!
  const cancel = app.layout('id:demo-form-cancel')!
  const save = app.layout('id:demo-form-save')!
  // 按钮靠右：提交在取消右边，提交右缘贴着行尾一侧（不钉精确坐标，行加内边距不算回归）
  expect(save.x + save.width).toBeGreaterThan(row.x + row.width / 2)
  expect(cancel.x + cancel.width).toBeLessThan(save.x)
  await app.press('id:demo-form-save')
  // 保存中：提交转圈、不可再点（防重复提交），取消也不可点
  expect(app.accessibility('id:demo-form-save')?.busy).toBe(true)
  expect(app.enabled('id:demo-form-save')).toBe(false)
  expect(app.enabled('id:demo-form-cancel')).toBe(false)
  await app.waitUntil(() => app.enabled('id:demo-form-cancel'))
  await app.press('id:demo-form-cancel')
  expect(app.enabled('id:demo-form-save')).toBe(false)
})
