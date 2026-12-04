// covers: FilterBar
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre/testing'

const SCOPE = 'id:filter-collapsed'

test('手机「列表与数据」提供筛选栏和独立条件，桌面查询表格只在桌面目录出现', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844, colorScheme: 'light' })
  await app.press('id:touch-category-data')
  expect(app.shows('id:touch-go-list')).toBe(true)
  expect(app.shows('id:touch-go-table')).toBe(false)
  await app.press('id:touch-go-filter')
  await app.waitFor(`${SCOPE} >> id:filter-search`)
  expect(app.shows('id:example-FilterChipCompact')).toBe(true)
})

test('手机筛选：切换关键词字段，草拟多选后应用，返回和取消日期都保留已提交的条件', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844, colorScheme: 'light' })
  await app.press('id:touch-category-data')
  await app.press('id:touch-go-filter')
  await app.press(`${SCOPE} >> id:filter-search-field`)
  const account = 'id:filter-search-field-select-list-option-account'
  await app.waitFor(account)
  expect(app.viewStyle(account)?.backgroundColor ?? null).toBeNull()
  await app.press(account)
  await app.waitFor(account, { state: 'gone' })
  await app.type(`${SCOPE} >> id:filter-search`, '42')
  await app.waitFor(`${SCOPE} >> id:filter-search-clear`)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.press('id:filter-field-issue')
  await app.press('id:filter-editor-issue >> text:入金')
  expect(app.shows(`${SCOPE} >> id:filter-chip-issue`)).toBe(false)
  await app.press('id:filter-editor-issue-apply')
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.press('id:filter-field-createdOn')
  await app.press('id:filter-step-back')
  await app.waitFor('id:filter-fields')
  await app.press('id:filter-field-createdOn')
  await app.waitFor('id:filter-step-createdOn')
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-step-createdOn', { state: 'gone' })
  expect(app.shows(`${SCOPE} >> id:filter-chip-createdOn`)).toBe(false)
  expect(app.accessibility(`${SCOPE} >> id:filter-chip-issue`)?.label).toBe('问题类型：入金')
})

test('FilterBar 平铺档：单行高 48，与栏头同高', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-chip-channelType')
  expect(app.layout('id:example-FilterBarUsage >> id:record-filter-bar')?.height).toBe(48)
})

test('FilterBar 收起档（ADR 0027）：按钮带生效数，「筛选」两步选择器选字段再选值，生效条件成胶囊；胶囊就地改值，× 移除，删掉最后一个条件这一行只剩按钮', async () => {
  const app = await openPage('filter')
  await app.waitFor(`${SCOPE} >> id:filter-menu`)
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选, 1 项已生效')
  expect(app.shows(`${SCOPE} >> id:filter-chip-status`)).toBe(true)
  expect(app.shows(`${SCOPE} >> id:filter-chip-issue`)).toBe(false)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.waitFor('id:filter-fields')
  await app.press('id:filter-field-issue')
  await app.waitFor('id:filter-step-issue')
  await app.waitFor('id:filter-editor-issue')
  await app.press('id:filter-editor-issue >> text:入金')
  await app.press('id:filter-editor-issue-apply')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`)
  expect(app.accessibility(`${SCOPE} >> id:filter-chip-issue`)?.label).toBe('问题类型：入金')
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选, 2 项已生效')
  // 生效条件与「筛选」按钮同一行
  expect(app.layout(`${SCOPE} >> id:filter-chip-issue`)!.y).toBeLessThan(app.layout(`${SCOPE} >> id:filter-menu`)!.y + app.layout(`${SCOPE} >> id:filter-menu`)!.height)
  await shot(app, '.nsh/shots/filter-collapsed-light.png')
  await app.press(`${SCOPE} >> id:filter-chip-issue`)
  await app.waitFor('id:filter-editor-issue')
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  // 胶囊的 × 常驻，不靠悬停
  await app.press(`${SCOPE} >> id:filter-clear-status`)
  await app.press(`${SCOPE} >> id:filter-clear-issue`)
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`, { state: 'gone' })
  expect(app.shows(`${SCOPE} >> id:filter-chip-status`)).toBe(false)
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选')
})

test('FilterBar 收起档：挑了字段又没选值就关掉，什么都不留下（第二步在浮层里）', async () => {
  const app = await openPage('filter')
  await app.waitFor(`${SCOPE} >> id:filter-menu`)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.waitFor('id:filter-fields')
  await app.press('id:filter-field-createdOn')
  await app.waitFor('id:filter-step-createdOn')
  await app.wait(200)
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-step-createdOn', { state: 'gone' })
  expect(app.shows(`${SCOPE} >> id:filter-chip-createdOn`)).toBe(false)
})
