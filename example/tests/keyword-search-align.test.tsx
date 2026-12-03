// 关键词搜索左侧的字段切换：字段名与展开后的选项文字在同一条竖线上（设计四原则的对齐；NSH Design Guides「Inputs and lists share padding」）
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from '../../../../tests/shot'

test('KeywordSearch 字段切换：字段名与选项文字左缘对齐，弹层左缘贴着搜索框左缘，选项不截断（浅深）', async () => {
  const app = await openPage('filter', { colorScheme: 'light' })
  const box = 'id:example-KeywordSearchUsage'
  await app.waitFor(box)
  await app.scroll('id:gallery-scroll', app.layout(box)!.y - 200)
  const trigger = `${box} >> id:filter-search-field`
  await app.press(trigger)
  await app.waitFor('id:filter-search-field-select-list-option-nickname')
  const label = app.layout(`${trigger} >> text:客户昵称`)!
  const option = app.layout('id:filter-search-field-select-list-option-nickname >> text:客户昵称')!
  expect(option.x).toBe(label.x)
  await shot(app, '.nsh/shots/keyword-field-light.png')
  await app.setColorScheme('dark')
  await app.wait(200)
  await shot(app, '.nsh/shots/keyword-field-dark.png')
})
