// covers: Drawer, DrawerHeader
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'


test('DrawerHeader：没有 back 时不显示返回；下一条、关闭各自回调', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerUsage')
  expect(app.shows('id:demo-drawer-return')).toBe(false)
  expect(app.texts()).toContain('第 1 条')
  await app.press('id:demo-drawer-next')
  expect(app.texts()).toContain('第 2 条')
  await app.press('id:demo-drawer-close')
  await app.wait(400)
  expect(app.shows('id:demo-drawer-title')).toBe(false)
})

test('DrawerHeader：第 2 层显示「返回 上一层标题」，按下回到第 1 层', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerStack')
  await app.press('id:demo-push')
  expect(app.texts()).toContain('返回 通话详情')
  expect(app.texts()).toContain('客诉工单')
  await app.press('id:demo-stack-return')
  expect(app.texts()).toContain('通话详情')
  expect(app.texts()).not.toContain('客诉工单')
})

test('Drawer：窄容器里压到 480；比 480 还窄时铺满容器，不越过左缘', async () => {
  const app = await openPage('overview', { width: 700, height: 600 })
  await app.press('id:gallery-compact-nav')
  await app.type('id:gallery-compact-nav-list-search', 'Drawer')
  await app.press('id:gallery-compact-nav-list-option-drawer')
  await app.waitFor('id:example-DrawerNarrow')
  const box = app.layout('id:demo-narrow-surface')!
  const frame = app.layout('id:demo-narrow-frame')!
  // 减去左缘 1pt 发丝线
  expect(Math.round(box.width)).toBeGreaterThanOrEqual(Math.min(480, Math.floor(frame.width)) - 1)
  expect(box.x).toBeGreaterThanOrEqual(frame.x)
})

test('Drawer：拖左缘改宽，交给 onWidthChange', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerWidth')
  await app.drag('id:demo-width-grip', { x: -60, y: 0 })
  expect(app.texts()).toContain('宽 540')
})

test('Drawer onDismiss：在抽屉外按下报 pressOutside，Esc 报 cancel，收起后都能再打开', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerDismiss')
  expect(app.shows('id:demo-dismiss-title')).toBe(true)
  // headless 的按下有真实落点（FINDINGS 83 已修）。点外面要点一个与抽屉无关、点了不改状态的地方（顶栏已选中的「浅色」）：
  // 点「打开详情」会先报 pressOutside 收起、按钮的点击又把它打开，两者先后不定（外面按下是异步判断落点）
  await app.press('id:gallery-scheme-light')
  await app.waitFor('id:demo-dismiss-title', { state: 'gone' })
  expect(app.texts()).toContain('上次收起：pressOutside')
  await app.press('id:demo-dismiss-open')
  await app.waitFor('id:demo-dismiss-title')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dismiss-title', { state: 'gone' })
  expect(app.texts()).toContain('上次收起：cancel')
  await app.press('id:demo-dismiss-open')
  await app.waitFor('id:demo-dismiss-title')
})

test('Drawer：页面露出的部分可以点', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerUsage')
  await app.press('id:demo-under')
  expect(app.texts()).toContain('点到了页面')
})

test('抽屉里开着对话框时 Esc 只关对话框，抽屉留着；再按一次才收抽屉', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerDismiss')
  await app.press('id:demo-dismiss-confirm')
  await app.waitFor('id:demo-dismiss-dialog')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dismiss-dialog', { state: 'gone' })
  expect(app.shows('id:demo-dismiss-title')).toBe(true)
  expect(app.texts()).not.toContain('上次收起：cancel')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dismiss-title', { state: 'gone' })
  expect(app.texts()).toContain('上次收起：cancel')
})
