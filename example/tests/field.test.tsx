// covers: Field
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
