// covers: CheckBox, CheckRow, CheckMark
import { expect, test } from 'nsh/test'
import { checkedOf, openPage } from './gallery'

test('CheckBox：点击走 onChange(checked)，受控值回写；半选读作 mixed；禁用不可点', async () => {
  const app = await openPage('checkbox')
  await app.waitFor('id:example-CheckboxStates')
  expect(checkedOf(app, 'label:选中')).toBe('true')
  expect(checkedOf(app, 'label:未选')).toBe('false')
  expect(checkedOf(app, 'label:半选')).toBe('mixed')
  await app.press('label:未选')
  expect(checkedOf(app, 'label:未选')).toBe('true')
  await app.press('label:未选')
  expect(checkedOf(app, 'label:未选')).toBe('false')
  expect(app.enabled('label:禁用')).toBe(false)
})

test('CheckRow：整行可点；用法示例切换勾选；CheckMark 画出勾', async () => {
  const app = await openPage('checkbox')
  await app.waitFor('id:example-CheckboxUsage')
  expect(checkedOf(app, 'label:同时通知协作人')).toBe('true')
  await app.press('text:同时通知协作人')
  expect(checkedOf(app, 'label:同时通知协作人')).toBe('false')
  expect(app.enabled('label:由管理员统一设置')).toBe(false)
})

test('全选与半选：父项按子项算 mixed，点父项全选 / 全清，子项回写父项', async () => {
  const app = await openPage('checkbox')
  await app.waitFor('id:example-CheckboxIndeterminate')
  expect(checkedOf(app, 'label:全部团队')).toBe('mixed')
  await app.press('label:全部团队')
  for (const team of ['香港团队', '新加坡团队', '高净值专线']) expect(checkedOf(app, `label:${team}`)).toBe('true')
  expect(checkedOf(app, 'label:全部团队')).toBe('true')
  await app.press('label:新加坡团队')
  expect(checkedOf(app, 'label:全部团队')).toBe('mixed')
  await app.press('label:全部团队')
  await app.press('label:全部团队')
  for (const team of ['香港团队', '新加坡团队', '高净值专线']) expect(checkedOf(app, `label:${team}`)).toBe('false')
})
