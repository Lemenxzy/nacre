// covers: Dialog, DialogPanel
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Dialog 确认型：标题与说明；取消、Esc 都能关', async () => {
  const app = await openPage('dialog')
  await app.waitFor('id:example-DialogConfirm')
  await app.press('id:demo-dialog-confirm-open')
  await app.waitFor('id:demo-dialog-confirm')
  expect(app.accessibility('id:demo-dialog-confirm')?.role).toBe('alertdialog')
  expect(app.texts()).toContain('还没写小记，确定结束会话吗？')
  await app.press('text:取消')
  await app.waitFor('id:demo-dialog-confirm', { state: 'gone' })
  await app.press('id:demo-dialog-confirm-open')
  await app.waitFor('id:demo-dialog-confirm')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dialog-confirm', { state: 'gone' })
  // 点遮罩关闭与 Esc 走同一个 close：遮罩的中心被卡片盖住，测试点不到，不单测
})

test('Dialog 表单型：没填原因时提交禁用并给提示；提交中 Esc 不关，完成后关闭并出 toast', async () => {
  const app = await openPage('dialog')
  await app.waitFor('id:example-DialogConfirm')
  await app.press('id:demo-dialog-form-open')
  await app.waitFor('id:demo-dialog-form')
  expect(app.texts()).toContain('请填写转派原因')
  expect(app.enabled('id:demo-dialog-form >> text:转派')).toBe(false)
  await app.type('label:原因', '客户要求换人')
  await app.waitUntil(() => !app.texts().includes('请填写转派原因'))
  await app.press('id:demo-dialog-form >> text:转派')
  await app.keyboard.press('escape')
  expect(app.shows('id:demo-dialog-form')).toBe(true)
  await app.waitFor('id:demo-dialog-form', { state: 'gone' })
  await app.waitFor('text:已转派')
})

test('DialogPanel：外层 Presence 挂载，关闭后退场', async () => {
  const app = await openPage('dialog')
  await app.waitFor('id:example-DialogConfirm')
  await app.press('id:demo-dialog-panel-open')
  await app.waitFor('id:demo-dialog-panel')
  expect(app.texts()).toContain('删除这条常用回复？')
  expect(app.texts()).toContain('常用回复 A')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dialog-panel', { state: 'gone' })
})

test('Dialog 焦点：Tab / Shift+Tab 在对话框里循环（含正文里的多行输入框）不出去；焦点在输入框里 Esc 也关，关闭后还给触发按钮', async () => {
  const { open } = await import('nsh/test')
  const app = await open('./fixtures/dialog-focus.tsx', { colorScheme: 'light', platform: 'macos', width: 600, height: 500 })
  const log = () => (app.accessibility('id:log')?.label ?? '').split(',')
  await app.waitFor('id:t')
  await app.press('id:t')
  await app.waitFor('id:d')
  await app.wait(300)
  // 真窗口里按键要隔开（lessons L22），否则会丢
  const press = async (key: string) => { await app.keyboard.press(key); await app.wait(300) }
  for (let i = 0; i < 6; i++) await press('tab')
  // 原因、A、B 循环（真窗口里 AppKit 先排自己的视图再排输入框，顺序不固定），不会落到页面上的 page-after
  expect(log()).not.toContain('page-after')
  expect(log().filter((x) => x === 'field').length).toBeGreaterThanOrEqual(2)
  expect(log().filter((x) => x === 'b').length).toBeGreaterThanOrEqual(1)
  for (let i = 0; i < 3; i++) await press('shift+tab')
  expect(log()).not.toContain('page-after')
  // 停在输入框里按 Esc：输入框不吞掉，对话框关闭
  while (log().at(-1) !== 'field') await press('tab')
  await press('escape')
  await app.waitFor('id:d', { state: 'gone' })
  await app.waitUntil(() => log().at(-1) === 'trigger')
})
