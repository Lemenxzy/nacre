// 侧栏的方向键（SidebarItem arrowActivates / navGroup）与收起后的角标；组件覆盖登记在 sidebar-account.test.tsx
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('侧栏 ↑↓：点过一项后方向键按显示顺序切页，Home / End 到首尾，到头停住', async () => {
  const app = await openPage('button')
  await app.press('id:gallery-go-button')
  await app.keyboard.press('down')
  await app.waitFor('id:gallery-page-icon-button')
  await app.keyboard.press('up')
  await app.waitFor('id:gallery-page-button')
  // 跨分组：按钮之前是「基础」的最后一页
  await app.keyboard.press('up')
  await app.waitFor('id:gallery-page-motion')
  await app.keyboard.press('end')
  await app.waitFor('id:gallery-page-composer')
  await app.keyboard.press('down')
  await app.wait(200)
  expect(app.shows('id:gallery-page-composer')).toBe(true)
  await app.keyboard.press('home')
  await app.waitFor('id:gallery-page-intro')
})

test('侧栏 ↑↓：搜索过滤后只在剩下的项之间走；焦点不在侧栏时不接管方向键', async () => {
  const app = await openPage('button')
  await app.type('id:gallery-nav-search', 'chat')
  await app.waitFor('id:gallery-go-chat-message')
  await app.press('id:gallery-go-chat-message')
  await app.keyboard.press('down')
  await app.waitFor('id:gallery-page-chat-reply')
  // 焦点回到搜索框（再敲一个空格，过滤去首尾空白、结果不变）：↓ 归输入框，不切页
  await app.type('id:gallery-nav-search', ' ')
  await app.keyboard.press('down')
  await app.wait(200)
  expect(app.shows('id:gallery-page-chat-reply')).toBe(true)
})

test('侧栏 ↑↓：按住连按时焦点立刻跟着走，停下后只切一次页', async () => {
  const app = await openPage('button')
  await app.press('id:gallery-go-button')
  const t0 = Date.now()
  for (let i = 0; i < 6; i++) await app.keyboard.press('down')
  const typed = Date.now() - t0
  // 图标钮、工具栏按钮、命令面板，然后跨组到输入框、搜索框、表单字段。
  await app.waitFor('id:gallery-page-field')
  console.log(`KEYS 6 presses ${typed}ms, settled ${Date.now() - t0}ms`)
  expect(app.shows('id:gallery-page-search-field')).toBe(false)
})

test('图标栏：计数叠在图标右上角只亮一个 8pt 点，条数在读屏名里', async () => {
  const app = await openPage('sidebar')
  await app.waitFor('id:demo-rail-badge')
  const dot = app.layout('id:demo-rail-badge')!
  expect(Math.round(dot.width)).toBe(8)
  expect(Math.round(dot.height)).toBe(8)
  expect(app.accessibility('id:demo-rail-badge')?.label).toBe('3 条未读')
})
