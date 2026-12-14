// covers: DropdownMenu
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('DropdownMenu：点触发器展开，选一项执行并收起；禁用项不可选；Esc 收起', async () => {
  const app = await openPage('dropdown-menu')
  await app.waitFor('id:example-DropdownMenuEntries')
  await app.press('id:example-DropdownMenuEntries >> text:操作')
  await app.waitFor('text:复制链接')
  expect(app.texts()).toContain('会话')
  expect(app.texts()).toContain('⇧⌘E')
  expect(app.enabled('text:转接（无权限）')).toBe(false)
  await app.press('text:导出…')
  // 「复制链接」页面下方 token 表的示例里也有，用菜单独有的快捷键判断收起
  await app.waitFor('text:⌘C', { state: 'gone' })
  expect(app.texts()).toContain('选了：导出')
  await app.press('label:行操作')
  await app.waitFor('text:分配')
  await app.keyboard.press('escape')
  await app.waitFor('text:分配', { state: 'gone' })
})

test('DropdownMenu：输入框有焦点时用鼠标打开，方向键与回车进菜单、不落进输入框（nsh #3080）', async () => {
  const app = await openPage('dropdown-menu')
  await app.waitFor('id:example-DropdownMenuEntries')
  await app.type('id:gallery-nav-search', '')
  await app.press('id:example-DropdownMenuEntries >> text:操作')
  await app.wait(300)
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('return')
  await app.waitUntil(() => app.texts().includes('选了：导出'))
  expect(app.value('id:gallery-nav-search')).toBe('')
})
