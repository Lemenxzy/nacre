// covers: ColumnSettingsButton
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('ColumnSettingsButton：打开面板；锁定列不可取消；取消一列后表头少一列；恢复默认后回来', async () => {
  const app = await openPage('table')
  await app.waitFor('id:column-settings')
  expect(app.shows('text:客户 >> nth=1')).toBe(true)
  await app.press('id:column-settings')
  await app.waitFor('id:column-settings-panel')
  expect(app.accessibility('id:column-toggle-id')?.checked).toBe('true')
  expect(app.enabled('id:column-toggle-id')).toBe(false)
  await app.press('id:column-toggle-status')
  expect(app.accessibility('id:column-toggle-status')?.checked).toBe('false')
  await app.waitUntil(() => !app.accessibility('id:demo-data-table')?.children.some((c) => c.label === '状态'))
  await app.press('id:column-settings-reset')
  expect(app.accessibility('id:column-toggle-status')?.checked).toBe('true')
  await app.press('id:column-settings-save')
  await app.waitFor('id:column-settings-panel', { state: 'gone' })
})
