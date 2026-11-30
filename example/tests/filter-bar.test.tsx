// covers: FilterBar
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre/testing'

const SCOPE = 'id:filter-collapsed'

test('FilterBar 平铺档：单行高 48，与栏头同高', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-chip-channelType')
  expect(app.layout('id:example-FilterBarUsage >> id:record-filter-bar')?.height).toBe(48)
})

test('FilterBar 收起档：按钮带生效数，挑字段后芯片出现并打开编辑器，选值生效；删掉最后一个条件这一行消失', async () => {
  const app = await openPage('filter')
  await app.waitFor(`${SCOPE} >> id:filter-menu`)
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选, 1 项已生效')
  expect(app.shows(`${SCOPE} >> id:filter-chip-status`)).toBe(true)
  expect(app.shows(`${SCOPE} >> id:filter-chip-issue`)).toBe(false)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.press('text:问题类型 >> nth=1')
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`)
  await app.waitFor('id:filter-editor-issue')
  await app.press('id:filter-editor-issue >> text:入金')
  await app.press('id:filter-editor-issue-apply')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  expect(app.accessibility(`${SCOPE} >> id:filter-chip-issue`)?.label).toBe('问题类型：入金')
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选, 2 项已生效')
  // 生效条件与「筛选」按钮同一行
  expect(app.layout(`${SCOPE} >> id:filter-chip-issue`)!.y).toBeLessThan(app.layout(`${SCOPE} >> id:filter-menu`)!.y + app.layout(`${SCOPE} >> id:filter-menu`)!.height)
  await shot(app, '.nsh/shots/filter-collapsed-light.png')
  await app.press(`${SCOPE} >> id:filter-chip-issue`)
  await app.keyboard.press('escape')
  await app.press(`${SCOPE} >> id:filter-chip-status`)
  await app.keyboard.press('escape')
  await app.hover(`${SCOPE} >> id:filter-chip-status`)
  await app.press(`${SCOPE} >> id:filter-clear-status`)
  await app.hover(`${SCOPE} >> id:filter-chip-issue`)
  await app.press(`${SCOPE} >> id:filter-clear-issue`)
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`, { state: 'gone' })
  expect(app.shows(`${SCOPE} >> id:filter-chip-status`)).toBe(false)
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选')
})

test('FilterBar 收起档：挑了字段又没选值就关掉，芯片收回', async () => {
  const app = await openPage('filter')
  await app.waitFor(`${SCOPE} >> id:filter-menu`)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.press('text:创建日期 >> nth=1')
  await app.waitFor(`${SCOPE} >> id:filter-chip-createdOn`)
  await app.wait(200)
  await app.keyboard.press('escape')
  await app.waitFor(`${SCOPE} >> id:filter-chip-createdOn`, { state: 'gone' })
})
